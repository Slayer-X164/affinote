import { sql } from "drizzle-orm";
import { withDb } from "@/db";
import { paymentAttempts as attempts } from "@/db/schema";
import { api, RequestError } from "@/lib/checkout/access";
import { reconcile } from "@/lib/checkout/payments";
import { sendTemplateEmail } from "@/lib/sendLinkViaEmail";

// Scheduled server-to-server POST. Claim short leases so concurrent runs
// cannot deliver the same job or repeatedly poll the same pending orders.
export const POST = api(async (req) => {
  const secret = process.env.CHECKOUT_CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== "Bearer " + secret)
    throw new RequestError(403, "Forbidden");
  const due = await withDb(async (db) => {
    await db.execute(sql`delete from public.sessions where id in
    (select id from public.sessions where expires_at<=now() limit 500)`);
    return db
      .update(attempts)
      .set({
        checkAfter: sql`now()+case when created_at < now()-interval '1 day' then interval '6 hours' else interval '5 minutes' end`,
      })
      .where(
        sql`id in (select id from public.payment_attempts where state in ('creating','pending') and check_after<=now()
    order by check_after limit 5 for update skip locked)`,
      )
      .returning();
  });
  let recovered = 0,
    failed = 0;
  for (const a of due) {
    try {
      if (await reconcile(a)) recovered++;
      else if (Date.now() - a.createdAt.getTime() > 86400000)
        console.warn("stale_order", a.id);
    } catch {
      failed++;
      console.error("reconciliation_required", a.id);
    }
  }
  const { rows: jobs } = await withDb((db) =>
    db.execute<{ id: string; email: string; attempts: number }>(sql`
   with claimed as (
    update public.delivery_jobs set attempts=attempts+1,next_try=now()+interval '5 minutes'
    where instance_id in (select instance_id from public.delivery_jobs where delivered_at is null
       and attempts<8 and next_try<=now() order by next_try limit 5 for update skip locked)
    returning instance_id,attempts
   )
   select g.id,g.email,c.attempts from claimed c join public.template_instance g on g.id=c.instance_id where g.paid
 `),
  );
  for (const job of jobs) {
    try {
      await sendTemplateEmail(job.email, job.id);
      await withDb((db) =>
        db.execute(
          sql`update public.delivery_jobs set delivered_at=now(), last_error=null where instance_id=${job.id}`,
        ),
      );
    } catch {
      failed++;
      console.error("delivery_failed", job.attempts);
      await withDb((db) =>
        db.execute(sql`update public.delivery_jobs set last_error='delivery_failed',
      next_try=now()+interval '1 minute'*power(2,attempts) where instance_id=${job.id} and delivered_at is null`),
      );
    }
  }
  return { checked: due.length, recovered, deliveries: jobs.length, failed };
}, false);

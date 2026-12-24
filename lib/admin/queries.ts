import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "@/db";
import { paidGift, paidGiftCount } from "@/lib/paid-gifts";
import { config, products, settings } from "./store";
import { initial, contentSchema, dayIST, type Section } from "./model";

const args = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(7),
  q: z.string().trim().max(255).default(""),
  customer: z.uuid().optional(),
  filter: z.string().max(25).default(""),
  template: z.string().max(100).default(""),
  day: z.iso.date().optional(),
  days: z.coerce.number().int().min(1).max(366).default(7),
  sort: z.string().max(20).default(""),
  level: z.string().max(20).default(""),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[012])$/)
    .optional(),
});
const rows = async (db: Database, query: SQL) => (await db.execute(query)).rows;
// The guest import set payment_attempts.created_at to the migration time.
// Older paid gifts may only have a payment ID. When attempts exist, use
// the single captured attempt for the gift and ignore failed retries.
const orders = sql`
   select coalesce(a.id,g.id) id,coalesce(a.order_id,a.id::text,nullif(btrim(g.razorpay_order_id),''),g.payment_id) ref,
    g.id instance,coalesce(nullif(u.name,''),u.email,g.email,'Guest') as name,coalesce(u.email,g.email,'') email,
    g.user_id,g.template_id as template,
    case when a.legacy or a.id is null then g.created_at at time zone 'UTC' else a.created_at end as date,
    (sale.paid and a.amount is null and sale.legacy_price is not null) estimated,
    case when a.amount is not null then a.amount/100.0
         when sale.paid then sale.legacy_price end::float8 amount,
    case when sale.paid then g.payment_id end as payment,
    case when sale.paid then 'Paid' when a.state in ('captured','review') then 'In review'
         when a.state='failed' then 'Failed' else 'Pending' end status
   from template_instance g
   left join payment_attempts a on a.instance_id=g.id
   left join users u on u.id=g.user_id
   left join templates t on t.template_id=g.template_id
   left join store_config price on price.key='legacy-price:'||g.template_id
   cross join lateral (
     select (${paidGift}) and
       (a.id is null or (a.state='captured' and
         (nullif(btrim(g.razorpay_order_id),'') is null or a.order_id=g.razorpay_order_id))) as paid,
       coalesce((price.value #>> '{}')::numeric, case when t.price>0 then t.price end) as legacy_price
   ) sale
   where a.id is not null or sale.paid`;
const logs = sql`
 select 'adm-'||l.id id,l.created_at date,'Info' as level,'Admin' as source,l.action message,l.reference ref,u.email detail,null::text order_id from admin_activity l join users u on u.id=l.actor
 union all select 'pay-'||a.id,case when a.legacy then g.created_at at time zone 'UTC' else a.created_at end,case a.state when 'failed' then 'Error' when 'review' then 'Warning' else 'Info' end,
 'Payments','Order created · '||a.state,coalesce(a.order_id,a.id::text),g.template_id,coalesce(a.order_id,a.id::text)
 from payment_attempts a join template_instance g on g.id=a.instance_id
 union all select 'cap-'||event_id,received_at,case result when 'conflict' then 'Error' when 'paid' then 'Success' else 'Info' end,'Payments','Capture · '||result,order_id,payment_id,order_id from capture_events
 union all select 'del-'||d.instance_id,coalesce(d.delivered_at,g.created_at at time zone 'UTC'),
 case when d.delivered_at is not null then 'Success' when d.attempts>=8 then 'Error' when d.last_error is not null then 'Warning' else 'Info' end,
 'Delivery',case when d.delivered_at is not null then 'Gift link sent' when d.last_error is not null then 'Email delivery failed' else 'Gift link queued' end,
 coalesce(g.razorpay_order_id,g.id::text),g.template_id||' · Attempts '||d.attempts,g.razorpay_order_id from delivery_jobs d join template_instance g on g.id=d.instance_id
 union all select 'sys-'||id,created_at,'Info','System','Account created',email,null,null from users where deleted_at is null`;

export async function read(
  db: Database,
  section: Section,
  params: URLSearchParams,
) {
  const p = args.parse(Object.fromEntries(params));
  const match = "%" + p.q.replace(/[\\%_]/g, "\\$&") + "%";
  async function paginate(query: SQL, sort: SQL) {
    const result = await rows(
      db,
      sql`select *,count(*) over()::int AS total from (${query}) r order by ${sort},id limit ${p.limit} offset ${(p.page - 1) * p.limit}`,
    );
    return { rows: result, total: result[0]?.total ?? 0 };
  }
  if (section === "settings")
    return {
      settings: await settings(db),
      admins: (
        await rows(
          db,
          sql`select email from users where role='ADMIN' and deleted_at is null`,
        )
      ).map((r) => r.email),
      paused: process.env.CHECKOUT_PAUSED === "true",
      noMail: process.env.CHECKOUT_DELIVERY_EMAILS === "false",
    };
  if (section === "logs" && params.get("bell") === "1") {
    const prefs = await settings(db);
    const [row] = prefs.alerts
      ? await rows(
          db,
          sql`select count(*)::int total from (${logs}) events where level='Error' and date>now()-interval '1 day'`,
        )
      : [];
    return { total: row?.total ?? 0, rows: [] };
  }
  if (section === "logs")
    return paginate(
      sql`select * from (${logs}) l where
 concat_ws(' ',message,ref,detail) ilike ${match}
 ${p.filter ? sql`and source=${p.filter}` : sql``}
 ${p.level ? sql`and level=${p.level}` : sql``}
 ${p.day ? sql`and (date at time zone 'Asia/Kolkata')::date=${p.day}::date` : sql``}`,
      sql`date desc nulls last`,
    );
  if (section === "reviews") {
    const status = ["pending", "approved", "rejected"].includes(p.filter)
      ? p.filter
      : "";
    return paginate(
      sql`
        select r.id, r.template_id, r.review, r.stars, r.status,
          r.show_profile, r.created_at,
          coalesce(nullif(u.name, ''), 'Customer') as customer_name,
          coalesce(nullif(c.value->>'title', ''), r.template_id) as template_title
        from reviews r
        join users u on u.id = r.user_id
        left join store_config c on c.key = 'template:' || r.template_id
        where concat_ws(' ', r.template_id, r.review, u.name) ilike ${match}
        ${status ? sql`and r.status = ${status}` : sql``}`,
      sql`created_at desc`,
    );
  }
  const catalog = (await products(db)).map(
    ({
      id,
      title,
      description,
      category,
      price,
      published,
      image,
      updated,
    }) => ({
      id,
      title,
      description,
      category,
      price,
      published,
      image,
      updated,
    }),
  );
  if (section === "templates") return catalog;
  if (section === "content-editor") {
    return {
      products: catalog,
      content: contentSchema.parse(
        (await config(db, "draft")) ?? (await config(db, "live")) ?? initial,
      ),
      history: await rows(
        db,
        sql`select created_at date,revision,action from admin_activity where revision is not null order by created_at desc limit 20`,
      ),
    };
  }
  if (section === "orders")
    return {
      products: catalog,
      ...(await paginate(
        sql`select * from (${orders}) o where
 concat_ws(' ',ref,name,email,payment) ilike ${match}
 ${p.customer ? sql`and user_id=${p.customer}::uuid` : sql``}
 ${p.filter ? sql`and status=${p.filter}` : sql``}
 ${p.template ? sql`and template=${p.template}` : sql``}
 ${p.month ? sql`and to_char(date at time zone 'Asia/Kolkata','YYYY-MM')=${p.month}` : sql``}`,
        sql`date desc nulls last`,
      )),
    };
  if (section === "customers")
    return {
      products: catalog,
      ...(await paginate(
        sql`
 with sales as (${orders}), totals as (
 select user_id,count(*)::int orders,sum(amount)::float8 spent,bool_or(estimated) estimated from sales where status='Paid' group by user_id)
 select u.id,coalesce(nullif(u.name,''),split_part(u.email,'@',1)) name,u.email,u.created_at joined,
 coalesce(t.orders,0) orders,coalesce(t.estimated,false) estimated,case when t.orders is null then 0 else t.spent end spent,
 coalesce((select json_agg(x) from (select * from sales where user_id=u.id and status='Paid' order by date desc nulls last limit 3) x),'[]') recent
 from users u left join totals t on t.user_id=u.id where u.deleted_at is null and u.role='CUSTOMER'
 and concat_ws(' ',u.name,u.email) ilike ${match}
 ${p.filter === "buyers" ? sql`and t.orders>0` : p.filter === "repeat" ? sql`and t.orders>1` : sql``}`,
        p.sort === "spent"
          ? sql`spent desc nulls last`
          : p.sort === "orders"
            ? sql`orders desc`
            : sql`joined desc`,
      )),
    };

  const end = p.day ?? dayIST(),
    days = p.days;
  const from = sql`${end}::date - ${days * 2 - 1}::int`;
  const selected = p.template ? sql`and template=${p.template}` : sql``;
  const series = await rows(
    db,
    sql`
 with calendar as (select ${end}::date-i AS day from generate_series(0,${days * 2 - 1}::int) i),
 customers as (select (created_at at time zone 'Asia/Kolkata')::date as day,count(*)::int customers from users where role='CUSTOMER' and deleted_at is null group by 1),
 visits_in_range as (
   select day,visit,template from store_visits
   where day between ${from} and ${end}::date ${selected}
 ),
 v as (
   select sv.day,count(distinct sv.visit)::int visits,
     count(distinct sv.visit) filter(where sv.template<>'')::int viewed,
     count(distinct sv.visit) filter(where g.id is not null)::int started,
     count(distinct sv.visit) filter(where ${paidGift} and nullif(btrim(g.razorpay_order_id),'') is not null)::int converted
   from visits_in_range sv
   left join template_instance g on g.visitor_id=sv.visit::text and g.template_id=sv.template
     and g.checkout_key is not null
     and (g.created_at at time zone 'UTC' at time zone 'Asia/Kolkata')::date=sv.day
   group by sv.day
 ),
 o as (
   select (date at time zone 'Asia/Kolkata')::date AS day,count(*)::int attempts,
     count(*) filter(where status='Paid')::int paid,
     coalesce(sum(amount::numeric) filter(where status='Paid'),0)::float8 revenue,
     count(*) filter(where estimated)::int estimates,
     count(*) filter(where status='Paid' and amount is null)::int missing
   from (${orders}) s where date >= (${from})::timestamp at time zone 'Asia/Kolkata' ${selected} group by 1
 )
 select c.day::text AS day,coalesce(customers.customers,0) customers,coalesce(attempts,0) attempts,
   coalesce(visits,0) visits,coalesce(viewed,0) viewed,coalesce(started,0) started,coalesce(converted,0) converted,
   coalesce(paid,0) paid,coalesce(revenue,0) revenue,coalesce(estimates,0) estimates,coalesce(missing,0) missing
 from calendar c left join customers using(day) left join v using(day) left join o using(day) order by day`,
  );
  const sources = await rows(
    db,
    sql`select source,count(distinct (day,visit))::int count from store_visits where day between ${end}::date-${days - 1}::int and ${end}::date ${selected} group by 1 order by 2 desc`,
  );
  const common = {
    products: catalog,
    series,
    sources,
    estimates: series.slice(-days).reduce((n, v) => n + Number(v.estimates), 0),
    unknown: series.slice(-days).reduce((n, v) => n + Number(v.missing), 0),
  };
  if (section === "analytics") return common;
  const orderCount = await paidGiftCount(db);
  const [totals] = await rows(
    db,
    sql`select
      coalesce(sum(amount::numeric) filter(where status='Paid'),0)::float8 revenue,
      count(*) filter(where estimated)::int estimates,
      count(*) filter(where status='Paid' and amount is null)::int missing,
      (select count(*)::int from users where role='CUSTOMER' and deleted_at is null) customers
      from (${orders}) s`,
  );
  const top = await rows(
    db,
    sql`select template,count(*)::int sales from (${orders}) s where status='Paid' group by 1 order by 2 desc limit 3`,
  );
  const recent = await rows(
    db,
    sql`select * from (${orders}) s order by date desc nulls last limit 3`,
  );
  return {
    ...common,
    totals: { ...totals, orders: orderCount },
    top,
    recent,
    estimates: totals.estimates,
    unknown: totals.missing,
  };
}

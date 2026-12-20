import { Resend } from "resend";
import { z } from "zod";
import { api, RequestError } from "@/lib/checkout/access";
import { clientIp, contactLimiter } from "@/lib/ratelimit";

export const POST = api(async (req) => {
  if (!(await contactLimiter.limit(clientIp(req))).success)
    throw new RequestError(
      429,
      "Please wait a minute before sending another message.",
    );
  const { name, email, message } = z
    .object({
      name: z
        .string()
        .trim()
        .max(100)
        .regex(/^[^\r\n]*$/)
        .optional(),
      email: z.email().max(255),
      message: z.string().trim().min(1).max(5000),
    })
    .parse(await req.json());
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Affinote <contact@affinote.site>",
    to: process.env.CONTACT_TO_EMAIL!,
    replyTo: email,
    subject: "New Contact Message from " + (name || "Affinote visitor"),
    text: `Name: ${name || "-"}\nEmail: ${email}\n\n${message}`,
  });
  if (error) throw new RequestError(503, "Unable to send the message.");
  return { success: true };
});

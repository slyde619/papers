import { emailSchema } from "@/lib/validation";
import { fail, json, readBody } from "@/server/api";
import { issueCode } from "@/server/auth-codes";
import { mailConfigured, sendMail } from "@/server/mail";
import { appUrl } from "@/lib/app-url";

export async function POST(req: Request) {
  const body = await readBody(req);
  const parsed = emailSchema.safeParse(body?.email);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Enter a valid email address", "email", 422);

  const email = parsed.data;
  const issued = await issueCode(email);
  if ("error" in issued) return fail(issued.error, undefined, 429);

  await sendMail({
    to: email,
    subject: "Your Papers sign-in code",
    text: `Your sign-in code is ${issued.code}. It expires in 10 minutes.\n\nIf you didn't ask for this, you can ignore this email.\n\n${appUrl()}`,
  });

  // Without an SMTP provider the code is printed to the server console instead.
  const devCode = mailConfigured() ? undefined : issued.code;
  return json({ ok: true, email, ...(devCode ? { devCode } : {}) });
}

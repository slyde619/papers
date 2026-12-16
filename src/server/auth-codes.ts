import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { AuthCodeModel } from "./models/auth-code";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_AFTER_MS = 10 * 1000;
const MAX_ATTEMPTS = 5;

const hashCode = (email: string, code: string) => createHash("sha256").update(`${email}:${code}`).digest("hex");

function matches(a: string, b: string) {
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function issueCode(email: string): Promise<{ code: string } | { error: string }> {
  await db();
  const now = new Date();
  const existing = await AuthCodeModel.findOne({ email }).lean();
  if (existing && now.getTime() - existing.lastSentAt.getTime() < RESEND_AFTER_MS) {
    return { error: "A code was just sent. Wait a few seconds before asking for another." };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await AuthCodeModel.findOneAndUpdate(
    { email },
    {
      $set: {
        codeHash: hashCode(email, code),
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        attempts: 0,
        lastSentAt: now,
      },
      $setOnInsert: { email, createdAt: now },
    },
    { upsert: true },
  );
  return { code };
}

export async function consumeCode(email: string, code: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await db();
  const record = await AuthCodeModel.findOne({ email }).lean();
  if (!record || record.expiresAt.getTime() < Date.now() || record.attempts >= MAX_ATTEMPTS) {
    return { ok: false, error: "That code is wrong or has expired. Request a new one." };
  }
  if (!matches(record.codeHash, hashCode(email, code))) {
    await AuthCodeModel.updateOne({ email }, { $inc: { attempts: 1 } });
    return { ok: false, error: "That code is wrong or has expired. Request a new one." };
  }
  await AuthCodeModel.deleteOne({ email });
  return { ok: true };
}

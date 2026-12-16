import { json } from "@/server/api";
import { destroySession } from "@/server/session";

export async function POST() {
  await destroySession();
  return json({ ok: true });
}

import { fail, json, readBody } from "@/server/api";
import { getSession } from "@/server/session";
import { extractConfigured, extractReceipt } from "@/server/extract";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  if (!extractConfigured()) {
    return fail("Receipt reading isn't set up on this server. Set EXTRACT_API_KEY (or OPENAI_API_KEY) and try again.", undefined, 501);
  }

  const body = await readBody(req);
  const image = body?.image;
  if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/i.test(image)) {
    return fail("Send a downscaled JPEG or PNG photo", undefined, 422);
  }
  if (image.length > 8_000_000) return fail("That photo is too large. Try again with a smaller one.", undefined, 413);

  try {
    const object = await extractReceipt(image);
    return json({ ok: true, object });
  } catch {
    return fail("Papers couldn't read that photo. Try again, or retake it in better light.", undefined, 502);
  }
}

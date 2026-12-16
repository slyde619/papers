import type { z } from "zod";

export function json<T>(data: T, status = 200) {
  return Response.json(data, { status });
}

export function fail(error: string, field?: string, status = 400) {
  return Response.json(field ? { ok: false, error, field } : { ok: false, error }, { status });
}

export function firstIssue(err: z.ZodError) {
  const issue = err.issues[0];
  return fail(issue?.message ?? "Check the form and try again", issue?.path.join("."), 422);
}

export async function readBody(req: Request): Promise<Record<string, unknown> | undefined> {
  try {
    const body: unknown = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

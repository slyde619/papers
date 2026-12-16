import type { User } from "@/lib/types";
import { newId } from "@/lib/ids";
import { db } from "./db";
import { UserModel } from "./models/user";

type UserRecord = {
  id: string;
  email: string;
  name?: string | null;
  businessName?: string | null;
  createdAt: Date;
};

export const toUser = (doc: UserRecord): User => ({
  id: doc.id,
  email: doc.email,
  name: doc.name ?? null,
  businessName: doc.businessName ?? null,
  createdAt: doc.createdAt,
});

export async function findOrCreateUser(email: string): Promise<{ user: User; isNew: boolean }> {
  await db();
  const existing = await UserModel.findOne({ email }).lean();
  if (existing) return { user: toUser(existing), isNew: false };
  try {
    const created = await UserModel.create({ id: `u_${newId()}`, email, name: null, businessName: null, createdAt: new Date() });
    return { user: toUser(created), isNew: true };
  } catch (error) {
    // Lost a race with another sign-in for the same address.
    const raced = await UserModel.findOne({ email }).lean();
    if (raced) return { user: toUser(raced), isNew: false };
    throw error;
  }
}

export async function findUserById(id: string): Promise<User | null> {
  await db();
  const doc = await UserModel.findOne({ id }).lean();
  return doc ? toUser(doc) : null;
}

export async function updateUser(id: string, patch: { name?: string; businessName?: string }): Promise<User | null> {
  await db();
  const set: Partial<Pick<User, "name" | "businessName">> = {};
  if (patch.name !== undefined) set.name = patch.name.trim() || null;
  if (patch.businessName !== undefined) set.businessName = patch.businessName.trim() || null;
  const doc = await UserModel.findOneAndUpdate({ id }, { $set: set }, { new: true }).lean();
  return doc ? toUser(doc) : null;
}

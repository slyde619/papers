import { Schema, model, models, type Model } from "mongoose";
import type { User } from "@/lib/types";

const userSchema = new Schema<User>(
  {
    id: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: null },
    businessName: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { id: false, versionKey: false, timestamps: true },
);

export const UserModel = (models.User as Model<User> | undefined) ?? model<User>("User", userSchema);

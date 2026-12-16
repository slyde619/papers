import { Schema, model, models, type Model } from "mongoose";

export type AuthCodeRecord = {
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  lastSentAt: Date;
  createdAt: Date;
};

const authCodeSchema = new Schema<AuthCodeRecord>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false, timestamps: true },
);

authCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AuthCodeModel =
  (models.AuthCode as Model<AuthCodeRecord> | undefined) ?? model<AuthCodeRecord>("AuthCode", authCodeSchema);

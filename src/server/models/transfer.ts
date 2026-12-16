import { Schema, model, models, type Model } from "mongoose";
import type { Transfer } from "@/lib/types";

const transferSchema = new Schema<Transfer>(
  {
    id: { type: String, required: true, unique: true },
    receiptId: { type: String, required: true, index: true },
    kind: { type: String, required: true, enum: ["issued", "scanned", "transferred"] },
    fromEmail: { type: String, default: null, lowercase: true, trim: true, index: true },
    toEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    note: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { id: false, versionKey: false, timestamps: true },
);

export const TransferModel = (models.Transfer as Model<Transfer> | undefined) ?? model<Transfer>("Transfer", transferSchema);

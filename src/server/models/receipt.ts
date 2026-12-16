import { Schema, model, models, type Model } from "mongoose";
import type { LineItem, Receipt } from "@/lib/types";

const itemSchema = new Schema<LineItem>(
  {
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
  },
  { _id: false },
);

const receiptSchema = new Schema<Receipt>(
  {
    id: { type: String, required: true, unique: true },
    issuerUserId: { type: String, default: null, index: true },
    issuerName: { type: String, required: true },
    ownerEmail: { type: String, required: true, index: true, lowercase: true, trim: true },
    source: { type: String, required: true, enum: ["issued", "scanned"] },
    currency: { type: String, required: true },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    total: { type: Number, required: true },
    purchasedAt: { type: Date, required: true },
    note: { type: String, default: null },
    hash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { id: false, versionKey: false, timestamps: true },
);

export const ReceiptModel = (models.Receipt as Model<Receipt> | undefined) ?? model<Receipt>("Receipt", receiptSchema);

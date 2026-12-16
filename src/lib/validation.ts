import { z } from "zod";
import { CURRENCIES } from "./money";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ error: "Enter a valid email address" })).pipe(z.string().max(254));

export const itemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required").max(120),
  qty: z.number().positive("Quantity must be above 0").max(100000),
  unitPrice: z.number().int().min(0).max(1e13),
});

export const receiptInputSchema = z.object({
  currency: z.enum(CURRENCIES),
  items: z.array(itemSchema).min(1, "Add at least one item").max(100),
  taxRate: z.number().min(0).max(100),
  purchasedAt: z.number().int().optional(),
  note: z.string().trim().max(500).optional(),
});

export const issueSchema = receiptInputSchema.extend({ customerEmail: emailSchema });

export const scannedSchema = receiptInputSchema.extend({
  merchant: z.string().trim().min(1, "Merchant name is required").max(120),
  taxAmount: z.number().int().min(0).optional(),
});

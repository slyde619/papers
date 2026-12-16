import { z } from "zod";

export const extractSchema = z.object({
  isReceipt: z.boolean().describe("False if the image is not a purchase receipt or invoice."),
  merchant: z.string().describe("Business name as printed at the top. Empty string if unreadable."),
  purchasedAt: z.string().nullable().describe("Purchase date and time in ISO 8601 (YYYY-MM-DD or YYYY-MM-DDTHH:mm). Null if not printed."),
  currency: z.string().describe("ISO 4217 code inferred from symbols or country, e.g. NGN for ₦, USD for $. Use NGN when a Naira symbol or Nigerian address appears."),
  items: z
    .array(
      z.object({
        name: z.string().describe("Line item description, cleaned of SKU codes."),
        qty: z.number().describe("Quantity, 1 if not printed."),
        unitPrice: z.number().describe("Price for one unit in major currency units."),
      }),
    )
    .describe("Every purchased line item, in printed order. Exclude subtotal, tax, tip, change and payment lines."),
  tax: z.number().nullable().describe("Total tax/VAT amount printed, in major units. Null if none."),
  total: z.number().nullable().describe("Grand total printed on the receipt, in major units."),
  unreadable: z.array(z.string()).describe("Short notes on any fields that were faded, cut off, or guessed."),
});

export type Extracted = z.infer<typeof extractSchema>;

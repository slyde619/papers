"use client";
import { FilePdf } from "@phosphor-icons/react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";

export function PdfButton() {
  return (
    <button type="button" className={buttonClass("secondary", "md")} onClick={() => toast("PDF download isn't connected yet")}>
      <FilePdf weight="bold" className="size-5" aria-hidden /> PDF
    </button>
  );
}

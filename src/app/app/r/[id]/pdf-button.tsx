"use client";
import { useState } from "react";
import { FilePdf } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PdfButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);

  async function download() {
    setLoading(true);
    try {
      const res = await fetch(`/api/receipts/${encodeURIComponent(id)}/pdf`);
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast.error(data?.error ?? "Couldn't build the PDF. Try again.");
        return;
      }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Couldn't build the PDF. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="secondary" loading={loading} onClick={download} icon={<FilePdf weight="bold" className="size-5" aria-hidden />}>
      PDF
    </Button>
  );
}

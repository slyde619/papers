"use client";
import { ShareNetwork } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton({ url, title }: { id: string; url: string; title: string }) {
  return (
    <Button
      variant="secondary"
      icon={<ShareNetwork weight="bold" className="size-5" aria-hidden />}
      onClick={async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title, url });
          } catch {
            /* user cancelled */
          }
          return;
        }
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Verification link copied");
        } catch {
          toast.error("Couldn't copy. The link is " + url);
        }
      }}
    >
      Share
    </Button>
  );
}

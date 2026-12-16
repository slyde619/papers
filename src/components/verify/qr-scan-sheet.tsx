"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { QrCode } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { normalizeReceiptId } from "@/lib/ids";

export function QrScanSheet({ basePath = "/verify" }: { basePath?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="lg" className="w-full" onClick={() => setOpen(true)} icon={<QrCode weight="bold" className="size-5" aria-hidden />}>
        Scan a QR code
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="Scan a receipt's QR code" description="Point your camera at the QR code printed on the receipt or PDF.">
        {open ? <Camera basePath={basePath} onDone={() => setOpen(false)} /> : null}
      </Sheet>
    </>
  );
}

function Camera({ basePath, onDone }: { basePath: string; onDone: () => void }) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"starting" | "live" | "denied" | "nocam">("starting");
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    let scanner: import("qr-scanner").default | null = null;
    let done = false;
    (async () => {
      const { default: QrScanner } = await import("qr-scanner");
      if (!(await QrScanner.hasCamera())) return setState("nocam");
      if (!video.current) return;
      scanner = new QrScanner(
        video.current,
        (res) => {
          if (done) return;
          const id = normalizeReceiptId(res.data);
          if (!id) return setHint("That QR code isn't a Papers receipt.");
          done = true;
          navigator.vibrate?.(30);
          scanner?.stop();
          onDone();
          router.push(`${basePath}/${id}`);
        },
        { preferredCamera: "environment", returnDetailedScanResult: true, highlightScanRegion: false, maxScansPerSecond: 8 },
      );
      try {
        await scanner.start();
        setState("live");
      } catch {
        setState("denied");
      }
    })();
    return () => {
      done = true;
      scanner?.destroy();
    };
  }, [basePath, onDone, router]);

  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
        <video ref={video} className="size-full object-cover" muted playsInline />
        {state === "live" ? (
          <div aria-hidden className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/90" />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
            {state === "starting" ? (
              <span className="flex items-center gap-2 text-sm"><Spinner /> Starting camera…</span>
            ) : state === "denied" ? (
              <p className="text-sm">Camera access is blocked. Allow it in your browser settings, or type the receipt ID instead.</p>
            ) : (
              <p className="text-sm">No camera found on this device. Type the receipt ID instead.</p>
            )}
          </div>
        )}
      </div>
      <p className="mt-3 min-h-5 text-sm text-warn" aria-live="polite">{hint ?? ""}</p>
    </div>
  );
}

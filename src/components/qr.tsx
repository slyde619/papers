import QRCode from "qrcode";

export async function QR({ value, size = 96, className }: { value: string; size?: number; className?: string }) {
  const svg = await QRCode.toString(value, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1d1d1f", light: "#ffffff" } });
  return (
    <div
      role="img"
      aria-label={`QR code for ${value}`}
      className={className}
      style={{ width: size, height: size, background: "#fff", padding: 6, borderRadius: 10, boxSizing: "content-box" }}
      dangerouslySetInnerHTML={{ __html: svg.replace("<svg", `<svg width="${size}" height="${size}"`) }}
    />
  );
}

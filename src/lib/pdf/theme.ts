import { professionalTheme } from "@/lib/pdf-themes/professional";
import type { PdfcnTheme } from "@/types/pdf-themes";

export const reeceeveTheme: PdfcnTheme = {
  ...professionalTheme,
  name: "reeceeve",
  colors: {
    ...professionalTheme.colors,
    accent: "#0066cc",
    primary: "#1d1d1f",
    foreground: "#1d1d1f",
    mutedForeground: "#6e6e73",
    muted: "#f5f5f7",
    border: "#d2d2d7",
    success: "#1e7f37",
  },
  page: professionalTheme.page,
  spacing: { ...professionalTheme.spacing, page: { marginTop: 36, marginBottom: 48, marginLeft: 36, marginRight: 36 }, sectionGap: 20, componentGap: 10, paragraphGap: 6 },
  typography: {
    body: { fontFamily: "General Sans", fontSize: 9.5, lineHeight: 1.45 },
    heading: { ...professionalTheme.typography.heading, fontFamily: "General Sans", fontWeight: 500, lineHeight: 1.2 },
  },
};

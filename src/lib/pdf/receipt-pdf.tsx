import { readFile } from "node:fs/promises";
import path from "node:path";
import { Document, Page, View, Text as FText, serialize } from "@formepdf/react";
import { renderSerializedDoc } from "@formepdf/core";
import { PdfcnThemeProvider } from "@/components/pdf/theme-provider";
import { Heading } from "@/components/pdf/heading/heading";
import { Text } from "@/components/pdf/text/text";
import { Stack } from "@/components/pdf/stack/stack";
import { Divider } from "@/components/pdf/divider/divider";
import { KeyValue } from "@/components/pdf/key-value/key-value";
import { PdfQRCode } from "@/components/pdf/qrcode/qrcode";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/pdf/table/table";
import { PageFooter } from "@/components/pdf/page-footer/page-footer";
import type { Receipt, Transfer } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { reeceeveTheme } from "./theme";

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

let fontCache: { family: string; src: Uint8Array; fontWeight: number }[] | null = null;
async function fonts() {
  if (fontCache) return fontCache;
  const dir = path.join(process.cwd(), "assets/fonts");
  fontCache = await Promise.all(
    [400, 500, 600].map(async (w) => ({ family: "General Sans", fontWeight: w, src: new Uint8Array(await readFile(path.join(dir, `GeneralSans-${w}.ttf`))) })),
  );
  return fontCache;
}

export async function renderReceiptPdf(r: Receipt, history: Transfer[], verifyUrl: string) {
  const m = (n: number) => formatMoney(n, r.currency);
  const doc = (
    <Document title={`Receipt ${r.id} from ${r.issuerName}`} author="Papers" lang="en" fonts={await fonts()}>
      <Page size="A5" margin={{ top: 36, bottom: 56, left: 36, right: 36 }}>
        <PdfcnThemeProvider theme={reeceeveTheme}>
          <Stack direction="horizontal" justify="between" align="start" gap="md">
            <Stack gap="sm" style={{ flex: 1 }}>
              <Heading level={3} weight="medium" noMargin>
                {r.issuerName}
              </Heading>
              <Text variant="sm" color="mutedForeground" noMargin>
                {dateFmt.format(r.purchasedAt)}
              </Text>
            </Stack>
            <PdfQRCode value={verifyUrl} size={72} caption="Scan to verify" color="#1d1d1f" />
          </Stack>

          <Divider spacing="sm" />

          <KeyValue
            size="sm"
            labelFlex={1}
            items={[
              { key: "Receipt ID", value: r.id },
              { key: "Owner", value: r.ownerEmail },
              { key: "Source", value: r.source === "issued" ? `Issued by ${r.issuerName}` : "Digitized from a photo" },
              { key: "Transfers", value: String(history.filter((h) => h.kind === "transferred").length) },
            ]}
          />

          <Divider spacing="sm" />

          <Table variant="line" noWrap>
            <TableHeader>
              <TableRow header>
                <TableCell header width="40%">Item</TableCell>
                <TableCell header width="14%" align="right">Qty</TableCell>
                <TableCell header width="23%" align="right">Price</TableCell>
                <TableCell header width="23%" align="right">Amount</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {r.items.map((it, i) => (
                <TableRow key={i}>
                  <TableCell width="40%">{it.name}</TableCell>
                  <TableCell width="14%" align="right">{String(it.qty)}</TableCell>
                  <TableCell width="23%" align="right">{m(it.unitPrice)}</TableCell>
                  <TableCell width="23%" align="right">{m(Math.round(it.qty * it.unitPrice))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 10 }}>
            <View style={{ width: 200, gap: 4 }}>
              <TotalRow label="Subtotal" value={m(r.subtotal)} />
              {r.tax > 0 ? <TotalRow label="Tax" value={m(r.tax)} /> : null}
              <View style={{ borderTopWidth: 0.75, borderTopColor: "#d2d2d7", marginTop: 4, paddingTop: 6 }}>
                <TotalRow label="Total" value={m(r.total)} strong />
              </View>
            </View>
          </View>

          {r.note ? (
            <Text variant="sm" color="mutedForeground" style={{ marginTop: 12 }}>
              {r.note}
            </Text>
          ) : null}

          <Text variant="xs" color="mutedForeground" style={{ marginTop: 10 }}>
            {`Fingerprint (SHA-256): ${r.hash}`}
          </Text>

          <PageFooter leftText={verifyUrl} rightText="Papers" fixed />
        </PdfcnThemeProvider>
      </Page>
    </Document>
  );
  // renderDocument() emits zero pages here
  return renderSerializedDoc(serialize(doc) as unknown as Record<string, unknown>);
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const style = { fontFamily: "General Sans", fontSize: strong ? 11 : 9.5, fontWeight: strong ? 600 : 400, color: strong ? "#1d1d1f" : "#6e6e73" };
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <FText style={style}>{label}</FText>
      <FText style={style}>{value}</FText>
    </View>
  );
}

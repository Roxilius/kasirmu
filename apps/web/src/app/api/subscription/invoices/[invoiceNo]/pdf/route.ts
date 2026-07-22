import { getInvoiceByNo } from "@/features/owner/langganan/api/service";
import { requireRole } from "@/features/auth/api/guard";
import { apiNotFound } from "@/shared/api/response";
import type { Invoice } from "@/features/owner/langganan/types";

/**
 * PDF invoice langganan (mock BFF). BE asli menyediakan `GET
 * /subscription/invoices/{invoiceNo}/pdf` → `application/pdf` (lihat
 * docs/API_CONTRACT.md); route ini meniru kontrak itu dengan PDF minimal
 * satu halaman yang dirakit manual (tanpa library) dari data invoice mock.
 */

const STATUS_LABEL: Record<Invoice["status"], string> = {
  paid: "Lunas",
  failed: "Gagal",
  pending: "Menunggu",
};

const rp = (n: number): string => `Rp ${n.toLocaleString("id-ID")}`;

const fmtDate = (iso: string): string => {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso; // defensif: data lama non-ISO tampil apa adanya
  return new Date(t).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

/** Escape string konten PDF + paksa ASCII (offset xref dihitung per byte). */
const pdfText = (s: string): string =>
  s.replaceAll(/[^\x20-\x7E]/g, "-").replaceAll(/[\\()]/g, (c) => `\\${c}`);

interface PdfLine {
  text: string;
  size: number;
  gap: number;
}

/**
 * Rakit PDF 1.4 satu halaman (A4, Helvetica) — seluruh isi ASCII (dipaksa pdfText)
 * sehingga panjang string = panjang byte (offset xref valid) dan aman dikirim
 * sebagai body string (encoding UTF-8 identik byte untuk ASCII).
 */
function buildPdf(lines: PdfLine[]): string {
  let y = 800;
  const ops: string[] = [];
  for (const l of lines) {
    y -= l.gap;
    ops.push(`BT /F1 ${l.size} Tf 50 ${y} Td (${pdfText(l.text)}) Tj ET`);
  }
  const content = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const [i, obj] of objects.entries()) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return pdf;
}

export async function GET(req: Request, { params }: { params: Promise<{ invoiceNo: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const { invoiceNo } = await params;
  const inv = await getInvoiceByNo(decodeURIComponent(invoiceNo));
  if (!inv) return apiNotFound("Invoice tidak ditemukan", req);

  const pdf = buildPdf([
    { text: "KasirMu", size: 20, gap: 0 },
    { text: "Invoice Langganan", size: 12, gap: 24 },
    { text: `No. Invoice : ${inv.invoiceNo}`, size: 11, gap: 40 },
    { text: `Periode     : ${inv.period}`, size: 11, gap: 18 },
    { text: `Status      : ${STATUS_LABEL[inv.status]}`, size: 11, gap: 18 },
    { text: `Tanggal bayar: ${inv.paidAt ? fmtDate(inv.paidAt) : "-"}`, size: 11, gap: 18 },
    { text: `Jumlah      : ${rp(inv.amount)}`, size: 14, gap: 28 },
    { text: "Dokumen ini dibuat otomatis oleh KasirMu.", size: 9, gap: 48 },
    { text: "Pertanyaan tagihan: support@kasirmu.id", size: 9, gap: 14 },
  ]);

  return new Response(pdf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${inv.invoiceNo}.pdf"`,
    },
  });
}

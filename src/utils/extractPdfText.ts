type PdfjsModule = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (opts: { data: ArrayBuffer }) => {
    promise: Promise<{
      numPages: number;
      getPage: (i: number) => Promise<{
        getTextContent: () => Promise<{ items: PdfTextItem[] }>;
      }>;
    }>;
  };
};

type PdfTextItem = {
  str?: string;
  transform?: number[];
};

function normalizePdfText(text: string): string {
  const withoutNulls = text.split("\u0000").join("");
  return String(withoutNulls || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extrai texto do PDF usando `pdfjs-dist`.
 * Tenta preservar linhas (agrupando itens por coordenada Y).
 */
export async function extractPdfTextLines(pdfData: ArrayBuffer): Promise<string> {
  const pdfjsLib = (await import("pdfjs-dist/build/pdf.mjs")) as unknown as PdfjsModule;
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const loadingTask = pdfjsLib.getDocument({
    data: pdfData,
  });

  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  const yThreshold = 3.5;

  for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex++) {
    const page = await pdf.getPage(pageIndex);
    const content = await page.getTextContent();
    const items = content.items as PdfTextItem[];

    type Pos = { x: number; y: number; str: string };
    const positioned: Pos[] = [];
    for (const it of items) {
      const str = String(it.str ?? "").trim();
      if (!str) continue;
      const tr = it.transform;
      if (!tr || tr.length < 6) continue;
      const x = tr[4] ?? 0;
      const y = tr[5] ?? 0;
      positioned.push({ x, y, str });
    }

    positioned.sort((a, b) => b.y - a.y || a.x - b.x);

    const lines: string[] = [];
    let row: Pos[] = [];
    let rowY: number | null = null;

    const flushRow = () => {
      if (!row.length) return;
      row.sort((a, b) => a.x - b.x);
      lines.push(row.map((p) => p.str).join(" "));
      row = [];
      rowY = null;
    };

    for (const p of positioned) {
      if (rowY === null || Math.abs(p.y - rowY) <= yThreshold) {
        row.push(p);
        if (rowY === null) rowY = p.y;
      } else {
        flushRow();
        row = [p];
        rowY = p.y;
      }
    }
    flushRow();

    pages.push(lines.join("\n"));
  }

  return normalizePdfText(pages.join("\n"));
}

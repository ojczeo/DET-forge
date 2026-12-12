const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";

export async function extractPdf(input, progress = () => {}) {
  const pdfjs = await import(PDFJS + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ ...input, isEvalSupported: false }).promise;
  try {
    let text = "";
    for (let i = 1; i <= doc.numPages && text.length < 18000; i++) {
      progress(i, doc.numPages);
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str || "").join(" ").trim() + "\n";
      page.cleanup();
    }
    text = text.trim().slice(0, 18000);
    if (!text) throw Error("No selectable text found.");
    return text;
  } finally { await doc.destroy(); }
}

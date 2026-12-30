import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

/** Reads a PDF and returns the text of each page, one line of text per line. */
export async function readPdfPages(buffer) {
  const task = getDocument({ data: new Uint8Array(buffer), verbosity: 0 });
  try {
    const pdf = await task.promise;
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      pages.push(items.map((item) => (item.str ?? "") + (item.hasEOL ? "\n" : "")).join(""));
    }
    return pages;
  } finally {
    await task.destroy();
  }
}

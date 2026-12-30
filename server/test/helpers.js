/** Builds a small text PDF, so the tests need no papers. Each page is a list of lines. */
export function makePdf(pages) {
  const escape = (text) => text.replace(/[\\()]/g, "\\$&");
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  const kids = [];
  for (const lines of pages) {
    const stream = `BT /F1 10 Tf 14 TL 40 780 Td ${lines.map((line) => `(${escape(line)}) Tj T*`).join(" ")} ET`;
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${objects.length} 0 R >>`,
    );
    kids.push(`${objects.length} 0 R`);
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;

  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = file.length;
    file += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  file += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  file += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(file, "latin1");
}

/** Stands in for the language model: texts that share groups of letters get similar vectors. */
export async function fakeEmbed(texts) {
  return texts.map((text) => {
    const vector = new Array(64).fill(0);
    for (let i = 0; i < text.length - 2; i++) {
      const code = text.charCodeAt(i) * 31 + text.charCodeAt(i + 1) * 7 + text.charCodeAt(i + 2);
      vector[code % 64]++;
    }
    const length = Math.hypot(...vector) || 1;
    return vector.map((value) => value / length);
  });
}

export const mousePaper = makePdf([
  ["Journal of Mice 2020 page 1", "Gut microbes differ between people. Diet is one likely reason.", "Many groups have studied this before. We tested it in mice."],
  ["Journal of Mice 2020 page 2", "Animals were kept in clean cages. We tested 50 animals in three groups.", "Each animal ate a high-fat diet for sev-", "en days. Samples were taken before and after."],
  ["Journal of Mice 2020 page 3", "All groups gained weight. The gain was small.", "References", "Smith J. We tested 50 animals. 2001."],
]);

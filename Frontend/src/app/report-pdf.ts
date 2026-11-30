export interface EvidenceImage {
  dataUrl: string;
  width: number;
  height: number;
}

interface Report {
  platform: string;
  when: string;
  description: string;
  original: string;
  analysis?: string;
  image: EvidenceImage | null;
}

// Browser text rendering preserves Arabic joining and South Asian glyph shaping.
export async function exportReport(report: Report): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ compress: true });
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  const font = '"Noto Sans Sinhala", "Noto Sans Tamil", "Noto Naskh Arabic", "Segoe UI", sans-serif';
  const margin = 95;
  const textWidth = canvas.width - margin * 2;
  let y = 0;
  let page = 0;

  const startPage = () => {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#6034b7';
    context.fillRect(margin, 80, textWidth, 7);
    context.font = 'bold 53px ' + font;
    context.textAlign = 'left';
    context.direction = 'ltr';
    context.fillStyle = '#24153c';
    context.fillText('ShieldHer AI · Incident summary', margin, 158);
    y = 235;
  };
  const savePage = () => {
    context.direction = 'ltr';
    context.textAlign = 'left';
    context.font = '25px ' + font;
    context.fillStyle = '#635872';
    context.fillText('Page ' + (page + 1), margin, canvas.height - 62);
    if (page > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.91), 'JPEG', 0, 0, 210, 297);
    page++;
  };
  const ensureSpace = (height: number) => {
    if (y + height > canvas.height - 125) {
      savePage();
      startPage();
    }
  };
  const drawText = (text: string, bold = false) => {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    for (const paragraph of text.split(/\r?\n/)) {
      const rtl = /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(paragraph);
      const drawLine = (line: string) => {
        ensureSpace(55);
        context.font = (bold ? 'bold ' : '') + '34px ' + font;
        context.direction = rtl ? 'rtl' : 'ltr';
        context.textAlign = rtl ? 'right' : 'left';
        context.fillStyle = bold ? '#6034b7' : '#24153c';
        context.fillText(line, rtl ? canvas.width - margin : margin, y);
        y += 54;
      };
      context.font = (bold ? 'bold ' : '') + '34px ' + font;
      let line = '';
      for (const word of paragraph.split(/(\s+)/u)) {
        if (context.measureText(line + word).width <= textWidth) {
          line += word;
          continue;
        }
        if (line.trim()) drawLine(line.trimEnd());
        line = '';
        for (const { segment } of segmenter.segment(word.trimStart())) {
          if (context.measureText(line + segment).width > textWidth && line) {
            drawLine(line);
            line = '';
          }
          line += segment;
        }
      }
      drawLine(line.trimEnd());
    }
  };
  const field = (label: string, content: string) => {
    ensureSpace(125);
    drawText(label, true);
    drawText(content);
    y += 17;
  };

  await Promise.all([
    document.fonts.load('34px "Noto Sans Sinhala"', 'සිංහල'),
    document.fonts.load('34px "Noto Sans Tamil"', 'தமிழ்'),
    document.fonts.load('34px "Noto Naskh Arabic"', 'اردو'),
  ]);
  startPage();
  field('Prepared', new Date().toLocaleString(undefined, { timeZoneName: 'short' }));
  if (report.platform) field('Platform', report.platform);
  if (report.when) field('Incident date and time', report.when.replace('T', ' ') + ' (as entered)');
  field('What happened', report.description);
  if (report.original) field('Original message or link', report.original);
  if (report.analysis) field('AI-generated guidance', report.analysis);
  if (report.image) {
    const screenshot = new Image();
    screenshot.src = report.image.dataUrl;
    await screenshot.decode();
    const scale = Math.min(1, textWidth / report.image.width, 1260 / report.image.height);
    const width = report.image.width * scale;
    const height = report.image.height * scale;
    ensureSpace(height + 65);
    drawText('Screenshot copy', true);
    context.drawImage(screenshot, margin, y, width, height);
  }
  savePage();
  pdf.save('shieldher-incident-' + new Date().toISOString().slice(0, 10) + '.pdf');
}

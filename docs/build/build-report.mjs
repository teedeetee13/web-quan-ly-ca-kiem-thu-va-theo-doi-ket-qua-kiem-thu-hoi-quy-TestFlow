/**
 * Dựng báo cáo Bài tập lớn (.docx) từ các tệp Markdown trong docs/bao-cao và docs/CHUONG_2_PHAN_TICH_THIET_KE.md.
 * Thể thức theo mẫu của trường: Times New Roman 14, giãn dòng 1.5, lề trên 2 cm, dưới 2 cm, trái 3,5 cm, phải 2 cm.
 * Mục lục, danh mục bảng, danh mục hình là trường (field) của Word, được cập nhật số trang ở bước export-pdf.ps1.
 * Chạy: npm run report  →  HO_SO_NOP/BaoCao_TestFlow.docx
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sizeOf from 'image-size';
import {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LevelFormat, Packer, PageBreak,
  PageBorderDisplay, PageBorderOffsetFrom, PageBorderZOrder, PageNumber, Paragraph, ShadingType, StyleLevel, Table, TableCell, TableOfContents, TableRow, TextRun,
  VerticalAlign, WidthType,
} from 'docx';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(DOCS, '..');
const OUT_DIR = process.env.HO_SO_NOP ?? path.resolve(ROOT, '..', 'HO_SO_NOP'); // thư mục nộp bài ĐACN_CNPM/HO_SO_NOP
const FONT = 'Times New Roman';
const MONO = 'Consolas';
const CM = 567; // 1 cm = 567 DXA
const PAGE_W = 11906; // A4
// Theo HD.T01: lề trái 3,0 cm, phải 2,0 cm, trên 2,5 cm, dưới 2,0 cm; Times New Roman 13, giãn dòng 1,5, cách đoạn 6pt.
const MARGIN = { top: Math.round(2.5 * CM), bottom: 2 * CM, left: 3 * CM, right: 2 * CM };
const CONTENT_W = PAGE_W - MARGIN.left - MARGIN.right; // ≈ 8789 DXA
const CONTENT_PX = Math.floor((CONTENT_W / 1440) * 96 * 0.75); // hình rộng tối đa 75% khổ chữ (HD.T01)
const MAX_IMG_H = 700;

export const SV = {
  ten: 'Trần Đức Trường',
  mssv: '20233802',
  lop: 'DCCNTT.14.10',
  gvhd: 'ThS. Mai Văn Linh',
  detai: 'XÂY DỰNG ỨNG DỤNG WEB QUẢN LÝ CA KIỂM THỬ VÀ THEO DÕI KẾT QUẢ KIỂM THỬ HỒI QUY TESTFLOW',
};

// ---------------------------------------------------------------- Markdown → docx

function inline(text, base = {}) {
  const runs = [];
  for (const part of text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g)) {
    if (!part) continue;
    if (part.startsWith('**')) runs.push(new TextRun({ ...base, text: part.slice(2, -2), bold: true }));
    else if (part.startsWith('`')) runs.push(new TextRun({ ...base, text: part.slice(1, -1), font: MONO, size: (base.size ?? 26) - 4 }));
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) runs.push(new TextRun({ ...base, text: part.slice(1, -1), italics: true }));
    else runs.push(new TextRun({ ...base, text: part }));
  }
  return runs;
}

export const body = (text, opts = {}) =>
  new Paragraph({ children: inline(text), alignment: AlignmentType.JUSTIFIED, indent: { firstLine: CM }, ...opts });

function image(file) {
  const buf = fs.readFileSync(file);
  const { width, height } = sizeOf(buf);
  let w = Math.min(CONTENT_PX, width / (width > 1500 ? 2 : 1));
  let h = (height / width) * w;
  if (h > MAX_IMG_H) {
    h = MAX_IMG_H;
    w = (width / height) * h;
  }
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    keepNext: true,
    spacing: { before: 120, after: 60, line: 240 },
    children: [new ImageRun({ type: 'png', data: buf, transformation: { width: Math.round(w), height: Math.round(h) } })],
  });
}

function codeBlock(lines) {
  return lines.map(
    (l, i) =>
      new Paragraph({
        shading: { type: ShadingType.CLEAR, fill: 'F2F4F7', color: 'auto' },
        spacing: { before: i === 0 ? 120 : 0, after: i === lines.length - 1 ? 160 : 0, line: 240 },
        indent: { left: 200, right: 200 },
        children: [new TextRun({ text: l.length ? l : ' ', font: MONO, size: 19 })],
      }),
  );
}

export function table(rows) {
  const cols = rows[0].length;
  // Độ rộng cột theo độ dài nội dung, có chặn trên và dưới để cột ngắn không quá hẹp.
  const plain = (t) => (t ?? '').replace(/[*`]/g, '').replace(/<br\s*\/?>/g, ' ');
  const weight = Array.from({ length: cols }, (_, c) =>
    Math.min(60, Math.max(6, ...rows.map((r) => plain(r[c]).length))),
  );
  // Cột không được hẹp hơn từ dài nhất trong cột (tránh "TS-01" bị bẻ dòng).
  const minW = Array.from({ length: cols }, (_, c) =>
    Math.max(...rows.map((r) => Math.max(0, ...plain(r[c]).split(/\s+/).map((w) => w.length)))) * 125 + 220,
  );
  const sum = weight.reduce((a, b) => a + b, 0);
  let widths = weight.map((w, c) => Math.max(minW[c], Math.floor((w / sum) * CONTENT_W)));
  const over = widths.reduce((a, b) => a + b, 0) - CONTENT_W;
  if (over > 0) {
    const flex = widths.map((w, c) => Math.max(0, w - minW[c]));
    const flexSum = flex.reduce((a, b) => a + b, 0) || 1;
    widths = widths.map((w, c) => Math.floor(w - (flex[c] / flexSum) * over));
  }
  widths[cols - 1] += CONTENT_W - widths.reduce((a, b) => a + b, 0);
  const border = { style: BorderStyle.SINGLE, size: 4, color: '7F8A99' };
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: widths,
    borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
    rows: rows.map(
      (r, ri) =>
        new TableRow({
          tableHeader: ri === 0,
          cantSplit: true,
          children: widths.map(
            (w, c) =>
              new TableCell({
                width: { size: w, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                margins: { top: 40, bottom: 40, left: 80, right: 80 },
                shading: ri === 0 ? { type: ShadingType.CLEAR, fill: 'DCE3EE', color: 'auto' } : undefined,
                children: (r[c] ?? '').trim().split(/<br\s*\/?>/).map(
                  (part) =>
                    new Paragraph({
                      spacing: { before: 0, after: 0, line: 260 },
                      alignment: ri === 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
                      children: inline(part.trim(), { size: 24, bold: ri === 0 ? true : undefined }),
                    }),
                ),
              }),
          ),
        }),
    ),
  });
}

/** Chương 2 dùng ảnh PNG thay cho SVG và khối Mermaid, theo số hình ở chú thích. */
function figureFile(caption) {
  const m = /Hình (\d+)\.(\d+)\./.exec(caption);
  return m ? path.join(DOCS, 'diagrams', 'png', `hinh-${m[1]}-${m[2]}.png`) : null;
}

const source = (text) =>
  new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 40, after: 160 }, children: [new TextRun({ text: `(Nguồn: ${text})`, italics: true })] });

export function convert(md, mdDir, { breakFirstH1 = true } = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let firstH1 = true;
  let pendingTableSource = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim() === '---') continue;
    if (line.trim() === '<!-- pagebreak -->') {
      out.push(new Paragraph({ children: [new PageBreak()] }));
      continue;
    }

    if (line.startsWith('```')) {
      const isMermaid = line.includes('mermaid');
      const code = [];
      while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]);
      if (isMermaid) {
        const cap = lines.slice(i + 1).find((l) => l.trim());
        out.push(image(figureFile(cap)));
      } else out.push(...codeBlock(code));
      continue;
    }
    if (line.startsWith('> ')) continue; // ghi chú làm việc, không đưa vào báo cáo

    const h = /^(#{1,3}) (.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const text = h[2].trim();
      if (level === 1) {
        out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: breakFirstH1 || !firstH1, children: [new TextRun(text.toUpperCase())] }));
        firstH1 = false;
      } else out.push(new Paragraph({ heading: level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3, children: [new TextRun(text)] }));
      continue;
    }

    const img = /^!\[[^\]]*\]\(([^)]+)\)$/.exec(line.trim());
    if (img) {
      const cap = lines.slice(i + 1).find((l) => l.trim());
      const src = img[1].endsWith('.svg') ? figureFile(cap) : path.resolve(mdDir, img[1]);
      out.push(image(src));
      continue;
    }

    const cap = /^\*((Hình|Bảng) [0-9A-Z]+(?:\.\d+)?\..*)\*$/.exec(line.trim());
    if (cap) {
      const isFig = cap[2] === 'Hình';
      out.push(
        new Paragraph({
          style: isFig ? 'CaptionHinh' : 'CaptionBang',
          keepNext: !isFig,
          children: [new TextRun(cap[1])],
        }),
      );
      // Dòng trích nguồn đặt dưới hình (sau chú thích) hoặc dưới bảng, căn phải, in nghiêng (HD.T01 mục 8.2.3).
      if (isFig) out.push(source(/^Hình 3\./.test(cap[1]) ? 'Ảnh chụp màn hình ứng dụng TestFlow' : 'Sinh viên thiết kế'));
      else pendingTableSource = true;
      continue;
    }

    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|');
        if (!cells.every((c) => /^\s*:?-+:?\s*$/.test(c))) rows.push(cells);
        i++;
      }
      i--;
      out.push(table(rows));
      if (pendingTableSource) out.push(source('Sinh viên tổng hợp'));
      else out.push(new Paragraph({ spacing: { before: 0, after: 120 }, children: [] }));
      pendingTableSource = false;
      continue;
    }

    const bullet = /^- (.*)$/.exec(line);
    if (bullet) {
      out.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, alignment: AlignmentType.JUSTIFIED, children: inline(bullet[1]) }));
      continue;
    }
    const num = /^(\d+)\. (.*)$/.exec(line);
    if (num) {
      out.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { left: CM, hanging: 400 }, children: inline(`${num[1]}. ${num[2]}`) }));
      continue;
    }
    if (/^\[\d+\]/.test(line)) {
      out.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { left: 700, hanging: 700 }, children: inline(line) }));
      continue;
    }
    out.push(body(line));
  }
  return out;
}

// ---------------------------------------------------------------- Phần đầu báo cáo

const center = (text, opts = {}) =>
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0, line: 300 }, ...opts.p, children: [new TextRun({ text, ...opts.r })] });

/** Bìa theo mẫu BM.T04 (cá nhân) của trường: khung viền kép, logo, thông tin học phần và bảng thông tin sinh viên. */
function cover() {
  const logo = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'logo-eaut.png'));
  const line = (label, value, after = 120) =>
    new Paragraph({
      indent: { left: 700 },
      spacing: { before: 0, after, line: 300 },
      children: [new TextRun({ text: `${label}: `, bold: true, size: 30 }), new TextRun({ text: value, bold: true, size: 30 })],
    });
  const dotted = { style: BorderStyle.DOTTED, size: 4, color: '808080' };
  return [
    center('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ ĐÔNG Á', { r: { size: 28 }, p: { spacing: { before: 0, after: 60 } } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { left: 2000, right: 2000 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 2 } },
      spacing: { after: 500 },
      children: [new TextRun({ text: 'KHOA CÔNG NGHỆ THÔNG TIN', bold: true, size: 28 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 700 },
      children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 140, height: 140 } })],
    }),
    center('BÀI TẬP LỚN', { r: { size: 48, bold: true, color: 'FF0000' }, p: { spacing: { after: 600 } } }),
    line('HỌC PHẦN', 'ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM'),
    line('MÃ ĐỀ THI', '108'),
    line('TÊN ĐỀ TÀI', SV.detai),
    line('LỚP TÍN CHỈ', 'ĐỒ ÁN CHUYÊN NGÀNH CNPM-1-1-26(N09)', 400),
    new Table({
      width: { size: 8000, type: WidthType.DXA },
      columnWidths: [3300, 4700],
      alignment: AlignmentType.CENTER,
      borders: { top: dotted, bottom: dotted, left: dotted, right: dotted, insideHorizontal: dotted, insideVertical: dotted },
      rows: [
        ['Giảng viên hướng dẫn', SV.gvhd],
        ['Sinh viên thực hiện', SV.ten],
        ['Mã sinh viên', SV.mssv],
        ['Lớp hành chính', SV.lop],
      ].map(
        ([k, v]) =>
          new TableRow({
            children: [
              new TableCell({ width: { size: 3300, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 100 }, children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: `${k}:`, size: 28, bold: true })] })] }),
              new TableCell({ width: { size: 4700, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 100 }, children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: v, size: 28 })] })] }),
            ],
          }),
      ),
    }),
    center('Bắc Ninh - 2026', { r: { size: 28, bold: true }, p: { spacing: { before: 1400 } } }),
  ];
}

const unlistedHeading = (text) =>
  new Paragraph({ style: 'FrontTitle', pageBreakBefore: true, children: [new TextRun(text)] });

function frontMatter() {
  const abbr = [
    ['API', 'Giao diện lập trình ứng dụng (Application Programming Interface)'],
    ['BTL', 'Bài tập lớn'],
    ['CNPM', 'Công nghệ phần mềm'],
    ['CSDL', 'Cơ sở dữ liệu'],
    ['CSV', 'Tệp dữ liệu phân tách bằng dấu phẩy (Comma-Separated Values)'],
    ['DTO', 'Đối tượng truyền dữ liệu (Data Transfer Object)'],
    ['E2E', 'Kiểm thử đầu cuối (End-to-End)'],
    ['ERD', 'Sơ đồ thực thể – liên kết (Entity Relationship Diagram)'],
    ['HTTP', 'Giao thức truyền siêu văn bản (Hypertext Transfer Protocol)'],
    ['JSON', 'Định dạng dữ liệu JavaScript Object Notation'],
    ['JWT', 'JSON Web Token'],
    ['ORM', 'Ánh xạ đối tượng – quan hệ (Object-Relational Mapping)'],
    ['QA', 'Đảm bảo chất lượng (Quality Assurance)'],
    ['REST', 'Kiểu kiến trúc Representational State Transfer'],
    ['UML', 'Ngôn ngữ mô hình hoá thống nhất (Unified Modeling Language)'],
    ['WBS', 'Cấu trúc phân rã công việc (Work Breakdown Structure)'],
    ['XSS', 'Tấn công chèn mã kịch bản (Cross-Site Scripting)'],
  ];
  return [
    unlistedHeading('MỤC LỤC'),
    new TableOfContents('Mục lục', { hyperlink: true, headingStyleRange: '1-3' }),

    unlistedHeading('DANH MỤC CÁC TỪ VIẾT TẮT'),
    table([['Từ viết tắt', 'Diễn giải'], ...abbr]),

    unlistedHeading('DANH MỤC CÁC BẢNG'),
    new TableOfContents('Danh mục bảng', { hyperlink: true, stylesWithLevels: [new StyleLevel('CaptionBang', 1)] }),

    unlistedHeading('DANH MỤC CÁC HÌNH VẼ'),
    new TableOfContents('Danh mục hình', { hyperlink: true, stylesWithLevels: [new StyleLevel('CaptionHinh', 1)] }),
  ];
}

// ---------------------------------------------------------------- Lắp ráp

const heading = (size, extra = {}) => ({
  run: { font: FONT, size, bold: true, color: '000000', ...extra.run },
  paragraph: { spacing: { before: 120, after: 120, line: 360 }, keepNext: true, keepLines: true, ...extra.paragraph },
});

// HD.T01: tên phần 13 đậm; đề mục lớn 13 đậm nghiêng; đề mục nhỏ 13 nghiêng; tên hình, bảng 13 đậm.
export const DOC_STYLES = {
  styles: {
    default: {
      document: { run: { font: FONT, size: 26 }, paragraph: { spacing: { line: 360, before: 120, after: 120 } } },
      heading1: heading(26, { paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 240, line: 360 } } }),
      heading2: heading(26, { run: { italics: true } }),
      heading3: heading(26, { run: { bold: false, italics: true } }),
    },
    paragraphStyles: [
      { id: 'CaptionHinh', name: 'CaptionHinh', basedOn: 'Normal', quickFormat: true,
        run: { font: FONT, size: 26, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 0, line: 300 } } },
      { id: 'CaptionBang', name: 'CaptionBang', basedOn: 'Normal', quickFormat: true,
        run: { font: FONT, size: 26, bold: true }, paragraph: { alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 80, line: 300 } } },
      { id: 'FrontTitle', name: 'FrontTitle', basedOn: 'Normal',
        run: { font: FONT, size: 26, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 240 } } },
    ],
  },
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: CM + 300, hanging: 300 } } } }],
      },
    ],
  },
};

export const PAGE = { size: { width: PAGE_W, height: 16838 }, margin: MARGIN };
export const pageFooter = () =>
  new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 26 })] })] });

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {

const parts = [
  path.join(DOCS, 'bao-cao', '00-mo-dau.md'),
  path.join(DOCS, 'bao-cao', '01-chuong-1.md'),
  path.join(DOCS, 'CHUONG_2_PHAN_TICH_THIET_KE.md'),
  path.join(DOCS, 'bao-cao', '03-chuong-3.md'),
  path.join(DOCS, 'bao-cao', '04-ket-luan.md'),
  path.join(DOCS, 'bao-cao', '06-phu-luc.md'),
  path.join(DOCS, 'bao-cao', '05-tai-lieu-tham-khao.md'),
];
const content = parts.flatMap((f) => convert(fs.readFileSync(f, 'utf8'), path.dirname(f)));

const doc = new Document({
  creator: SV.ten,
  title: 'Báo cáo BTL TestFlow',
  description: SV.detai,
  ...DOC_STYLES,
  sections: [
    {
      properties: {
        page: {
          size: { width: PAGE_W, height: 16838 },
          margin: { top: 1134, right: 1134, bottom: 1134, left: 1418 },
          borders: {
            pageBorders: { display: PageBorderDisplay.FIRST_PAGE, offsetFrom: PageBorderOffsetFrom.TEXT, zOrder: PageBorderZOrder.BACK },
            pageBorderTop: { style: BorderStyle.THICK_THIN_SMALL_GAP, size: 24, space: 5, color: 'auto' },
            pageBorderLeft: { style: BorderStyle.THICK_THIN_SMALL_GAP, size: 24, space: 5, color: 'auto' },
            pageBorderBottom: { style: BorderStyle.THICK_THIN_SMALL_GAP, size: 24, space: 5, color: 'auto' },
            pageBorderRight: { style: BorderStyle.THICK_THIN_SMALL_GAP, size: 24, space: 5, color: 'auto' },
          },
        },
      },
      children: cover(),
    },
    {
      properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: MARGIN, pageNumbers: { start: 1 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 26 })] })],
        }),
      },
      children: [...frontMatter(), ...content],
    },
  ],
});

fs.mkdirSync(OUT_DIR, { recursive: true });
const out = path.join(OUT_DIR, 'BaoCao_TestFlow.docx');
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('Đã tạo', out);
}

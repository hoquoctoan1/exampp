// Dữ liệu giả để thử ứng dụng. Không phải nội dung khóa học.
import fs from 'node:fs';
import path from 'node:path';

const PDF_NAME = 'Bài thử số 1 – dữ liệu giả.pdf';

function pdf(pageCount) {
  const pageIds = Array.from({ length: pageCount }, (_, i) => 4 + i * 2);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pageCount} /Kids [${pageIds.map((k) => `${k} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  pageIds.forEach((k, i) => {
    const body = `BT /F1 40 Tf 60 700 Td (Trang thu ${i + 1}) Tj ET`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${k + 1} 0 R >>`,
      `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
    );
  });
  let out = '%PDF-1.4\n';
  const rows = objects.map((o, i) => {
    const row = `${String(out.length).padStart(10, '0')} 00000 n \n`;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return row;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${rows.join('')}`;
  return `${out}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

const PLAN = `# Dữ liệu giả

| Thứ tự và ID mục | Trang PDF | Làm được gì? | Điểm dễ mắc | Cách dạy | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| 1 · \`token\` | 1–2 | Kể các bước | Nhầm từ với token | Ví dụ | Nêu bước tách token |
| 2 · \`cost\` | 3 | Tính chi phí | Sai đơn vị | Ví dụ | Tính lại một lượt gọi |
`;

export function dayData(day) {
  return {
    lesson: {
      day,
      title: `Bài thử ${day}: từ câu chữ đến token`,
      sourcePdf: `materials/${PDF_NAME}`,
      overview: 'Đây là dữ liệu giả để thử giao diện.',
      objectives: ['Tính được chi phí một lượt gọi từ số token và đơn giá.'],
      sections: [
        {
          id: 'token', title: 'Token là gì', sourcePages: [1, 2], termIds: ['token', 'tokenizer'],
          blocks: [
            { id: 'token-p1', type: 'paragraph', text: 'Mô hình đọc token, không đọc nguyên câu. Tokenizer cắt câu thành từng token. Mỗi token có một số hiệu.' },
            { id: 'token-flow', type: 'flow', text: 'Câu chữ đi qua các bước:', steps: ['Câu người dùng nhập', 'Tokenizer cắt câu', 'Dãy số hiệu đi vào mô hình'] },
          ],
        },
        {
          id: 'cost', title: 'Tính chi phí', sourcePages: [3], termIds: [],
          blocks: [
            { id: 'cost-ex', type: 'workedExample', text: 'Một lượt gọi dùng 1.000 token, giá 2 USD mỗi triệu token.', steps: ['1.000 / 1.000.000 = 0,001', '0,001 × 2 = 0,002 USD'] },
          ],
        },
      ],
    },
    glossary: {
      day,
      terms: [
        { id: 'token', label: 'Token', quickExplanation: 'Mảnh chữ nhỏ mà mô hình đọc.', knowledgePath: ['AI', 'Mô hình ngôn ngữ', 'Token'], flowSteps: ['Câu chữ', 'Token', 'Mô hình'], example: '“Xin chào” có thể thành hai token.', sourcePages: [1] },
        { id: 'tokenizer', label: 'Tokenizer (bộ tách token)', quickExplanation: 'Bộ phận cắt câu thành token.', knowledgePath: ['AI', 'Mô hình ngôn ngữ', 'Tiền xử lý'], flowSteps: ['Câu chữ', 'Tokenizer cắt câu', 'Mô hình'], example: 'Câu “Tôi học AI” được cắt thành ba mảnh.', sourcePages: [2] },
      ],
    },
    questions: {
      day,
      questions: [
        { id: 'q-cost', prompt: 'Một lượt gọi dùng 3.000 token. Giá giả định là 2 USD mỗi triệu token. Hãy tính chi phí.', sampleAnswer: '3.000 / 1.000.000 × 2 = 0,006 USD.', keyPoints: ['Đổi số token sang triệu token', 'Kết quả 0,006 USD'], sectionIds: ['cost'], sourcePages: [3] },
        { id: 'q-order', prompt: 'Câu “Xin chào” phải qua bước nào trước khi vào mô hình? Giải thích vì sao.', sampleAnswer: 'Câu phải qua tokenizer, vì mô hình đọc token.', keyPoints: ['Nêu tokenizer'], sectionIds: ['token'], sourcePages: [2] },
      ],
    },
  };
}

export function writeDay(root, day, data = dayData(day)) {
  const dir = path.join(root, 'content', `day-${String(day).padStart(2, '0')}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(root, 'materials'), { recursive: true });
  fs.writeFileSync(path.join(root, 'materials', PDF_NAME), pdf(3));
  fs.writeFileSync(path.join(dir, 'teaching-plan.md'), PLAN);
  for (const [name, value] of Object.entries(data)) {
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(value, null, 2));
  }
}

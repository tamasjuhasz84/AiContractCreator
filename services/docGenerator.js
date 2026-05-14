// Service: Munkaszerződés DOCX generálása
// A `docx` npm csomag segítségével programozottan generálja a dokumentumot.
// Production-ban: docxtemplater + Word-sablon lenne javasolt (jogi szöveg szerkeszthetőség)

import {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  Packer,
} from 'docx';

/**
 * Munkaszerződés DOCX generálása a kinyert és ellenőrzött adatokból.
 * @param {Object} data - A kinyert személyes adatok
 * @returns {Promise<Buffer>} DOCX fájl buffer
 */
export async function generateContract(data) {
  const today = new Date().toLocaleDateString('hu-HU');

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Cím
          new Paragraph({
            text: 'MUNKASZERZŐDÉS',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // AI disclaimer banner — jól láthatóan a cím után
          new Paragraph({
            children: [
              new TextRun({
                text: '⚠️  AI által előkészített dokumentum — ügyintézői ellenőrzés szükséges',
                bold: true,
                color: 'CC3300',
                size: 22,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),

          // Alcím
          new Paragraph({
            children: [
              new TextRun({
                text: '(POC demonstráció — jogilag nem érvényes)',
                italics: true,
                color: '888888',
                size: 18,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 600 },
          }),

          // Bevezető szöveg
          new Paragraph({
            children: [
              new TextRun(
                'Amely létrejött egyrészről a Minta Kft. (székhely: 1234 Budapest, Példa u. 5., adószám: 12345678-2-41) mint munkáltató (továbbiakban: Munkáltató), másrészről az alábbi munkavállaló között:'
              ),
            ],
            spacing: { after: 400 },
          }),

          // Adatok táblázata
          buildDataTable(data),

          // Üres sor
          new Paragraph({ spacing: { after: 400 } }),

          // Szerződés szövege
          ...buildContractBody(data),

          // Aláírás
          new Paragraph({ spacing: { before: 800, after: 200 } }),
          new Paragraph({
            children: [new TextRun(`Kelt: Budapest, ${today}`)],
            spacing: { after: 600 },
          }),

          buildSignatureTable(),

          // Lábléc disclaimer
          new Paragraph({
            children: [
              new TextRun({
                text: '⚠️ AI által előkészített dokumentum — ügyintézői ellenőrzés szükséges. Jogilag nem érvényes minta.',
                color: 'CC3300',
                italics: true,
                size: 18,
              }),
            ],
            spacing: { before: 800 },
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}

/** Személyes adatok táblázata */
function buildDataTable(data) {
  const rows = [
    ['Teljes név', data.fullName],
    ['Születési hely', data.birthPlace],
    ['Születési dátum', data.birthDate],
    ['Anyja neve', data.motherName],
    ['Adóazonosító jel', data.taxId],
    ['Lakcím', data.address],
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      ([label, value]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 35, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: label, bold: true })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 65, type: WidthType.PERCENTAGE },
              children: [new Paragraph({ text: value || '—' })],
            }),
          ],
        })
    ),
  });
}

/** Szerződés szöveges tartalma */
function buildContractBody(data) {
  return [
    new Paragraph({
      text: '1. A munkaviszony tárgya',
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 },
    }),
    new Paragraph({
      text: `A Munkáltató ${data.fullName} munkavállalót határozatlan idejű munkaviszony keretében alkalmazza, teljes munkaidőben.`,
      spacing: { after: 300 },
    }),

    new Paragraph({
      text: '2. A munkavégzés helye',
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 },
    }),
    new Paragraph({
      text: 'A munkavégzés helye: 1234 Budapest, Példa u. 5.',
      spacing: { after: 300 },
    }),

    new Paragraph({
      text: '3. A munkakör megnevezése',
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 },
    }),
    new Paragraph({
      text: '[Munkakör neve — production-ban kitöltendő]',
      spacing: { after: 300 },
    }),

    new Paragraph({
      text: '4. Az alapbér',
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 },
    }),
    new Paragraph({
      text: '[Alapbér összege — production-ban kitöltendő]',
      spacing: { after: 300 },
    }),
  ];
}

/** Aláírás szekció */
function buildSignatureTable() {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideH: { style: BorderStyle.NONE },
      insideV: { style: BorderStyle.NONE },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 45, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: '..................................', color: '444444' })],
                spacing: { before: 600 },
              }),
              new Paragraph({ text: 'Munkáltató' }),
            ],
          }),
          new TableCell({
            width: { size: 10, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ text: '' })],
          }),
          new TableCell({
            width: { size: 45, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: '..................................', color: '444444' })],
                spacing: { before: 600 },
              }),
              new Paragraph({ text: 'Munkavállaló' }),
            ],
          }),
        ],
      }),
    ],
  });
}

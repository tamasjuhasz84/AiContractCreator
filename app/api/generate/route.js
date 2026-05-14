// API Route: Munkaszerződés DOCX generálása a kinyert és ellenőrzött adatokból

import { generateContract } from '@/services/docGenerator';

export async function POST(request) {
  try {
    const data = await request.json();

    // Kötelező mezők validálása
    const required = ['fullName', 'birthPlace', 'birthDate', 'motherName', 'taxId', 'address'];
    const missing = required.filter((key) => !data[key]);

    if (missing.length > 0) {
      return Response.json(
        { error: `Hiányzó mezők: ${missing.join(', ')}` },
        { status: 400 }
      );
    }

    const docBuffer = await generateContract(data);

    return new Response(docBuffer, {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename="munkaszerzodes.docx"',
      },
    });
  } catch (error) {
    return Response.json({ error: 'Generálási hiba: ' + error.message }, { status: 500 });
  }
}

// API Route: AI-alapú adatkinyerés dokumentumképekből
// MOCK mód:   USE_MOCK_AI=true  → fiktív adatok, nincs API hívás
// VALÓDI mód: USE_MOCK_AI=false → Gemini Vision API

import { extractDataFromDocuments } from "@/services/aiExtraction";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files");

    if (!files || files.length === 0) {
      return Response.json({ error: "Nincs feltöltött fájl" }, { status: 400 });
    }

    // Fájltípus ellenőrzés — csak képek engedélyezettek
    const invalidFiles = files.filter((f) => !f.type.startsWith("image/"));
    if (invalidFiles.length > 0) {
      return Response.json(
        {
          error: `Nem támogatott fájltípus: ${invalidFiles.map((f) => f.name).join(", ")}`,
        },
        { status: 400 },
      );
    }

    // Képek base64 konvertálása az AI service számára
    const imageDataArray = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        return {
          base64: buffer.toString("base64"),
          mimeType: file.type,
          name: file.name,
        };
      }),
    );

    const extractedData = await extractDataFromDocuments(imageDataArray);
    return Response.json(extractedData);
  } catch (error) {
    console.error("[/api/extract] Hiba:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

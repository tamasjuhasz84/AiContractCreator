// Service: AI-alapú adatkinyerés dokumentumképekből
//
// Két mód:
//   MOCK   → USE_MOCK_AI=true  (nem hív Gemini-t, fiktív adatokat ad vissza)
//   VALÓDI → USE_MOCK_AI=false + GEMINI_API_KEY szükséges

import { GoogleGenerativeAI } from "@google/generative-ai";

// Üres alap struktúra — ha egy mező nem található, üres string marad
const EMPTY_DATA = {
  fullName: "",
  birthPlace: "",
  birthDate: "",
  motherName: "",
  taxId: "",
  address: "",
  documentTypes: [],
};

// Mock válasz — fiktív magyar személyes adatok (offline fejlesztéshez)
const MOCK_EXTRACTED_DATA = {
  fullName: "Kovács Péter",
  birthPlace: "Budapest",
  birthDate: "1992-04-12",
  motherName: "Nagy Anna",
  taxId: "8123456789",
  address: "1111 Budapest, Minta utca 1.",
  documentTypes: ["személyi igazolvány", "lakcímkártya", "adókártya"],
};

// Gemini Vision prompt — magyar személyes dokumentumokra optimalizálva
const PROMPT = `Te egy precíz dokumentum-feldolgozó AI asszisztens vagy.
Feladatod: magyar személyes okmányokból (személyi igazolvány, lakcímkártya, adókártya) adatokat kinyerni.

Szabályok:
- Csak és kizárólag valid JSON-t adj vissza, semmi más szöveget, magyarázatot vagy markdown formázást.
- Ha egy mező nem olvasható vagy nem szerepel a dokumentumon, használj üres stringet ("").
- Ne találj ki adatokat — csak amit ténylegesen látsz a képen.
- A dátumot ÉÉÉÉ-HH-NN formátumban add meg.

Adj vissza PONTOSAN ilyen JSON struktúrát:
{
  "fullName": "Teljes születési név",
  "birthPlace": "Születési hely (város)",
  "birthDate": "Születési dátum ÉÉÉÉ-HH-NN formátumban",
  "motherName": "Anyja neve (születési névvel)",
  "taxId": "Adóazonosító jel (10 számjegy)",
  "address": "Teljes lakcím (irányítószám, település, utca, házszám)",
  "documentTypes": ["felismert dokumentumtípusok tömbje"]
}

Felismerhető dokumentumtípusok: "személyi igazolvány", "lakcímkártya", "adókártya".`;

/**
 * Markdown code block eltávolítása a Gemini válaszából.
 * Pl.: ```json { ... } ``` → { ... }
 */
function cleanJsonResponse(raw) {
  return raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

/**
 * Kinyeri a személyes adatokat dokumentumképekből Gemini Vision segítségével.
 * @param {Array<{base64: string, mimeType: string, name: string}>} imageDataArray
 * @returns {Promise<Object>} Strukturált személyes adatok
 */
export async function extractDataFromDocuments(imageDataArray) {
  if (!imageDataArray || imageDataArray.length === 0) {
    throw new Error("Nincs feltöltött dokumentum");
  }

  // --- MOCK mód ---
  if (process.env.USE_MOCK_AI === "true" || !process.env.GEMINI_API_KEY) {
    console.log("[aiExtraction] MOCK mód — valódi AI hívás kihagyva");
    await new Promise((r) => setTimeout(r, 1800));
    return MOCK_EXTRACTED_DATA;
  }

  // --- VALÓDI Gemini Vision mód ---
  console.log(`[aiExtraction] Gemini Vision hívás — ${imageDataArray.length} kép`);

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // gemini-2.0-flash: gyors multimodális modell, ingyenes tier-en elérhető
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  // Képek összeállítása a Gemini inlineData formátumba
  const imageParts = imageDataArray.map(({ base64, mimeType }) => {
    const supported = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
    if (!supported.includes(mimeType)) {
      throw new Error(
        `Nem támogatott képformátum: ${mimeType}. Használj JPG, PNG vagy WebP formátumot.`
      );
    }
    return { inlineData: { data: base64, mimeType } };
  });

  let rawText;
  try {
    const result = await Promise.race([
      model.generateContent([PROMPT, ...imageParts]),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 30_000)
      ),
    ]);
    rawText = result.response.text();
  } catch (err) {
    if (err.message === "timeout") {
      throw new Error("A Gemini API nem válaszolt időben (30s timeout)");
    }
    const msg = err.message || "";
    if (msg.includes("API_KEY_INVALID") || msg.includes("401")) {
      throw new Error("Érvénytelen Gemini API kulcs — ellenőrizd a GEMINI_API_KEY értékét");
    }
    if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
      throw new Error("Gemini API kvóta kimerült — próbáld újra pár másodperc múlva");
    }
    if (msg.includes("INVALID_ARGUMENT") || msg.includes("400")) {
      throw new Error(
        "Hibás kérés a Gemini API felé (pl. nem támogatott képformátum vagy túl nagy fájl)"
      );
    }
    throw new Error("Gemini API hiba: " + msg);
  }

  if (!rawText || !rawText.trim()) {
    throw new Error("A Gemini üres választ adott vissza");
  }

  // Markdown code block és extra szöveg eltávolítása, majd JSON kinyerése
  const cleaned = cleanJsonResponse(rawText);
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("[aiExtraction] Érvénytelen Gemini válasz:", rawText);
    throw new Error("A Gemini nem adott vissza érvényes JSON-t");
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("A kinyert JSON nem értelmezhető — próbáld újra");
  }

  // Hiányzó mezők feltöltése üres stringgel (ne legyen undefined a form-ban)
  return { ...EMPTY_DATA, ...parsed };
}

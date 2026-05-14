# AI Contract Creator — POC

> ⚠️ **Ez egy AI-native technikai demonstráció, nem production-ready HR rendszer. A generált dokumentumok jogilag nem érvényesek.**

Magyar személyes dokumentumokból (személyi igazolvány, lakcímkártya, adókártya) **Gemini Vision** segítségével strukturált adatokat kinyerő, majd munkaszerződés DOCX-ot automatikusan generáló alkalmazás.

---

## 🏗️ Architektúra

```
[Felhasználó]
     │
     ▼
[1] Dokumentumkép feltöltése (JPG/PNG/WebP, max 5MB)
     │
     ▼
[2] Vision Extraction — Gemini 2.0 Flash Vision API
    • Base64 képkonvertálás
    • Magyar specifikus prompt
    • Strukturált JSON visszaadása
     │
     ▼
[3] Strukturált JSON
    { fullName, birthPlace, birthDate, motherName, taxId, address }
     │
     ▼
[4] Human Review — ügyintéző ellenőrzi és szerkeszti az adatokat
     │
     ▼
[5] Approval — "Ellenőrizve ügyintéző által" checkbox (kötelező)
     │
     ▼
[6] DOCX Generálás — programozott munkaszerződés-minta
     │
     ▼
[7] Automatikus letöltés → munkaszerzodes.docx
```

---

## 🚀 Indítás

### 1. Függőségek telepítése

```bash
npm install
```

### 2. Gemini API kulcs megszerzése (ingyenes)

1. Nyisd meg: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Jelentkezz be Google-fiókkal → **"Create API key"**
3. Másold ki a kulcsot

> 💡 **Free tier:** `gemini-2.0-flash` ingyenesen elérhető napi kvótával — elegendő POC teszteléshez.

### 3. Környezeti változók beállítása

```bash
cp .env.example .env.local
```

`.env.local` tartalma:

```env
# MOCK mód (offline, API kulcs nélkül):
USE_MOCK_AI=true
GEMINI_API_KEY=

# VALÓDI Gemini Vision mód:
# USE_MOCK_AI=false
# GEMINI_API_KEY=AIzaSy...
```

| Változó | Érték | Leírás |
|---|---|---|
| `USE_MOCK_AI` | `true` | MOCK mód — fiktív adatok, API kulcs nem szükséges |
| `USE_MOCK_AI` | `false` | VALÓDI mód — Gemini 2.0 Flash Vision API hívás |
| `GEMINI_API_KEY` | `AIzaSy...` | Google AI Studio API kulcs |

### 4. Fejlesztői szerver indítása

```bash
npm run dev
```

Az alkalmazás elérhető: **http://localhost:3000**

---

## 🎬 Demo Flow

### MOCK módban (API kulcs nélkül)
1. `.env.local`: `USE_MOCK_AI=true`
2. `npm run dev` → http://localhost:3000
3. Tölts fel **bármilyen képet** (akár random PNG is megfelel)
4. ~1.8s múlva a fiktív **Kovács Péter** adatai megjelennek
5. Checkbox bejelölés → **Szerződés generálása** → automatikus `.docx` letöltés ✅

### VALÓDI Gemini Vision módban
1. `.env.local`: `USE_MOCK_AI=false`, `GEMINI_API_KEY=AIzaSy...`
2. `npm run dev` → http://localhost:3000
3. Tölts fel **személyi igazolvány / lakcímkártya / adókártya képet** (JPG/PNG/WebP)
   - Legjobb eredmény: jó megvilágítású, éles, egyenes fénykép
   - Ajánlott felbontás: min. 800×600 px
4. Gemini 2.0 Flash kinyeri az adatokat (~3–10s)
5. Ellenőrzés, szükség esetén javítás → checkbox → generálás → automatikus letöltés ✅

### Tesztelhető dokumentumok
| Dokumentum | Kinyert adatok |
|---|---|
| Személyi igazolvány | fullName, birthPlace, birthDate, motherName |
| Lakcímkártya | address, fullName |
| Adókártya | taxId, fullName |

---

## 🤖 AI modellek

### Miért Gemini Vision?

- **Ingyenes tier:** `gemini-2.0-flash` napi kvótával elérhető API kulcs nélküli fejlesztéshez
- **Multimodális:** natív képfeldolgozás, nem szükséges külön OCR előfeldolgozás
- **Magyar nyelv:** az alapmodell ismeri a magyar dokumentumformátumokat
- **Gyors:** ~3–8 másodperces feldolgozási idő képenként
- **JSON mód:** struktúrált kimenet kérhető direkt a promptban

| Feladat | Jelenlegi (POC) | Production javaslat |
|---|---|---|
| Dokumentum adatkinyerés | `gemini-2.0-flash` | `gemini-1.5-pro` (pontosabb) |
| Adatok validálása | — | `gemini-2.0-flash` rule-based check |
| Szerződés szöveg gen. | — | `gemini-1.5-pro` + jogi sablon |

---

## 📄 DOCX Generálás

A `docx` npm csomag segítségével programozottan épül fel a dokumentum:

| Szekció | Tartalom |
|---|---|
| Cím | MUNKASZERZŐDÉS |
| Disclaimer | ⚠️ AI által előkészített dokumentum — ügyintézői ellenőrzés szükséges |
| Bevezető | Munkáltató adatai (minta Kft.) |
| Adattábla | Munkavállaló összes kinyert adata |
| Szerződéstörzs | 4 alapcikkely (munkaviszony, hely, munkakör, alapbér) |
| Aláírás | Munkáltató + Munkavállaló aláírás szekció |
| Lábléc | POC disclaimer (piros, dőlt) |

**Használt npm package:** `docx@^8.5.0`

**Production-ban javasolt:** `docxtemplater` + jogilag validált Word-sablon

---

## ⚠️ Known Limitations

| Limitáció | Leírás |
|---|---|
| **Free tier kvóta** | Gemini API napi híváskorlátja — POC tesztelésre elegendő, de production alatt gyorsan kimeríthető |
| **OCR pontosság** | Homályos, alacsony felbontású vagy nem egyenes képeken az extraction pontatlan lehet |
| **Képfelbontás érzékenység** | Min. ~800×600px ajánlott; mobilkamerával készített képek általában jók |
| **Nem támogatott dokumentumok** | Útlevél, vezetői engedély, cégkivonat — a prompt csak 3 dokumentumtípusra van optimalizálva |
| **Dátumformátum variancia** | Magyar dokumentumokon előforduló dátumformátumok (`1992. ápr. 12.`) helyett ÉÉÉÉ-HH-NN kérünk — előfordulhat parsing hiba |
| **Manuális review kötelező** | Az AI extraction hibázhat — minden esetben ügyintézői ellenőrzés szükséges |
| **1 kép/request limit** | Gemini quota védelem miatt csak az első feltöltött kép kerül feldolgozásra |
| **Nincs perzisztencia** | Adatok nem kerülnek adatbázisba — oldalfrissítés után elvesznek |

---

## 🔮 Future Improvements

| Fejlesztési irány | Leírás |
|---|---|
| **Dokumentumtípus auto-felismerés** | A modell önállóan azonosítsa a dokumentum típusát, és válasszon optimális extraction promptot |
| **Confidence scoring** | Mezőnkénti megbízhatósági pontszám — az ügyintéző azonnal látja, melyik adat bizonytalan |
| **Több kép/request** | Több dokumentum egyszerre (pl. személyi + lakcím + adókártya → teljes adatsor) |
| **Audit log** | Ki, mikor, milyen dokumentumból nyert ki adatot, és milyen szerződést generált |
| **Advanced preprocessing** | Képélesítés, kontrasztnövelés extraction előtt (sharp/canvas) — jobb OCR eredmény |
| **Docxtemplater + jogi sablon** | Jogilag validált Word sablon szerkeszthető mezőkkel |
| **Autentikáció** | Ügyintézői bejelentkezés, szerepkör-alapú hozzáférés |
| **Azure/OpenAI enterprise** | GPT-4o Vision + Azure OpenAI — enterprise SLA, EU adatközpont |
| **Batch feldolgozás** | Több szerződés párhuzamos generálása |
| **E-mail értesítés** | Generált szerződés automatikus küldése aláírásra |

---

## 🔒 Adatvédelmi megfontolások

> ⚠️ **Fontos:** Ez a POC **valódi személyes adatokat küld a Gemini API-nak.** Éles rendszerben az alábbiak kötelezők:

- **GDPR compliance:** felhasználói beleegyezés, adatkezelési tájékoztató
- **Adatminimalizálás:** csak a szükséges mezők kinyerése és tárolása
- **Titkosítás:** képek és kinyert adatok titkosított tárolása (at rest + in transit)
- **Törlési policy:** adatok meghatározott idő után automatikus törlése
- **Audit trail:** ki, mikor, milyen adathoz fért hozzá
- **EU adatközpont:** production-ban Azure OpenAI (EU region) vagy Google AI Enterprise
- **Képek nem tárolódnak:** a POC-ban a képek csak API hívás idejére léteznek memóriában

---

## ❌ Mi hiányzik production-ready működéshez?

- [ ] **Autentikáció** — ügyintézői bejelentkezés, jogosultságkezelés
- [ ] **Fájltárolás** — S3/Azure Blob Storage a feltöltött dokumentumokhoz
- [ ] **Adatbázis** — PostgreSQL a szerződések és audit log tárolásához
- [ ] **GDPR compliance** — adattörlési/hozzáférési policy, titkosítás
- [ ] **Jogi DOCX sablon** — validált szerződésminta (docxtemplater)
- [ ] **Prompt engineering** — tesztelés különböző dokumentumminőségekkel
- [ ] **Tesztek** — unit, integration, E2E tesztek
- [ ] **Rate limiting** — API visszaélés elleni védelem
- [ ] **Audit log** — ki, mikor, milyen adatot kinyert / szerződést generált
- [ ] **CI/CD** — automatikus deploy pipeline

---

## 📁 Projektstruktúra

```
AiContractCreator/
├── app/
│   ├── api/
│   │   ├── upload/route.js      # Fájl feltöltés endpoint
│   │   ├── extract/route.js     # Gemini Vision kinyerés endpoint
│   │   └── generate/route.js   # DOCX generálás + letöltés endpoint
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx                 # 3-lépéses stepper, auto-letöltés, toast hibakezelés
├── components/
│   ├── UploadStep.jsx           # Drag & drop, 5MB limit, 1 kép/request
│   └── ReviewForm.jsx           # Szerkeszthető form + kötelező checkbox
├── services/
│   ├── aiExtraction.js          # Gemini 2.0 Flash Vision + MOCK mód
│   └── docGenerator.js          # DOCX builder (docx npm)
├── templates/                   # DOCX sablonok helye (production-ban)
├── .env.example
├── jsconfig.json                # @/* path alias
├── next.config.mjs              # reactStrictMode: false (dupla API call védelem)
└── package.json
```

---

## 🛠️ Technológiai stack

| Réteg | Technológia |
|---|---|
| Frontend | Next.js 14 (App Router) + React 18 |
| Styling | Tailwind CSS |
| AI | Google Gemini 2.0 Flash Vision (`@google/generative-ai`) |
| DOCX | `docx@^8.5.0` |
| Backend | Next.js API Route Handlers |

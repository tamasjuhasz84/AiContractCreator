"use client";

import { useState, useRef, useEffect } from "react";
import UploadStep from "@/components/UploadStep";
import ReviewForm from "@/components/ReviewForm";

const STEPS = [
  "Dokumentum feltöltés",
  "Adatok ellenőrzése",
  "Szerződés letöltése",
];

export default function Home() {
  const [step, setStep] = useState(0);
  const [extractedData, setExtractedData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [generatedDocUrl, setGeneratedDocUrl] = useState(null);

  // Request lock — megakadályozza a dupla API hívást (pl. React Strict Mode)
  const extractionInProgress = useRef(false);

  // Automatikus letöltés amint a DOCX URL elkészül
  useEffect(() => {
    if (!generatedDocUrl) return;
    const a = document.createElement("a");
    a.href = generatedDocUrl;
    a.download = "munkaszerzodes.docx";
    a.click();
  }, [generatedDocUrl]);

  async function handleUpload(files) {
    // Ha már fut extraction, ne indítson újat
    if (extractionInProgress.current) {
      console.warn("[handleUpload] Extraction már folyamatban — kihagyva");
      return;
    }
    extractionInProgress.current = true;
    setIsLoading(true);
    setError(null);
    setLoadingMsg("Dokumentumok feltöltése és AI feldolgozás folyamatban...");

    console.log(`[handleUpload] Extraction indul — ${files.length} fájl`);

    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));

      console.log("[handleUpload] POST /api/extract →");
      const res = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("[handleUpload] Válasz státusz:", res.status, data);

      if (!res.ok) throw new Error(data.error || "Ismeretlen hiba");

      setExtractedData(data);
      setSuccessMsg("✅ Adatok sikeresen kinyerve a dokumentumokból!");
      setStep(1);
    } catch (err) {
      console.error("[handleUpload] Hiba:", err.message);
      setError("❌ Kinyerési hiba: " + err.message);
    } finally {
      setIsLoading(false);
      setLoadingMsg("");
      extractionInProgress.current = false;
    }
  }

  // Szerződés generálása az ellenőrzött adatokból
  async function handleGenerate(formData) {
    setIsLoading(true);
    setError(null);
    setLoadingMsg("Munkaszerződés generálása...");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ismeretlen hiba");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setGeneratedDocUrl(url);
      setSuccessMsg(null);
      setStep(2);
    } catch (err) {
      setError("❌ Generálási hiba: " + err.message);
    } finally {
      setIsLoading(false);
      setLoadingMsg("");
    }
  }

  return (
    <main className="max-w-3xl mx-auto py-10 px-4">
      {/* Fejléc */}
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          AI Contract Creator
        </h1>
        <p className="text-gray-500 mt-1 text-sm">
          Magyar dokumentumokból munkaszerződés generálás Gemini Vision segítségével
        </p>
      </div>

      {/* POC banner */}
      <div className="mb-8 p-3 bg-amber-50 border border-amber-200 rounded-lg text-center text-xs text-amber-800">
        ⚠️ <strong>Ez egy AI-native technikai demonstráció</strong> — nem production-ready HR rendszer.
        A generált dokumentumok jogilag nem érvényesek.
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-center mb-10 gap-2">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold
                ${i < step ? "bg-green-500 text-white" : i === step ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}`}
            >
              {i < step ? "✓" : i + 1}
            </div>
            <span
              className={`text-sm hidden sm:block ${i === step ? "text-blue-600 font-semibold" : "text-gray-400"}`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className="w-8 h-px bg-gray-300 mx-1" />
            )}
          </div>
        ))}
      </div>

      {/* Toast: siker */}
      {successMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 flex items-center gap-2">
          {successMsg}
          <button
            onClick={() => setSuccessMsg(null)}
            className="ml-auto text-green-400 hover:text-green-600"
          >
            ✕
          </button>
        </div>
      )}

      {/* Toast: hiba */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center gap-2">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-400 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tartalom kártya */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-600 text-sm font-medium">{loadingMsg}</p>
            <p className="text-gray-400 text-xs">
              Ez akár 10-20 másodpercet is igénybe vehet...
            </p>
          </div>
        )}

        {!isLoading && step === 0 && <UploadStep onUpload={handleUpload} disabled={isLoading} />}
        {!isLoading && step === 1 && (
          <ReviewForm data={extractedData} onGenerate={handleGenerate} />
        )}

        {!isLoading && step === 2 && (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Szerződés sikeresen generálva!
            </h2>
            <p className="text-gray-500 text-sm mb-2">
              A letöltés automatikusan elindult.
            </p>
            <p className="text-gray-400 text-xs mb-6">
              Ha nem indult el automatikusan, kattints az alábbi gombra:
            </p>
            <a
              href={generatedDocUrl}
              download="munkaszerzodes.docx"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              📥 Kézi letöltés (.docx)
            </a>
            <button
              onClick={() => {
                setStep(0);
                setExtractedData(null);
                setGeneratedDocUrl(null);
                setError(null);
              }}
              className="block mx-auto mt-4 text-sm text-gray-400 hover:text-gray-600 underline"
            >
              Új szerződés készítése
            </button>
          </div>
        )}
      </div>

      {/* POC figyelmeztetés */}
      <p className="text-center text-xs text-gray-400 mt-6">
        POC demonstráció — <a href="https://github.com" className="underline hover:text-gray-600">AI-native technikai demo</a>, nem production-ready rendszer
      </p>
    </main>
  );
}

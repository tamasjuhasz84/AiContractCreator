"use client";

import { useState, useCallback } from "react";

const DOC_TYPES = [
  { icon: "🪪", label: "Személyi igazolvány" },
  { icon: "🏠", label: "Lakcímkártya" },
  { icon: "📋", label: "Adókártya" },
];

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export default function UploadStep({ onUpload, disabled }) {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [sizeError, setSizeError] = useState(null);

  // Fájlok szűrése: csak kép + max 5MB
  function filterFiles(incoming) {
    const valid = [];
    const oversized = [];
    incoming.forEach((f) => {
      if (!f.type.startsWith("image/")) return;
      if (f.size > MAX_FILE_SIZE_BYTES) {
        oversized.push(f.name);
      } else {
        valid.push(f);
      }
    });
    if (oversized.length > 0) {
      setSizeError(
        `Túl nagy fájl (max ${MAX_FILE_SIZE_MB}MB): ${oversized.join(", ")}`,
      );
    } else {
      setSizeError(null);
    }
    return valid;
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const valid = filterFiles(Array.from(e.dataTransfer.files));
    setFiles((prev) => [...prev, ...valid]);
  }, []);

  const handleFileChange = (e) => {
    const valid = filterFiles(Array.from(e.target.files));
    setFiles((prev) => [...prev, ...valid]);
    e.target.value = ""; // reset input
  };

  const removeFile = (idx) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = () => {
    if (files.length === 0 || disabled) return;
    // Első kép küldése — Gemini quota védelem
    const toSend = files.slice(0, 1);
    console.log(`[UploadStep] Submit — ${toSend.length} fájl küldése`);
    onUpload(toSend);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-1">
        Dokumentumok feltöltése
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Töltsd fel az alábbi dokumentumok képeit (JPG vagy PNG formátumban):
      </p>

      {/* Dokumentumtípus ikonok */}
      <div className="flex gap-3 mb-6">
        {DOC_TYPES.map(({ icon, label }) => (
          <div
            key={label}
            className="flex-1 text-center p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-600"
          >
            <div className="text-2xl mb-1">{icon}</div>
            {label}
          </div>
        ))}
      </div>

      {/* Drag & drop zóna */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition
          ${
            dragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
          }`}
        onClick={() => document.getElementById("file-input").click()}
      >
        <div className="text-4xl mb-3">📂</div>
        <p className="text-gray-600 font-medium">
          Húzd ide a dokumentumokat, vagy kattints a tallózáshoz
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG, WebP — maximum 5 MB / fájl
        </p>
        <input
          id="file-input"
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Feltöltött fájlok listája */}
      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li
              key={i}
              className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2 text-sm"
            >
              <span className="text-gray-700 truncate">🖼️ {f.name}</span>
              <span className="text-gray-400 text-xs ml-2 shrink-0">
                {(f.size / 1024).toFixed(0)} KB
              </span>
              <button
                onClick={() => removeFile(i)}
                className="ml-3 text-gray-400 hover:text-red-500 text-lg leading-none shrink-0"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Fájlméret hiba */}
      {sizeError && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          ⚠️ {sizeError}
        </div>
      )}

      {/* POC megjegyzés */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800">
        💡 <strong>POC mód:</strong> Egyszerre <strong>1 kép</strong> kerül feldolgozásra (Gemini quota védelem).
        Max <strong>5MB</strong>. Valódi Gemini Vision módhoz: <code className="bg-yellow-100 px-1 rounded">USE_MOCK_AI=false</code>.
      </div>

      <button
        onClick={handleSubmit}
        disabled={files.length === 0 || disabled}
        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed
          text-white font-semibold py-3 rounded-lg transition"
      >
        Adatok kinyerése →
      </button>
    </div>
  );
}

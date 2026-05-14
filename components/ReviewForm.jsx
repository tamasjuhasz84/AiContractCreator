'use client';

import { useState } from 'react';

// Kinyert mezők definíciója — ikon, label, típus
const FIELDS = [
  { key: 'fullName', label: 'Teljes név', icon: '👤', placeholder: 'Kovács Péter' },
  { key: 'birthPlace', label: 'Születési hely', icon: '📍', placeholder: 'Budapest' },
  { key: 'birthDate', label: 'Születési dátum', icon: '🎂', type: 'date' },
  { key: 'motherName', label: 'Anyja neve', icon: '👩', placeholder: 'Nagy Anna' },
  { key: 'taxId', label: 'Adóazonosító jel', icon: '🔢', placeholder: '8123456789' },
  { key: 'address', label: 'Lakcím', icon: '🏠', placeholder: '1111 Budapest, Minta utca 1.' },
];

export default function ReviewForm({ data, onGenerate }) {
  const [formData, setFormData] = useState(data || {});
  // Az ügyintézői ellenőrzés checkbox nélkül nem lehet generálni
  const [verified, setVerified] = useState(false);

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!verified) return;
    onGenerate(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-xl font-semibold text-gray-800 mb-1">Kinyert adatok ellenőrzése</h2>
      <p className="text-sm text-gray-500 mb-6">
        Ellenőrizd és szükség esetén javítsd az AI által kinyert adatokat.
      </p>

      {/* Kinyert adatok szerkeszthető mezőkben */}
      <div className="space-y-4">
        {FIELDS.map(({ key, label, icon, type, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {icon} {label}
            </label>
            <input
              type={type || 'text'}
              value={formData[key] || ''}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={placeholder}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        ))}
      </div>

      {/* Ügyintézői ellenőrzés checkbox — kötelező a generáláshoz */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => setVerified(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-blue-600 rounded border-blue-300 cursor-pointer"
          />
          <div>
            <span className="text-sm font-semibold text-blue-800">
              Ellenőrizve ügyintéző által
            </span>
            <p className="text-xs text-blue-600 mt-0.5">
              Igazolom, hogy az adatokat az eredeti dokumentumokkal összevetettem és azok
              helyesek.
            </p>
          </div>
        </label>
      </div>

      {/* Generálás gomb — csak checkbox után aktív */}
      <button
        type="submit"
        disabled={!verified}
        className="mt-6 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300
          disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition
          flex items-center justify-center gap-2"
      >
        📝 Szerződés generálása
        {!verified && (
          <span className="text-xs opacity-70">(Jelöld be az ellenőrzés checkboxot)</span>
        )}
      </button>
    </form>
  );
}

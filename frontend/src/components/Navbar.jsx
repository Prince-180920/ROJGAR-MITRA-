import React from 'react';
import { PhoneCall } from 'lucide-react';

export default function Navbar({ lang, setLang, sosActive, setSosActive, t }) {
  return (
    <>
      <header className="bg-[#7B1E1E] text-white px-4 py-3.5 shadow-md sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#5E1414] border border-amber-300/50 flex items-center justify-center">
              <span className="text-amber-400 text-sm">🪷</span>
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-none">Rojgar Mitra</h1>
              <p className="text-[11px] text-orange-200 mt-0.5">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-[#5E1414] text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-amber-300/40 outline-none"
            >
              <option value="bn">বাংলা</option>
              <option value="hi">हिन्दी</option>
              <option value="en">English</option>
            </select>

            <button
              onClick={() => setSosActive(!sosActive)}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow animate-pulse"
            >
              <PhoneCall size={14} /> {t.sos}
            </button>
          </div>
        </div>
      </header>

      {sosActive && (
        <div className="bg-red-700 text-white px-4 py-2.5 text-center text-xs font-semibold">
          {t.sosAlert}{' '}
          <button onClick={() => setSosActive(false)} className="underline ml-2">
            {t.cancelSos}
          </button>
        </div>
      )}
    </>
  );
}
import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, Sparkles } from 'lucide-react';

const LANGUAGES = [
  {
    id: 'en',
    native: 'English',
    sub: 'Pan-India Default',
    badge: 'EN',
    accent: 'from-amber-500 to-orange-600'
  },
  {
    id: 'bn',
    native: 'বাংলা',
    sub: 'Bengali • পশ্চিমবঙ্গ',
    badge: 'বাং',
    accent: 'from-rose-600 to-[#7C1D1D]'
  },
  {
    id: 'hi',
    native: 'हिन्दी',
    sub: 'Hindi • भारत',
    badge: 'हि',
    accent: 'from-orange-600 to-amber-700'
  }
];

export default function LanguagePicker({ lang = 'en', onChange, variant = 'navbar' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const activeLang = LANGUAGES.find((l) => l.id === lang) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (newLang) => {
    setOpen(false);
    if (onChange) onChange(newLang);
  };

  const isDarkTrigger = variant === 'navbar';

  return (
    <div ref={containerRef} className="relative inline-block text-left z-50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`group flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer active:scale-95 ${
          isDarkTrigger
            ? 'bg-white/12 hover:bg-white/20 text-white border-amber-300/40 shadow-sm backdrop-blur-md'
            : 'bg-white hover:bg-amber-50 text-[#7C1D1D] border-amber-300 shadow-xs'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-gradient-to-br ${activeLang.accent} text-white text-[10px] font-black flex items-center justify-center shadow-2xs`}
        >
          {activeLang.badge}
        </span>

        <span>{activeLang.native}</span>

        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          } ${isDarkTrigger ? 'text-amber-200' : 'text-[#7C1D1D]'}`}
        />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2.5 w-60 origin-top-right rounded-2xl bg-[#FFFDF9]/98 backdrop-blur-xl border border-amber-200/90 shadow-[0_18px_40px_-10px_rgba(124,29,29,0.28)] p-2 space-y-1"
          role="menu"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-amber-100">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#7C1D1D]">
              <Globe size={12} />
              <span>Choose Language</span>
            </span>
            <Sparkles size={12} className="text-amber-500" />
          </div>

          <div className="space-y-1 pt-0.5">
            {LANGUAGES.map((item) => {
              const isSelected = item.id === lang;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#7C1D1D] to-[#991B1B] text-white shadow-sm'
                      : 'hover:bg-amber-100/75 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-amber-200 border border-white/25'
                          : `bg-gradient-to-br ${item.accent} text-white shadow-2xs`
                      }`}
                    >
                      {item.badge}
                    </span>

                    <div>
                      <div className="text-sm font-extrabold leading-tight">
                        {item.native}
                      </div>
                      <div
                        className={`text-[10px] font-semibold mt-0.5 ${
                          isSelected ? 'text-amber-200/90' : 'text-slate-500'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-amber-300 text-[#7C1D1D] flex items-center justify-center shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
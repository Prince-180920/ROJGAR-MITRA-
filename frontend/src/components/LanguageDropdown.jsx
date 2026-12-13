import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', badge: 'EN' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', badge: 'বাং' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी', badge: 'हिं' },
];

export default function LanguageDropdown({ language = 'en', onLanguageChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code) => {
    if (onLanguageChange) {
      onLanguageChange(code);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left z-50" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-indigo-950/90 hover:bg-indigo-900 text-white border border-indigo-400/30 shadow-md transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Globe className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="text-sm font-semibold tracking-wide">
          {currentLang.native}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-indigo-200 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-44 origin-top-right rounded-2xl bg-slate-900/95 backdrop-blur-md border border-indigo-400/25 shadow-2xl p-1.5"
          role="listbox"
        >
          {LANGUAGES.map((item) => {
            const isSelected = item.code === currentLang.code;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(item.code)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-800 text-indigo-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                  <span>{item.native}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
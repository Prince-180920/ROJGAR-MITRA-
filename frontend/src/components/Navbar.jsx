import React, { useState } from 'react';
import { PhoneCall, ShieldAlert, Briefcase, Building2 } from 'lucide-react';
import LanguageDropdown from './LanguageDropdown';

const NAV_COPY = {
  bn: {
    tagline: 'সবার জন্য রোজগার',
    sosBtn: 'জরুরি SOS',
    sosBanner:
      '🚨 জরুরি SOS অ্যালার্ট পাঠানো হয়েছে! নিকটস্থ পুলিশ (112) ও রোজগার মিত্র হেল্পলাইন সংযুক্ত।'
  },
  hi: {
    tagline: 'सबको रोज़गार',
    sosBtn: 'आपातकालीन SOS',
    sosBanner:
      '🚨 आपातकालीन SOS अलर्ट भेजा गया! नज़दीकी पुलिस (112) और रोज़गार मित्र हेल्पलाइन जुड़े हैं।'
  },
  en: {
    tagline: 'Sabko Rojgar • Livelihood for All',
    sosBtn: 'Emergency SOS',
    sosBanner:
      '🚨 Emergency SOS Alert Sent! Nearby Police (112) & Rojgar Mitra Helpline connected.'
  }
};

export default function Navbar({ user, lang = 'en', setLang, sosActive, setSosActive, t }) {
  const n = NAV_COPY[lang] || NAV_COPY.en;
  const [logoError, setLogoError] = useState(false);

  const isEmployer = user?.role === 'employer';

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-md shadow-md transition-colors duration-300 ${
        isEmployer
          ? 'bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#1E1B4B] text-white'
          : 'bg-gradient-to-r from-[#5C1212] via-[#7C1D1D] to-[#681616] text-white'
      }`}
    >
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {!logoError ? (
            <img
              src="/logo.png"
              alt="Rojgar Mitra Logo"
              onError={() => setLogoError(true)}
              className="w-10 h-10 rounded-2xl object-contain bg-white p-1 shadow-md border border-white/30 transition-transform hover:scale-105"
            />
          ) : (
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md border border-white/25 transition-transform hover:scale-105 ${
                isEmployer
                  ? 'bg-amber-400 text-indigo-950'
                  : 'bg-gradient-to-tr from-pink-500 to-amber-400 text-white'
              }`}
            >
              {isEmployer ? <Building2 size={20} /> : <Briefcase size={20} />}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base sm:text-lg leading-tight tracking-tight">
                Rojgar Mitra
              </h1>
              {isEmployer && (
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-indigo-950 px-2 py-0.5 rounded-full">
                  Employer
                </span>
              )}
            </div>
            <p className="text-[11px] text-amber-200/90 leading-tight">
              {t?.tagline || n.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageDropdown
            language={lang}
            onLanguageChange={setLang}
          />

          <button
            type="button"
            onClick={() => setSosActive(!sosActive)}
            className={`relative px-3.5 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 border transition transform active:scale-95 cursor-pointer ${
              sosActive
                ? 'bg-red-600 text-white border-white animate-pulse shadow-lg shadow-red-500/50'
                : 'bg-red-500/25 hover:bg-red-600 text-white border-red-300/40'
            }`}
          >
            {sosActive ? <ShieldAlert size={14} /> : <PhoneCall size={14} />}
            <span>{sosActive ? 'SOS ACTIVE!' : t?.sosBtn || n.sosBtn}</span>
          </button>
        </div>
      </div>

      {sosActive && (
        <div className="bg-red-600 text-white text-xs font-bold py-2 px-4 text-center flex items-center justify-center gap-2">
          <ShieldAlert size={15} />
          <span>{n.sosBanner}</span>
        </div>
      )}
    </header>
  );
}
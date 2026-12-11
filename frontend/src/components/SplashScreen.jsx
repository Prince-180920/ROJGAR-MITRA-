import React from 'react';
import { Mic, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

const splashText = {
  bn: {
    tagline: 'সবার জন্য রোজগার — পড়তে না পারলেও ভয়েসে কাজ খুঁজুন',
    chooseLang: 'আপনার ভাষা বেছে নিন:',
    loginBtn: 'ফোন নম্বর / ভয়েসে লগইন করুন',
    guestBtn: 'লগইন ছাড়াই সরাসরি কাজ দেখুন (Guest Mode)',
    badge: 'ভয়েস-ফার্স্ট • কোনো দালাল নেই • ১০০% ফ্রি',
  },
  hi: {
    tagline: 'सबको रोज़गार — पढ़ना नहीं आता तो भी बोलकर काम खोजें',
    chooseLang: 'अपनी भाषा चुनें:',
    loginBtn: 'फ़ोन नंबर / आवाज़ से लॉगिन करें',
    guestBtn: 'बिना लॉगिन सीधे काम देखें (Guest Mode)',
    badge: 'वॉइस-फर्स्ट • कोई बिचौलिया नहीं • 100% मुफ़्त',
  },
  en: {
    tagline: 'Employment for Everyone — Find verified work simply by speaking',
    chooseLang: 'Choose your language:',
    loginBtn: 'Login with Phone / Voice',
    guestBtn: 'Continue Without Login (Guest Mode)',
    badge: 'Voice-First • Zero Middlemen • 100% Free',
  },
};

export default function SplashScreen({ lang, setLang, onStart, onGuestStart }) {
  const s = splashText[lang] || splashText.bn;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7B1E1E] via-[#5E1414] to-[#2B0909] text-white flex flex-col justify-between px-5 py-8">
      <div className="max-w-md w-full mx-auto text-center mt-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/15 border border-white/20 px-3 py-1 rounded-full mb-4">
          <Sparkles size={13} className="text-amber-300" /> {s.badge}
        </span>

        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 mx-auto flex items-center justify-center shadow-xl mb-4">
          <Mic size={38} className="text-white" />
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight">Rojgar Mitra</h1>
        <p className="text-sm text-orange-100 mt-2 leading-relaxed">{s.tagline}</p>
      </div>

      <div className="max-w-md w-full mx-auto bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-4">
        <div>
          <p className="text-xs font-extrabold text-slate-600 mb-2 text-center">{s.chooseLang}</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { code: 'bn', label: 'বাংলা' },
              { code: 'hi', label: 'हिन्दी' },
              { code: 'en', label: 'English' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                  lang === item.code
                    ? 'bg-[#7B1E1E] text-white border-[#7B1E1E] shadow-sm'
                    : 'bg-orange-50/70 text-slate-700 border-orange-200 hover:bg-orange-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-gradient-to-r from-[#7B1E1E] to-orange-600 hover:opacity-95 text-white font-bold py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-md transition"
        >
          <ShieldCheck size={18} /> {s.loginBtn} <ArrowRight size={16} />
        </button>

        <button
          onClick={onGuestStart}
          className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition"
        >
          {s.guestBtn}
        </button>
      </div>
    </div>
  );
}
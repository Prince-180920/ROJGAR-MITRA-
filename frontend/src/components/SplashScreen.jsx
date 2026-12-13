import React from 'react';
import { Sparkles, Mic, ShieldCheck, ArrowRight, UserCheck, Wrench } from 'lucide-react';

const SPLASH_COPY = {
  bn: {
    badge: 'ভারতের প্রথম ভয়েস-ফার্স্ট কর্মসংস্থান মঞ্চ',
    title: 'রোজগার মিত্র',
    tagline: 'সবার জন্য রোজগার — শুধু মুখে বলেই কাজ খুঁজুন',
    sub: 'পড়তে বা টাইপ করতে না জানলেও চিন্তা নেই। বাংলা, হিন্দি বা ইংরেজিতে কথা বলে বাড়ির কাছে যাচাইকৃত কাজ ও যন্ত্রপাতি খুঁজে নিন।',
    startBtn: 'শুরু করুন (ফোন নম্বর দিয়ে লগইন)',
    guestBtn: 'গেস্ট হিসেবে সরাসরি দেখুন →',
    f1: 'ভয়েস AI সার্চ',
    f2: '১০০% যাচাইকৃত কাজ',
    f3: 'টুল শেয়ারিং ও SOS'
  },
  hi: {
    badge: 'भारत का पहला वॉइस-फर्स्ट रोज़गार मंच',
    title: 'रोज़गार मित्र',
    tagline: 'सबको रोज़गार — बस बोलकर काम खोजें',
    sub: 'पढ़ना या टाइप करना ज़रूरी नहीं। हिंदी, बंगाली या अंग्रेज़ी में बोलकर अपने पास सत्यापित काम और औज़ार पाएं।',
    startBtn: 'शुरू करें (फ़ोन नंबर से लॉगिन)',
    guestBtn: 'गेस्ट के रूप में देखें →',
    f1: 'वॉइस AI सर्च',
    f2: 'सत्यापित काम',
    f3: 'टूल शेयरिंग और SOS'
  },
  en: {
    badge: "India's First Voice-First Livelihood Platform",
    title: 'Rojgar Mitra',
    tagline: 'Sabko Rojgar — Find Work Just by Speaking',
    sub: 'No typing or reading barrier. Speak in Bengali, Hindi, or English to discover verified nearby jobs, tools, and worker protection.',
    startBtn: 'Get Started (Phone OTP Login)',
    guestBtn: 'Explore Instantly as Guest →',
    f1: 'Voice AI Search',
    f2: 'Verified Local Jobs',
    f3: 'Tool Share & SOS'
  }
};

export default function SplashScreen({ lang = 'bn', setLang, onStart, onGuestStart }) {
  const c = SPLASH_COPY[lang] || SPLASH_COPY.bn;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#4A0E0E] via-[#7C1D1D] to-[#B45309] text-white flex flex-col justify-between p-5 sm:p-8">
      {/* অ্যানিমেটেড ব্যাকগ্রাউন্ড গ্লো বল */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-amber-400/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute bottom-10 -right-20 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl animate-float-slow" />

      {/* উপরের ভাষা সিলেক্টর */}
      <header className="relative z-10 max-w-4xl w-full mx-auto flex items-center justify-between animate-fade-up">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 text-[#4A0E0E] font-extrabold flex items-center justify-center text-lg shadow-lg">
            RM
          </div>
          <span className="font-bold tracking-wide text-sm sm:text-base text-amber-100">
            ROJGAR MITRA
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 p-1 rounded-full">
          {[
            { code: 'bn', label: 'বাংলা' },
            { code: 'hi', label: 'हिंदी' },
            { code: 'en', label: 'English' }
          ].map((item) => (
            <button
              key={item.code}
              onClick={() => setLang(item.code)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                lang === item.code
                  ? 'bg-amber-400 text-[#4A0E0E] shadow'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* মাঝখানের মেইন হিরো কার্ড */}
      <main className="relative z-10 max-w-2xl w-full mx-auto text-center my-auto py-8 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-amber-300/30 text-amber-200 text-xs font-semibold mb-6">
          <Sparkles size={14} className="text-amber-300" /> {c.badge}
        </div>

        {/* ফ্লোটিং লোগো ব্যাজ */}
        <div className="mx-auto mb-6 relative w-24 h-24 flex items-center justify-center animate-float-slow">
          <span className="absolute inset-0 rounded-3xl bg-amber-400/30 animate-pulse-ring" />
          <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-200 text-[#5C1212] flex items-center justify-center shadow-2xl border-2 border-white/60">
            <Mic size={38} strokeWidth={2.4} />
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
          {c.title}
        </h1>
        <p className="text-lg sm:text-xl font-bold text-amber-300 mt-2">{c.tagline}</p>
        <p className="text-sm sm:text-base text-amber-100/90 max-w-xl mx-auto mt-3 leading-relaxed">
          {c.sub}
        </p>

        {/* ৩টি ফিচার পিল */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-lg mx-auto mt-7">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-center">
            <Mic size={18} className="mx-auto text-amber-300 mb-1" />
            <p className="text-[11px] sm:text-xs font-semibold">{c.f1}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-center">
            <UserCheck size={18} className="mx-auto text-emerald-300 mb-1" />
            <p className="text-[11px] sm:text-xs font-semibold">{c.f2}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-center">
            <Wrench size={18} className="mx-auto text-sky-300 mb-1" />
            <p className="text-[11px] sm:text-xs font-semibold">{c.f3}</p>
          </div>
        </div>

        {/* অ্যাকশন বাটনসমূহ */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#4A0E0E] font-extrabold text-sm sm:text-base shadow-xl flex items-center justify-center gap-2 transition transform hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
          >
            {c.startBtn} <ArrowRight size={18} />
          </button>

          <button
            onClick={onGuestStart}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-sm transition cursor-pointer"
          >
            {c.guestBtn}
          </button>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-amber-200/75 flex items-center justify-center gap-1.5">
        <ShieldCheck size={14} className="text-emerald-300" />
        <span>Verified Livelihood & Worker Safety Network • India</span>
      </footer>
    </div>
  );
}
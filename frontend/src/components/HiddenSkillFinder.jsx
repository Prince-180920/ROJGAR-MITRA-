
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Volume2, Mic, Check, X, RotateCcw, Briefcase, Loader2 } from 'lucide-react';
import { recordAudioClip, transcribeVoiceViaBackend } from '../api/api';

const QUESTIONS = [
  {
    id: 'drive',
    bn: 'আপনি কি বাইক বা সাইকেল চালাতে পারেন?',
    bnHindiPhonetic: 'आपनि कि बाइक बा साइकिल चालाते पारेन?',
    hi: 'क्या आप बाइक या साइकिल चला सकते हैं?',
    en: 'Can you ride a bicycle or motorbike?',
    category: 'delivery',
  },
  {
    id: 'build',
    bn: 'আপনি কি নির্মাণ কাজ বা ভারী মালপত্র তোলার কাজ করতে পারবেন?',
    bnHindiPhonetic: 'आपनि कि निर्माण काज बा भारी मालपत्र तोलार काज करते पारबेन?',
    hi: 'क्या आप निर्माण कार्य या भारी सामान उठाने का काम कर सकते हैं?',
    en: 'Can you do construction helper or heavy loading work?',
    category: 'construction',
  },
  {
    id: 'tech',
    bn: 'আপনার কি ইলেকট্রিক, প্লাম্বিং বা টুলস চালানোর অভিজ্ঞতা আছে?',
    bnHindiPhonetic: 'आपनार कि इलेक्ट्रिक, प्लम्बिंग बा टूल्स चालानोर अभिज्ञता आछे?',
    hi: 'क्या आपको इलेक्ट्रिक, प्लंबिंग या टूल्स चलाने का अनुभव है?',
    en: 'Do you have experience with electrical, plumbing, or tools?',
    category: 'electrician',
  },
];

const UI = {
  bn: {
    badge: 'AI ভয়েস দক্ষতা খোঁজা',
    title: 'পড়তে না পারলেও চিন্তা নেই — মুখে উত্তর দিন',
    sub: 'নিচের বাটনে চাপ দিলে অ্যাপ নিজেই প্রশ্ন বলবে, তারপর আপনি শুধু "হ্যাঁ" বা "না" বলুন:',
    startBtn: 'ভয়েস প্রশ্ন শুরু করুন',
    speaking: 'অ্যাপ প্রশ্ন বলছে... শুনুন',
    listening: 'মাইক চালু আছে — এখন "হ্যাঁ" বা "না" বলুন',
    processing: 'AI আপনার উত্তর বুঝছে...',
    yes: 'হ্যাঁ',
    no: 'না',
    reset: 'আবার শুরু করুন',
    resultTitle: 'আপনার জন্য সেরা কাজের সুপারিশ:',
    noMatch: 'আপনি সবকটিতে "না" বলেছেন — তবুও নিচের সাধারণ কাজগুলোতে আবেদন করতে পারেন:',
    applyNow: 'কাজটি দেখুন',
  },
  hi: {
    badge: 'AI वॉयस कौशल खोज',
    title: 'पढ़ना नहीं आता तो चिंता न करें — बोलकर जवाब दें',
    sub: 'नीचे बटन दबाएं, ऐप खुद सवाल पूछेगा, फिर आप बस "हाँ" या "नहीं" बोलें:',
    startBtn: 'वॉयस सवाल शुरू करें',
    speaking: 'ऐप सवाल बोल रहा है... सुनें',
    listening: 'माइक चालू है — अब "हाँ" या "नहीं" बोलें',
    processing: 'AI आपका जवाब समझ रहा है...',
    yes: 'हाँ',
    no: 'नहीं',
    reset: 'फिर से शुरू करें',
    resultTitle: 'आपके लिए सबसे सही काम:',
    noMatch: 'आपने सभी में "नहीं" कहा — फिर भी आप इन कामों में आवेदन कर सकते हैं:',
    applyNow: 'काम देखें',
  },
  en: {
    badge: 'AI Voice Skill Finder',
    title: 'Cannot read? No problem — just answer by voice',
    sub: 'Tap below so the app speaks each question aloud, then just say "Yes" or "No":',
    startBtn: 'Start Voice Questions',
    speaking: 'App is speaking question... Listen',
    listening: 'Mic is ON — say "Yes" or "No" now',
    processing: 'AI is checking your answer...',
    yes: 'Yes',
    no: 'No',
    reset: 'Reset',
    resultTitle: 'Best Matched Jobs For You:',
    noMatch: 'You answered No to all — you can still apply for general helper roles:',
    applyNow: 'View Job',
  },
};

export default function HiddenSkillFinder({ lang = 'bn', jobs = [], onSelectJob }) {
  const t = UI[lang] || UI.bn;
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [phase, setPhase] = useState('idle');
  const cancelledRef = useRef(false);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => stopAllAudio();
  }, []);

  const stopAllAudio = () => {
    cancelledRef.current = true;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakQuestionText = (q, language) => {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const utter = new SpeechSynthesisUtterance();

      if (language === 'bn') {
        const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
        const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));

        if (bnVoice) {
          utter.text = q.bn;
          utter.voice = bnVoice;
          utter.lang = bnVoice.lang;
        } else if (hiVoice) {
          // Devanagari phonetic Bengali read by your working Hindi voice sounds natural & clear
          utter.text = q.bnHindiPhonetic;
          utter.voice = hiVoice;
          utter.lang = hiVoice.lang;
        } else {
          utter.text = q.bn;
          utter.lang = 'bn-IN';
        }
      } else if (language === 'hi') {
        const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
        utter.text = q.hi;
        if (hiVoice) utter.voice = hiVoice;
        utter.lang = 'hi-IN';
      } else {
        const enVoice = voices.find((v) => v.lang.toLowerCase().includes('in')) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        utter.text = q.en;
        if (enVoice) utter.voice = enVoice;
        utter.lang = 'en-IN';
      }

      utter.rate = 0.92;

      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };

      utter.onend = done;
      utter.onerror = done;
      setTimeout(done, 6000);
      window.speechSynthesis.speak(utter);
    });
  };

  const detectYesOrNo = (spoken) => {
    const clean = (spoken || '').toLowerCase().trim();
    if (!clean) return null;
    if (
      clean.includes('হ্যাঁ') ||
      clean.includes('হাঁ') ||
      clean.includes('ha') ||
      clean.includes('haan') ||
      clean.includes('हाँ') ||
      clean.includes('हां') ||
      clean.includes('yes') ||
      clean.includes('ji') ||
      clean.includes('জি')
    ) {
      return 'yes';
    }
    if (
      clean.includes('না') ||
      clean.includes('নাই') ||
      clean.includes('na') ||
      clean.includes('nahi') ||
      clean.includes('नहीं') ||
      clean.includes('no')
    ) {
      return 'no';
    }
    return null;
  };

  const askQuestionAt = async (idx) => {
    if (idx >= QUESTIONS.length) {
      setCurrentIndex(-1);
      setPhase('idle');
      return;
    }

    cancelledRef.current = false;
    setCurrentIndex(idx);
    setPhase('speaking');

    const q = QUESTIONS[idx];
    await speakQuestionText(q, lang);
    if (cancelledRef.current) return;

    setPhase('listening');
    try {
      const { audioBase64, mimeType } = await recordAudioClip(3200);
      if (cancelledRef.current) return;

      setPhase('processing');
      const res = await transcribeVoiceViaBackend(audioBase64, mimeType, 'search', lang);
      if (cancelledRef.current) return;

      const verdict = res.success ? detectYesOrNo(res.text) : null;
      if (verdict) {
        setAnswers((prev) => ({ ...prev, [q.id]: verdict }));
        askQuestionAt(idx + 1);
      } else {
        setPhase('idle');
      }
    } catch {
      setPhase('idle');
    }
  };

  const handleManualAnswer = (idx, qId, value) => {
    stopAllAudio();
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    if (phase !== 'idle' && idx + 1 < QUESTIONS.length) {
      askQuestionAt(idx + 1);
    } else {
      setCurrentIndex(-1);
      setPhase('idle');
    }
  };

  const handleReset = () => {
    stopAllAudio();
    setAnswers({});
    setCurrentIndex(-1);
    setPhase('idle');
  };

  const answeredCount = Object.keys(answers).length;
  const matchedCategories = QUESTIONS.filter((q) => answers[q.id] === 'yes').map((q) => q.category);
  const recommendedJobs =
    matchedCategories.length > 0
      ? jobs.filter((j) => matchedCategories.includes(j.category))
      : jobs.slice(0, 2);

  return (
    <div className="bg-white rounded-3xl border border-orange-200 shadow-sm p-4 sm:p-5 mb-4">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-800 bg-orange-100 px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" /> {t.badge}
        </span>
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-orange-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {t.reset}
          </button>
        )}
      </div>

      <h3 className="text-lg font-bold text-slate-900">{t.title}</h3>
      <p className="text-xs text-slate-500 mt-0.5 mb-3">{t.sub}</p>

      <button
        type="button"
        onClick={() => askQuestionAt(0)}
        disabled={phase !== 'idle'}
        className={`w-full py-3 px-4 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition ${
          phase === 'speaking'
            ? 'bg-amber-600'
            : phase === 'listening'
            ? 'bg-emerald-600 animate-pulse'
            : phase === 'processing'
            ? 'bg-slate-700'
            : 'bg-orange-600 hover:bg-orange-700'
        }`}
      >
        {phase === 'speaking' && (
          <>
            <Volume2 className="w-5 h-5 animate-bounce" /> {t.speaking}
          </>
        )}
        {phase === 'listening' && (
          <>
            <Mic className="w-5 h-5" /> {t.listening}
          </>
        )}
        {phase === 'processing' && (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> {t.processing}
          </>
        )}
        {phase === 'idle' && (
          <>
            <Volume2 className="w-5 h-5" /> {t.startBtn}
          </>
        )}
      </button>

      <div className="space-y-2.5 mt-3.5">
        {QUESTIONS.map((q, idx) => {
          const ans = answers[q.id];
          const isCurrent = currentIndex === idx;
          return (
            <div
              key={q.id}
              className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition ${
                isCurrent ? 'border-orange-500 bg-orange-50/70' : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800">{q[lang] || q.bn}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleManualAnswer(idx, q.id, 'yes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                    ans === 'yes'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500'
                  }`}
                >
                  {ans === 'yes' && <Check className="w-3.5 h-3.5" />} {t.yes}
                </button>
                <button
                  type="button"
                  onClick={() => handleManualAnswer(idx, q.id, 'no')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                    ans === 'no'
                      ? 'bg-red-700 text-white border-red-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-red-500'
                  }`}
                >
                  {ans === 'no' && <X className="w-3.5 h-3.5" />} {t.no}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {answeredCount === QUESTIONS.length && (
        <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <p className="text-xs font-bold text-emerald-900 mb-2">
            {matchedCategories.length > 0 ? t.resultTitle : t.noMatch}
          </p>
          <div className="space-y-2">
            {recommendedJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-2.5 rounded-xl border border-emerald-100 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Briefcase className="w-4 h-4 text-orange-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 truncate">
                    {typeof job.title === 'object' ? job.title[lang] || job.title.bn : job.title}
                  </span>
                </div>
                {onSelectJob && (
                  <button
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className="px-2.5 py-1 rounded-lg bg-orange-600 text-white text-[11px] font-bold shrink-0"
                  >
                    {t.applyNow}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
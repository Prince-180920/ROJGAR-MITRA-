import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, X, AlertCircle, ArrowLeft } from 'lucide-react';

const TEXT = {
  en: {
    badge: 'AI Voice Assistant',
    btnIdle: 'Speak Now',
    btnListening: 'Listening... Tap to Stop',
    searching: 'You said:',
    backBtn: 'Back to All Jobs',
    backToolsBtn: 'Back to All Tools',
    backReelsBtn: 'Back to All Reels',
    tabs: {
      jobs: {
        title: 'Speak to Find Work',
        sub: 'Tap below to speak any job title, skill, or location (e.g., "Electrician", "Helper", "Murshidabad")',
      },
      tools: {
        title: 'Speak to Search Tools',
        sub: 'Tap below to speak any tool name (e.g., "Drill machine", "Ladder", "Grinder")',
      },
      reels: {
        title: 'Speak to Search Reels',
        sub: 'Tap below to speak any skill or worker name (e.g., "Electrician", "Plumbing", "Cooking")',
      },
    },
  },
  bn: {
    badge: 'AI ভয়েস অ্যাসিস্ট্যান্ট',
    btnIdle: 'এখনই বলুন',
    btnListening: 'শুনছি... বন্ধ করতে চাপুন',
    searching: 'আপনি বলেছেন:',
    backBtn: 'সব কাজে ফিরে যান',
    backToolsBtn: 'সব যন্ত্রপাতিতে ফিরে যান',
    backReelsBtn: 'সব স্কিল রিলসে ফিরে যান',
    tabs: {
      jobs: {
        title: 'কথা বলে কাজ খুঁজুন',
        sub: 'নিচের বাটনে টিপে যেকোনো কাজ বা এলাকার নাম বলুন (যেমন: "ইলেকট্রিক কাজ", "হেল্পার", "মুর্শিদাবাদ")',
      },
      tools: {
        title: 'কথা বলে যন্ত্রপাতি খুঁজুন',
        sub: 'নিচের বাটনে টিপে যন্ত্রপাতির নাম বলুন (যেমন: "ড্রিল মেশিন", "মই", "গ্রাইন্ডার")',
      },
      reels: {
        title: 'কথা বলে স্কিল রিলস খুঁজুন',
        sub: 'নিচের বাটনে টিপে কাজের দক্ষতা বা নাম বলুন (যেমন: "ইলেকট্রিক", "প্লাম্বিং", "রান্না")',
      },
    },
  },
  hi: {
    badge: 'AI वॉयस असिस्टेंट',
    btnIdle: 'अभी बोलें',
    btnListening: 'सुन रहे हैं... बंद करने के लिए दबाएं',
    searching: 'आपने कहा:',
    backBtn: 'सभी काम पर वापस जाएं',
    backToolsBtn: 'सभी औज़ार पर वापस जाएं',
    backReelsBtn: 'सभी स्किल रील्स पर वापस जाएं',
    tabs: {
      jobs: {
        title: 'बोलकर काम खोजें',
        sub: 'नीचे बटन दबाकर किसी भी काम या इलाके का नाम बोलें (जैसे: "इलेक्ट्रिक काम", "हेल्पर", "कोलकाता")',
      },
      tools: {
        title: 'बोलकर औज़ार खोजें',
        sub: 'नीचे बटन दबाकर औज़ार का नाम बोलें (जैसे: "ड्रिल मशीन", "सीढ़ी", "ग्राइंडर")',
      },
      reels: {
        title: 'बोलकर स्किल रील्स खोजें',
        sub: 'नीचे बटन दबाकर कौशल का नाम बोलें (जैसे: "इलेक्ट्रिक", "प्लंबिंग", "खाना बनाना")',
      },
    },
  },
};

function cleanSpokenQuery(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/^(need|search|find|show|want|give me|looking for)\s+(a\s+)?(job|work|tool|reels?|video)?\s*/i, '')
    .replace(/(কাজ চাই|কাজ দিন|কাজ দরকার|কাজ|জব|job|work|chai|chahiye|काम चाहिए|काम|नौकरी)/gi, '')
    .replace(/[।.,?!]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectSmartIntent(spokenRaw, lang, activeTab = 'jobs', jobs = []) {
  const q = (spokenRaw || '').toLowerCase().trim();
  const cleanedPhrase = cleanSpokenQuery(spokenRaw);
  const words = cleanedPhrase.split(' ').filter((w) => w.length >= 2);

  if (activeTab === 'tools') {
    const toolMap = [
      { key: 'drill', words: ['drill', 'ড্রিল', 'ड्रिल', 'hammer', 'হাতুড়ি'] },
      { key: 'ladder', words: ['ladder', 'মই', 'सीढ़ी', 'aluminum'] },
      { key: 'grinder', words: ['grinder', 'cutter', 'গ্রাইন্ডার', 'কাটার', 'ग्राइंडर'] },
    ];
    const matchedTool = toolMap.find((item) => item.words.some((w) => q.includes(w)));
    const keyword = matchedTool ? matchedTool.key : cleanedPhrase || q;

    return {
      isValidWorkIntent: true,
      filterKeyword: keyword,
      replyText:
        lang === 'bn'
          ? `"${spokenRaw}" যন্ত্রপাতি নিচে খোঁজা হচ্ছে।`
          : lang === 'hi'
          ? `"${spokenRaw}" औज़ार नीचे खोजा जा रहा है।`
          : `Searching tools for "${spokenRaw}" below.`,
      speakText:
        lang === 'bn'
          ? 'आपनार जन्य यन्त्रपाति निचे देखानो होच्छे।'
          : lang === 'hi'
          ? `आपके लिए ${spokenRaw} औज़ार नीचे दिखाए गए हैं।`
          : `Showing tools matching ${spokenRaw} below.`,
    };
  }

  if (activeTab === 'reels') {
    const reelMap = [
      { key: 'electric', words: ['electric', 'electrician', 'ইলেকট্রিক', 'ইলেকট্রিশিয়ান', 'बिजली', 'इलेक्ट्रिक'] },
      { key: 'plumb', words: ['plumb', 'plumber', 'প্লাম্বিং', 'প্লাম্বার', 'কলের', 'प्लंबिंग'] },
      { key: 'cook', words: ['cook', 'cooking', 'রান্না', 'বাবুর্চি', 'खाना', 'रसोई'] },
      { key: 'mason', words: ['mason', 'construction', 'রাজমিস্ত্রি', 'ইট', 'राजमिस्त्री'] },
    ];
    const matchedReel = reelMap.find((item) => item.words.some((w) => q.includes(w)));
    const keyword = matchedReel ? matchedReel.key : cleanedPhrase || q;

    return {
      isValidWorkIntent: true,
      filterKeyword: keyword,
      replyText:
        lang === 'bn'
          ? `"${spokenRaw}" সম্পর্কিত স্কিল রিলস নিচে দেখানো হচ্ছে।`
          : lang === 'hi'
          ? `"${spokenRaw}" से जुड़ी स्किल रील्स नीचे दिखाई गई हैं।`
          : `Showing skill reels for "${spokenRaw}" below.`,
      speakText:
        lang === 'bn'
          ? 'आपनार जन्य स्किल रिल्स निचे देखानो होच्छे।'
          : lang === 'hi'
          ? `आपके लिए ${spokenRaw} की स्किल रील्स नीचे दिखाई गई हैं।`
          : `Showing skill reels for ${spokenRaw} below.`,
    };
  }

  if (Array.isArray(jobs) && jobs.length > 0 && words.length > 0) {
    for (const word of words) {
      const hasLiveMatch = jobs.some((job) => {
        const searchable = JSON.stringify({
          title: job.title,
          location: job.location,
          company: job.company,
          category: job.category,
          description: job.description,
        }).toLowerCase();
        return searchable.includes(word);
      });

      if (hasLiveMatch) {
        return {
          isValidWorkIntent: true,
          filterKeyword: word,
          replyText:
            lang === 'bn'
              ? `"${spokenRaw}" সম্পর্কিত কাজগুলো নিচে দেখানো হচ্ছে।`
              : lang === 'hi'
              ? `"${spokenRaw}" से जुड़े काम नीचे दिखाए गए हैं।`
              : `Showing matching jobs for "${spokenRaw}" below.`,
          speakText:
            lang === 'bn'
              ? 'आपनार जन्य काजगुलो निचे देखानो होच्छे।'
              : lang === 'hi'
              ? `आपके लिए ${spokenRaw} के काम नीचे दिखाए गए हैं।`
              : `Showing jobs for ${spokenRaw} below.`,
        };
      }
    }
  }

  const rules = [
    {
      keyword: 'electrician',
      words: ['electric', 'electrician', 'current', 'wire', 'wiring', 'light', 'fan', 'switch', 'কারেন্ট', 'ইলেকট্রিক', 'ইলেকট্রিশিয়ান', 'তার', 'সুইচ', 'পাখা', 'লাইট', 'बिजली', 'तार', 'इलेक्ट्रिक'],
      reply: {
        bn: 'আপনার জন্য ইলেকট্রিক ও ওয়্যারিংয়ের কাজ নিচে দেখানো হচ্ছে।',
        bnSpeak: 'आपनार जन्य इलेक्ट्रिक ओ वायरिंगेर काज निचे देखानो होच्छे।',
        hi: 'आपके लिए बिजली और वायरिंग के काम नीचे दिखाए गए हैं।',
        en: 'Showing electrician and wiring jobs for you below.',
      },
    },
    {
      keyword: 'construction',
      words: ['construction', 'helper', 'mason', 'brick', 'build', 'labour', 'labor', 'ইট', 'বালি', 'সিমেন্ট', 'রাজমিস্ত্রি', 'জোগাড়ে', 'মাটি', 'হেল্পার', 'নির্মাণ', 'মজুর', 'ভারী', 'ईंट', 'राजमिस्त्री', 'मजदूर', 'हेल्पर', 'निर्माण'],
      reply: {
        bn: 'আপনার জন্য নির্মাণ ও হেল্পারের কাজ নিচে দেখানো হচ্ছে।',
        bnSpeak: 'आपनार जन्य निर्माण ओ हेल्पारेर काज निचे देखानो होच्छे।',
        hi: 'आपके लिए निर्माण और हेल्पर के काम नीचे दिखाए गए हैं।',
        en: 'Showing construction and helper jobs for you below.',
      },
    },
    {
      keyword: 'delivery',
      words: ['delivery', 'deliver', 'bike', 'cycle', 'driver', 'van', 'loader', 'parcel', 'বাইক', 'সাইকেল', 'ডেলিভারি', 'মাল', 'গাড়ি', 'ড্রাইভার', 'পৌঁছে', 'ভ্যান', 'बाइक', 'साइकिल', 'डिलीवरी', 'ड्राइवर'],
      reply: {
        bn: 'আপনার জন্য ডেলিভারি ও ড্রাইভিংয়ের কাজ নিচে দেখানো হচ্ছে।',
        bnSpeak: 'आपनार जन्य डेलिभरी ओ ड्राइभिंगेर काज निचे देखानो होच्छे।',
        hi: 'आपके लिए डिलीवरी और ड्राइविंग के काम नीचे दिखाए गए हैं।',
        en: 'Showing delivery and driving jobs for you below.',
      },
    },
    {
      keyword: 'security',
      words: ['security', 'guard', 'watchman', 'night', 'gate', 'গার্ড', 'পাহারা', 'সিকিউরিটি', 'নাইট', 'গেট', 'गार्ड', 'चौकीदार', 'सिक्योरिटी'],
      reply: {
        bn: 'আপনার জন্য সিকিউরিটি গার্ডের কাজ নিচে দেখানো হচ্ছে।',
        bnSpeak: 'आपनार जन्य सिक्योरिटी गार्डर काज निचे देखानो होच्छे।',
        hi: 'आपके लिए सिक्योरिटी गार्ड के काम नीचे दिखाए गए हैं।',
        en: 'Showing security guard jobs for you below.',
      },
    },
  ];

  for (const rule of rules) {
    if (rule.words.some((w) => q.includes(w))) {
      return {
        isValidWorkIntent: true,
        filterKeyword: rule.keyword,
        replyText: rule.reply[lang] || rule.reply.en,
        speakText: lang === 'bn' ? rule.reply.bnSpeak : rule.reply[lang] || rule.reply.en,
      };
    }
  }

  const generalWorkWords = [
    'কাজ চাই',
    'কাজ দিন',
    'কাজ দরকার',
    'একটা কাজ',
    'কাজ খুঁজছি',
    'কাজ করব',
    'কাজ লাগবে',
    'kaj chai',
    'kam chai',
    'काम चाहिए',
    'काम दो',
    'काम की जरूरत',
    'काम करना है',
    'need work',
    'need job',
    'want job',
    'looking for work',
  ];

  if (generalWorkWords.some((phrase) => q.includes(phrase))) {
    return {
      isValidWorkIntent: true,
      filterKeyword: '',
      replyText:
        lang === 'bn'
          ? 'আপনার কাছাকাছি সব উপলব্ধ কাজ নিচে দেখানো হচ্ছে।'
          : lang === 'hi'
          ? 'आपके पास उपलब्ध सभी काम नीचे दिखाए गए हैं।'
          : 'Showing all available jobs near you.',
      speakText:
        lang === 'bn'
          ? 'आपनार काछाकाछि सब काज निचे देखानो होच्छे।'
          : lang === 'hi'
          ? 'आपके पास उपलब्ध सभी काम नीचे दिखाए गए हैं।'
          : 'Showing all available jobs near you.',
    };
  }

  if (cleanedPhrase.length >= 2 && !['hello', 'hi', 'হ্যালো', 'हेलो'].includes(cleanedPhrase)) {
    return {
      isValidWorkIntent: true,
      filterKeyword: cleanedPhrase,
      replyText:
        lang === 'bn'
          ? `"${spokenRaw}" খুঁজে দেখা হচ্ছে...`
          : lang === 'hi'
          ? `"${spokenRaw}" खोजा जा रहा है...`
          : `Searching for "${spokenRaw}"...`,
      speakText:
        lang === 'bn'
          ? 'काज खुंजे देखा होच्छे।'
          : lang === 'hi'
          ? `${spokenRaw} खोजा जा रहा है।`
          : `Searching for ${spokenRaw}.`,
    };
  }

  return {
    isValidWorkIntent: false,
    filterKeyword: '__NO_MATCH__',
    replyText:
      lang === 'bn'
        ? `"${spokenRaw}" কোনো কাজের নাম নয়। দয়া করে কাজের ধরন বা "কাজ চাই" বলুন।`
        : lang === 'hi'
        ? `"${spokenRaw}" कोई काम नहीं है। कृपया काम का नाम या "काम चाहिए" बोलें।`
        : `"${spokenRaw}" is not a job request. Please say a job title, skill, or "Need work".`,
    speakText:
      lang === 'bn'
        ? 'एटि कोनो काजेर नाम नय। दया कोरे काजेर धरन बा काज चाइ बोलुन।'
        : lang === 'hi'
        ? 'यह कोई काम नहीं है। कृपया काम का नाम या काम चाहिए बोलें।'
        : 'That is not a job request. Please say a skill or need work.',
  };
}

export default function VoiceBox({
  lang = 'en',
  activeTab = 'jobs',
  jobs = [],
  onSearch,
  onResult,
}) {
  const t = TEXT[lang] || TEXT.en;
  const tabKey = ['jobs', 'tools', 'reels'].includes(activeTab) ? activeTab : 'jobs';
  const tabCopy = t.tabs[tabKey];

  const [status, setStatus] = useState('idle');
  const [spokenDisplay, setSpokenDisplay] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [isWarning, setIsWarning] = useState(false);
  const [hasActiveFilter, setHasActiveFilter] = useState(false);
  const recognitionRef = useRef(null);
  const autoClearTimerRef = useRef(null);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopListening();
      if (autoClearTimerRef.current) clearTimeout(autoClearTimerRef.current);
    };
  }, []);

  useEffect(() => {
    stopListening();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (autoClearTimerRef.current) clearTimeout(autoClearTimerRef.current);
    setSpokenDisplay('');
    setAiReply('');
    setIsWarning(false);
    setHasActiveFilter(false);
  }, [activeTab, lang]);

  const scheduleAutoClear = (resetInvalidFilter = false) => {
    if (autoClearTimerRef.current) clearTimeout(autoClearTimerRef.current);
    autoClearTimerRef.current = setTimeout(() => {
      setSpokenDisplay('');
      setAiReply('');
      setIsWarning(false);
      if (resetInvalidFilter) {
        setHasActiveFilter(false);
        if (onSearch) onSearch('');
        if (onResult) onResult('');
      }
    }, 5000);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    setStatus('idle');
  };

  const speakReply = (bnOrDisplayText, phoneticSpeakText) => {
    if (!('speechSynthesis' in window) || !bnOrDisplayText) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance();
    const voices = window.speechSynthesis.getVoices();

    if (lang === 'bn') {
      const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
      const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));

      if (bnVoice) {
        utter.text = bnOrDisplayText;
        utter.voice = bnVoice;
        utter.lang = bnVoice.lang;
      } else if (hiVoice) {
        utter.text = phoneticSpeakText || bnOrDisplayText;
        utter.voice = hiVoice;
        utter.lang = hiVoice.lang;
      } else {
        utter.text = bnOrDisplayText;
        utter.lang = 'bn-IN';
      }
    } else if (lang === 'hi') {
      const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      utter.text = bnOrDisplayText;
      if (hiVoice) utter.voice = hiVoice;
      utter.lang = 'hi-IN';
    } else {
      const enVoice =
        voices.find((v) => v.lang.toLowerCase().includes('in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      utter.text = bnOrDisplayText;
      if (enVoice) utter.voice = enVoice;
      utter.lang = 'en-IN';
    }

    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const handleToggleVoice = () => {
    if (status === 'listening') {
      stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }

    if (autoClearTimerRef.current) clearTimeout(autoClearTimerRef.current);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsWarning(true);
      setAiReply('Browser speech recognition is not supported here. Please use Chrome.');
      scheduleAutoClear(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      let gotResult = false;
      setStatus('listening');
      setSpokenDisplay('');
      setAiReply('');
      setIsWarning(false);

      recognition.onresult = (event) => {
        gotResult = true;
        const alternatives = Array.from(event.results[0] || []).map((r) => r.transcript);
        const bestTranscript = alternatives[0] || '';
        const combinedForIntent = alternatives.join(' ');
        const { isValidWorkIntent, filterKeyword, replyText, speakText } = detectSmartIntent(
          combinedForIntent,
          lang,
          tabKey,
          jobs
        );

        setSpokenDisplay(bestTranscript);
        setAiReply(replyText);
        setIsWarning(!isValidWorkIntent);
        setHasActiveFilter(isValidWorkIntent && Boolean(filterKeyword));

        if (onSearch) onSearch(filterKeyword);
        if (onResult) onResult(filterKeyword);
        speakReply(replyText, speakText);
        setStatus('idle');
        recognitionRef.current = null;

        scheduleAutoClear(!isValidWorkIntent);
      };

      recognition.onerror = (e) => {
        if (e.error === 'aborted') return;
        if (!gotResult) {
          setStatus('idle');
          recognitionRef.current = null;
          setIsWarning(true);
          const msg =
            lang === 'bn'
              ? 'কিছু শোনা যায়নি, আবার মাইকে চাপ দিয়ে বলুন।'
              : lang === 'hi'
              ? 'आवाज़ सुनाई नहीं दी, कृपया फिर से बोलें।'
              : 'Could not hear clearly, please tap mic and speak again.';
          setAiReply(msg);
          speakReply(msg, 'किछु शोना जायनि, आबार माइके चाप दिये बोलुन।');
          scheduleAutoClear(false);
        }
      };

      recognition.onend = () => {
        setStatus('idle');
        recognitionRef.current = null;
      };

      recognition.start();
    } catch {
      setStatus('idle');
    }
  };

  const clearVoiceNow = () => {
    if (autoClearTimerRef.current) clearTimeout(autoClearTimerRef.current);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpokenDisplay('');
    setAiReply('');
    setIsWarning(false);
    setHasActiveFilter(false);
    if (onSearch) onSearch('');
    if (onResult) onResult('');
  };

  const backLabel =
    tabKey === 'tools'
      ? t.backToolsBtn
      : tabKey === 'reels'
      ? t.backReelsBtn
      : t.backBtn;

  return (
    <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-5 text-center space-y-3 shadow-xs">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-[#7C1D1D] text-xs font-extrabold">
        <Sparkles size={13} />
        <span>{t.badge}</span>
      </div>

      <div>
        <h2 className="text-xl font-extrabold text-slate-900">{tabCopy.title}</h2>
        <p className="text-xs text-slate-600 mt-1">{tabCopy.sub}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleVoice}
          className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-white font-extrabold text-sm shadow-md transition cursor-pointer ${
            status === 'listening'
              ? 'bg-red-600 hover:bg-red-700 animate-pulse'
              : 'bg-[#C2410C] hover:bg-[#9A3412]'
          }`}
        >
          {status === 'listening' ? <MicOff size={18} /> : <Mic size={18} />}
          <span>{status === 'listening' ? t.btnListening : t.btnIdle}</span>
        </button>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={clearVoiceNow}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-white hover:bg-amber-100 text-[#7C1D1D] border-2 border-[#7C1D1D] font-extrabold text-xs sm:text-sm shadow-xs transition active:scale-95 cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>{backLabel}</span>
          </button>
        )}
      </div>

      {spokenDisplay && (
        <div className="pt-1">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-amber-300 text-xs font-bold text-slate-700">
            <span>{t.searching}</span>
            <span className="text-[#7C1D1D]">"{spokenDisplay}"</span>
            <button type="button" onClick={clearVoiceNow} className="text-slate-400 hover:text-slate-700 ml-1 cursor-pointer">
              <X size={14} />
            </button>
          </span>
        </div>
      )}

      {aiReply && (
        <div
          className={`max-w-lg mx-auto rounded-2xl px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-2 border ${
            isWarning
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-white border-emerald-200 text-emerald-900'
          }`}
        >
          {isWarning ? (
            <AlertCircle size={16} className="text-red-600 shrink-0" />
          ) : (
            <Volume2 size={16} className="text-emerald-600 shrink-0" />
          )}
          <span>{aiReply}</span>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Lock,
  Camera,
  RefreshCw,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  User,
  Briefcase,
  MapPin,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Volume2,
  Square,
  X
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://rojgar-mitra-1.onrender.com'
).replace(/\/+$/, '');

const SAVED_SELFIES_KEY = 'rm_user_selfies_v1';

const LANG_OPTIONS = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাং' },
  { code: 'hi', label: 'हिं' }
];

function AuthLanguagePicker({ lang = 'en', onChange }) {
  return (
    <div className="inline-flex items-center rounded-xl p-0.5 border bg-amber-50 border-amber-200 text-[#7C1D1D]">
      {LANG_OPTIONS.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => onChange && onChange(item.code)}
            className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
              active ? 'bg-[#7C1D1D] text-white' : 'opacity-80 hover:opacity-100'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

async function readApiPayload(res) {
  const rawText = await res.text();
  if (!rawText || !rawText.trim()) {
    return {};
  }
  try {
    return JSON.parse(rawText);
  } catch {
    return { error: rawText };
  }
}

function getSavedSelfieForPhone(phoneNum) {
  try {
    const clean = String(phoneNum || '').replace(/\D/g, '').slice(-10);
    if (!clean) return '';
    const map = JSON.parse(localStorage.getItem(SAVED_SELFIES_KEY) || '{}');
    return map[clean] || '';
  } catch {
    return '';
  }
}

function saveSelfieForPhone(phoneNum, dataUrl) {
  try {
    const clean = String(phoneNum || '').replace(/\D/g, '').slice(-10);
    if (!clean || !dataUrl || !String(dataUrl).startsWith('data:image')) return;
    const map = JSON.parse(localStorage.getItem(SAVED_SELFIES_KEY) || '{}');
    map[clean] = dataUrl;
    localStorage.setItem(SAVED_SELFIES_KEY, JSON.stringify(map));
  } catch {}
}

const SECURITY_QUESTIONS = [
  {
    value: "What is your mother's first name?",
    en: "What is your mother's first name?",
    bn: 'আপনার মায়ের প্রথম নাম কী?',
    hi: 'आपकी माँ का पहला नाम क्या है?'
  },
  {
    value: 'What is your city name?',
    en: 'What is your city name?',
    bn: 'আপনার শহরের নাম কী?',
    hi: 'आपके शहर का नाम क्या है?'
  },
  {
    value: 'What is your favorite food?',
    en: 'What is your favorite food?',
    bn: 'আপনার প্রিয় খাবার কী?',
    hi: 'आपका पसंदीदा खाना क्या है?'
  }
];

function getLocalizedQuestion(qVal, lang) {
  const found = SECURITY_QUESTIONS.find(
    (item) =>
      item.value === qVal ||
      item.en === qVal ||
      item.bn === qVal ||
      item.hi === qVal
  );
  if (found) return found[lang] || found.en;
  return String(qVal || '');
}

const AUTH_COPY = {
  en: {
    back: 'Back',
    title: 'Rojgar Mitra Verification',
    sub: 'OTP + PIN + One-Time Live Selfie for Trusted Workers & Employers',
    phoneLabel: '10-Digit Mobile Number',
    sendOtp: 'Send OTP',
    sending: 'Sending OTP...',
    otpLabel: 'Enter 4-Digit OTP',
    verifyOtp: 'Verify OTP',
    verifying: 'Verifying...',
    selfieTitle: 'One-Time Live Selfie Verification',
    selfieSub: 'Take a clear selfie once while creating your account. You will not need to take it again on future logins.',
    openCamera: 'Open Camera',
    captureBtn: 'Capture Selfie',
    retakeBtn: 'Retake Selfie',
    selfieVerified: 'Live Selfie Captured ✓',
    selfieRequiredErr: 'One-time live selfie is required for new registration! Please capture your selfie first.',
    pinTitle: 'Enter Your 4-Digit Secret PIN',
    forgotPin: 'Forgot PIN?',
    loginBtn: 'Verify PIN & Login',
    wrongPinPopupTitle: 'Wrong PIN!',
    wrongPinPopupMsg: 'Incorrect PIN! Please enter your exact 4-digit PIN or use Forgot PIN.',
    popupOkBtn: 'Try Again',
    regTitle: 'Create Verified Profile',
    nameLabel: 'Full Name / Company Name',
    roleWorker: 'Worker (Looking for Work)',
    roleEmployer: 'Employer (Hiring Workers)',
    skillLabel: 'Primary Skill (e.g. Electrician, Mason)',
    locationLabel: 'City / Area (e.g. Kolkata)',
    createPinLabel: 'Create 4-Digit Secret PIN',
    secQuestionLabel: 'Security Question (For PIN Recovery)',
    secAnswerLabel: 'Your Secret Answer',
    registerBtn: 'Complete Registration & Login',
    resetTitle: 'Reset Security PIN',
    newPinLabel: 'New 4-Digit PIN',
    resetBtn: 'Reset PIN & Login',
    listenGuide: 'Listen Voice Guide',
    stopGuide: 'Stop Voice',
    buildResetSpeech: (qText) =>
      `Forgot PIN recovery. Your security question is: ${qText}. Please enter your secret answer, choose a new 4-digit PIN, and tap Reset PIN and Login.`
  },
  bn: {
    back: 'পেছনে যান',
    title: 'রোজগার মিত্র ভেরিফিকেশন',
    sub: 'সুরক্ষার জন্য OTP + PIN + একবারের লাইভ সেলফি ভেরিফিকেশন',
    phoneLabel: '১০ সংখ্যার মোবাইল নম্বর',
    sendOtp: 'OTP পাঠান',
    sending: 'OTP পাঠানো হচ্ছে...',
    otpLabel: '৪ সংখ্যার OTP লিখুন',
    verifyOtp: 'OTP যাচাই করুন',
    verifying: 'যাচাই হচ্ছে...',
    selfieTitle: 'একবারের লাইভ সেলফি ভেরিফিকেশন',
    selfieSub: 'নতুন অ্যাকাউন্ট খোলার সময় শুধু একবার একটি পরিষ্কার সেলফি তুলুন। পরের বার লগইনে আর সেলফি লাগবে না।',
    openCamera: 'ক্যামেরা চালু করুন',
    captureBtn: 'সেলফি তুলুন',
    retakeBtn: 'আবার তুলুন',
    selfieVerified: 'সেলফি তোলা হয়েছে ✓',
    selfieRequiredErr: 'নতুন অ্যাকাউন্টের জন্য একবার সেলফি তোলা বাধ্যতামূলক! আগে ক্যামেরা দিয়ে সেলফি তুলুন।',
    pinTitle: 'আপনার ৪ সংখ্যার গোপন PIN দিন',
    forgotPin: 'PIN ভুলে গেছেন?',
    loginBtn: 'PIN যাচাই করে লগইন করুন',
    wrongPinPopupTitle: 'ভুল PIN!',
    wrongPinPopupMsg: 'ভুল PIN দিয়েছেন! সঠিক ৪ সংখ্যার PIN দিন অথবা Forgot PIN চাপুন।',
    popupOkBtn: 'আবার চেষ্টা করুন',
    regTitle: 'নতুন ভেরিফায়েড প্রোফাইল তৈরি করুন',
    nameLabel: 'আপনার নাম / প্রতিষ্ঠানের নাম',
    roleWorker: 'কর্মী (কাজ খুঁজছি)',
    roleEmployer: 'নিয়োগকর্তা (কর্মী চাই)',
    skillLabel: 'প্রধান দক্ষতা (যেমন: ইলেকট্রিশিয়ান, রাজমিস্ত্রি)',
    locationLabel: 'শহর / এলাকা (যেমন: কলকাতা)',
    createPinLabel: 'নতুন ৪ সংখ্যার PIN সেট করুন',
    secQuestionLabel: 'সিকিউরিটি প্রশ্ন (PIN পুনরুদ্ধারের জন্য)',
    secAnswerLabel: 'আপনার গোপন উত্তর',
    registerBtn: 'সেলফি সহ রেজিস্টার করুন',
    resetTitle: 'গোপন PIN পরিবর্তন করুন',
    newPinLabel: 'নতুন ৪ সংখ্যার PIN',
    resetBtn: 'PIN পরিবর্তন ও লগইন',
    listenGuide: 'ভয়েস গাইড শুনুন',
    stopGuide: 'ভয়েস বন্ধ করুন',
    buildResetSpeech: (qText) =>
      `PIN পুনরুদ্ধার পেজ। আপনার সিকিউরিটি প্রশ্ন হলো: ${qText}। অনুগ্রহ করে আপনার গোপন উত্তর লিখুন, একটি নতুন ৪ সংখ্যার PIN দিন এবং PIN পরিবর্তন ও লগইন বাটনে চাপুন।`
  },
  hi: {
    back: 'पीछे जाएं',
    title: 'रोज़गार मित्र वेरिफ़िकेशन',
    sub: 'सुरक्षा के लिए OTP + PIN + एक बार की लाइव सेल्फ़ी वेरिफ़िकेशन',
    phoneLabel: '10 अंकों का मोबाइल नंबर',
    sendOtp: 'OTP भेजें',
    sending: 'OTP भेजा जा रहा है...',
    otpLabel: '4 अंकों का OTP दर्ज करें',
    verifyOtp: 'OTP सत्यापित करें',
    verifying: 'जाँच हो रही है...',
    selfieTitle: 'एक बार की लाइव सेल्फ़ी वेरिफ़िकेशन',
    selfieSub: 'नया अकाउंट बनाते समय केवल एक बार साफ़ सेल्फ़ी लें। अगली बार लॉगिन करने पर दोबारा सेल्फ़ी नहीं लगेगी।',
    openCamera: 'कैमरा खोलें',
    captureBtn: 'सेल्फ़ी लें',
    retakeBtn: 'दोबारा लें',
    selfieVerified: 'लाइव सेल्फ़ी ली गई ✓',
    selfieRequiredErr: 'नए रजिस्ट्रेशन के लिए एक बार सेल्फ़ी लेना अनिवार्य है! पहले सेल्फ़ी लें।',
    pinTitle: 'अपना 4 अंकों का गुप्त PIN डालें',
    forgotPin: 'PIN भूल गए?',
    loginBtn: 'PIN से लॉगिन करें',
    wrongPinPopupTitle: 'गलत PIN!',
    wrongPinPopupMsg: 'गलत PIN डाला गया है! सही 4 अंकों का PIN डालें या Forgot PIN दबाएं।',
    popupOkBtn: 'फिर से कोशिश करें',
    regTitle: 'नई सत्यापित प्रोफ़ाइल बनाएं',
    nameLabel: 'आपका नाम / कंपनी का नाम',
    roleWorker: 'श्रमिक (काम चाहिए)',
    roleEmployer: 'नियोक्ता (कर्मचारी चाहिए)',
    skillLabel: 'मुख्य कौशल (जैसे: इलेक्ट्रीशियन, राजमिस्त्री)',
    locationLabel: 'शहर / इलाका (जैसे: कोलकाता)',
    createPinLabel: 'नया 4 अंकों का PIN बनाएं',
    secQuestionLabel: 'सुरक्षा प्रश्न (PIN रीसेट के लिए)',
    secAnswerLabel: 'आपका गुप्त उत्तर',
    registerBtn: 'सेल्फ़ी के साथ रजिस्टर करें',
    resetTitle: 'नया PIN सेट करें',
    newPinLabel: 'नया 4 अंकों का PIN',
    resetBtn: 'PIN बदलें और लॉगिन करें',
    listenGuide: 'वॉइस गाइड सुनें',
    stopGuide: 'वॉइस रोकें',
    buildResetSpeech: (qText) =>
      `PIN रीसेट पेज। आपका सुरक्षा प्रश्न है: ${qText}। कृपया अपना गुप्त उत्तर लिखें, नया 4 अंकों का PIN डालें और PIN बदलें और लॉगिन करें बटन दबाएं।`
  }
};

export default function AuthFlow({
  currentLang = 'en',
  onLangChange,
  onBack,
  onComplete,
  onAuthComplete
}) {
  const activeLang = ['en', 'bn', 'hi'].includes(currentLang) ? currentLang : 'en';
  const c = AUTH_COPY[activeLang] || AUTH_COPY.en;

  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [pin, setPin] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState("What is your mother's first name?");
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPin, setNewPin] = useState('');

  const [name, setName] = useState('');
  const [role, setRole] = useState('worker');
  const [skill, setSkill] = useState('');
  const [location, setLocation] = useState('Kolkata');

  const [selfieDataUrl, setSelfieDataUrl] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const speakSessionRef = useRef(0);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [wrongPinPopup, setWrongPinPopup] = useState('');

  const triggerWrongPinAlert = (msg) => {
    const finalMsg = msg || c.wrongPinPopupMsg;
    setErrorMsg(finalMsg);
    setWrongPinPopup(finalMsg);
    try {
      window.alert(`${c.wrongPinPopupTitle}\n${finalMsg}`);
    } catch {}
  };

  const stopSpeech = () => {
    speakSessionRef.current += 1;
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {}
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const speakGuide = (text, targetLang = activeLang) => {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    stopSpeech();

    const sessionId = speakSessionRef.current;
    const langCode = ['en', 'bn', 'hi'].includes(targetLang) ? targetLang : 'en';
    const localeMap = {
      bn: 'bn-IN',
      hi: 'hi-IN',
      en: 'en-IN'
    };

    setIsSpeaking(true);

    const speakWithBrowser = () => {
      if (speakSessionRef.current !== sessionId) return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(cleanText);
          utter.lang = localeMap[langCode] || 'en-IN';
          utter.rate = 0.92;

          const voices = window.speechSynthesis.getVoices?.() || [];
          const matched = voices.find((v) =>
            String(v.lang || '').toLowerCase().startsWith(langCode)
          );
          if (matched) {
            utter.voice = matched;
          }

          utter.onend = () => {
            if (speakSessionRef.current === sessionId) setIsSpeaking(false);
          };
          utter.onerror = () => {
            if (speakSessionRef.current === sessionId) setIsSpeaking(false);
          };

          window.speechSynthesis.speak(utter);
          return;
        }
      } catch {}

      if (speakSessionRef.current === sessionId) {
        setIsSpeaking(false);
      }
    };

    const chunk = cleanText.slice(0, 180);
    const ttsUrl = `${API_BASE_URL}/api/tts?tl=${langCode}&q=${encodeURIComponent(chunk)}`;
    const audio = new Audio(ttsUrl);
    audioRef.current = audio;

    audio.onended = () => {
      if (speakSessionRef.current === sessionId) setIsSpeaking(false);
    };
    audio.onerror = () => {
      speakWithBrowser();
    };

    audio.play().catch(() => {
      speakWithBrowser();
    });
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (step !== 'reset') {
      stopSpeech();
    }
  }, [step, activeLang]);

  useEffect(() => {
    if (step === 'register' && !selfieDataUrl) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [step, selfieDataUrl]);

  const speakStepSuggestion = (targetStep = step, targetLang = activeLang) => {
    const stepSpeeches = {
      phone: {
        en: 'Rojgar Mitra Verification. Enter your 10-digit mobile number and tap Send OTP. Security uses OTP, PIN, and one-time live selfie.',
        bn: 'রোজগার মিত্র ভেরিফিকেশন। আপনার ১০ সংখ্যার মোবাইল নম্বর লিখে OTP পাঠান বাটনে চাপুন। সুরক্ষার জন্য OTP, PIN ও একবারের লাইভ সেলফি লাগবে।',
        hi: 'रोज़गार मित्र वेरिफिकेशन। अपना 10 अंकों का मोबाइल नंबर डालें और OTP भेजें दबाएं। सुरक्षा के लिए OTP, PIN और लाइव सेल्फी जरूरी है।'
      },
      otp: {
        en: 'Enter the 4-digit OTP and tap Verify OTP to continue.',
        bn: '৪ সংখ্যার OTP লিখে OTP যাচাই করুন বাটনে চাপুন।',
        hi: '4 अंकों का OTP डालें और OTP सत्यापित करें बटन दबाएं।'
      },
      pin: {
        en: 'Enter your 4-digit secret PIN and tap Verify PIN and Login. If you forgot your PIN, tap Forgot PIN.',
        bn: 'আপনার ৪ সংখ্যার গোপন PIN লিখে লগইন করুন। PIN ভুলে গেলে Forgot PIN চাপুন।',
        hi: 'अपना 4 अंकों का गुप्त PIN डालें और लॉगिन करें। PIN भूल गए हों तो Forgot PIN दबाएं।'
      },
      register: {
        en: 'Create your verified profile. Capture a clear live selfie, fill your name, skill, area, secret PIN, and security answer, then tap Register.',
        bn: 'নতুন প্রোফাইল তৈরি করতে আগে পরিষ্কার সেলফি তুলুন, নাম, দক্ষতা, এলাকা, নতুন PIN ও সিকিউরিটি প্রশ্নের উত্তর লিখে রেজিস্টার করুন।',
        hi: 'नई प्रोफ़ाइल बनाने के लिए पहले साफ़ सेल्फी लें, नाम, कौशल, इलाका, नया PIN और सुरक्षा उत्तर भरकर रजिस्टर करें।'
      },
      reset: {
        en: c.buildResetSpeech(localizedResetQuestion),
        bn: c.buildResetSpeech(localizedResetQuestion),
        hi: c.buildResetSpeech(localizedResetQuestion)
      }
    };

    const msg =
      stepSpeeches[targetStep]?.[targetLang] ||
      stepSpeeches[targetStep]?.en ||
      '';
    if (msg) {
      speakGuide(msg, targetLang);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      speakStepSuggestion(step, activeLang);
    }, 400);

    const handleFirstTap = () => {
      speakStepSuggestion(step, activeLang);
      window.removeEventListener('pointerdown', handleFirstTap);
    };
    window.addEventListener('pointerdown', handleFirstTap, { once: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', handleFirstTap);
    };
  }, [step, activeLang]);

  const startCamera = async () => {
    setCameraError('');
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
        audio: false
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setCameraActive(false);
      setCameraError('Camera permission denied or unavailable. Use the camera capture button below.');
    }
  };

  const captureSelfieFromStream = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const size = Math.min(video.videoWidth || 360, video.videoHeight || 360);
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    const sx = ((video.videoWidth || 360) - size) / 2;
    const sy = ((video.videoHeight || 360) - size) / 2;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, 320, 320);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setSelfieDataUrl(dataUrl);
    saveSelfieForPhone(phone, dataUrl);
    setErrorMsg('');
    stopCamera();
  };

  const handleFallbackCameraFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 320;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 320, 320);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setSelfieDataUrl(dataUrl);
        saveSelfieForPhone(phone, dataUrl);
        setErrorMsg('');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const finishAuthSuccess = (loggedUser) => {
    stopCamera();
    stopSpeech();
    const userPhone = loggedUser?.phone || phone;
    const validServerSelfie =
      loggedUser?.selfie && String(loggedUser.selfie).startsWith('data:image')
        ? loggedUser.selfie
        : '';
    const preservedSelfie =
      validServerSelfie || selfieDataUrl || getSavedSelfieForPhone(userPhone);

    if (preservedSelfie) {
      saveSelfieForPhone(userPhone, preservedSelfie);
    }

    const enrichedUser = {
      ...loggedUser,
      selfie: preservedSelfie,
      lang: activeLang
    };
    localStorage.setItem('rojgar_mitra_user_v1', JSON.stringify(enrichedUser));
    localStorage.setItem('rojgar_mitra_lang_v1', activeLang);
    if (onComplete) onComplete(enrichedUser);
    if (onAuthComplete) onAuthComplete(enrichedUser);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone })
      });
      const data = await readApiPayload(res);
      if (!res.ok) throw new Error(data.error || `Failed to send OTP (${res.status})`);
      setDemoOtpHint(data.demoOtp || '');
      if (data.demoOtp) {
        setOtp(String(data.demoOtp));
      }
      setStep('otp');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp })
      });
      const data = await readApiPayload(res);
      if (!res.ok) throw new Error(data.error || `Invalid OTP (${res.status})`);

      if (data.isExisting) {
        if (data.securityQuestion) setSecurityQuestion(data.securityQuestion);
        setStep('pin');
      } else {
        setStep('register');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPinLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setWrongPinPopup('');
    const cleanPin = String(pin || '').trim();
    if (cleanPin.length !== 4) {
      triggerWrongPinAlert(c.wrongPinPopupMsg);
      return;
    }
    setLoading(true);
    try {
      const existingSelfie = getSavedSelfieForPhone(phone);
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          pin: cleanPin,
          ...(existingSelfie ? { selfie: existingSelfie } : {})
        })
      });
      const data = await readApiPayload(res);
      if (!res.ok) {
        triggerWrongPinAlert(data.error || c.wrongPinPopupMsg);
        return;
      }
      finishAuthSuccess(data.user);
    } catch (err) {
      triggerWrongPinAlert(err?.message || c.wrongPinPopupMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');
    if (!selfieDataUrl) {
      setErrorMsg(c.selfieRequiredErr);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          role,
          skill: skill || (role === 'employer' ? 'Verified Employer' : 'General Worker'),
          location,
          pin,
          securityQuestion,
          securityAnswer,
          selfie: selfieDataUrl
        })
      });
      const data = await readApiPayload(res);
      if (data?.user) {
        finishAuthSuccess(data.user);
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || `Registration failed (${res.status})`);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPinSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const existingSelfie = getSavedSelfieForPhone(phone);
      const res = await fetch(`${API_BASE_URL}/api/auth/reset-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          answer: securityAnswer,
          newPin,
          ...(existingSelfie ? { selfie: existingSelfie } : {})
        })
      });
      const data = await readApiPayload(res);
      if (!res.ok) throw new Error(data.error || `PIN reset failed (${res.status})`);
      finishAuthSuccess(data.user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderOneTimeSelfieBox = () => (
    <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 space-y-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#7C1D1D]">
        <Camera size={15} />
        <span>{c.selfieTitle} *</span>
      </div>
      <p className="text-[11px] text-slate-600">{c.selfieSub}</p>

      {selfieDataUrl ? (
        <div className="space-y-2.5">
          <div className="relative w-28 h-28 mx-auto">
            <img
              src={selfieDataUrl}
              alt="Captured Selfie"
              className="w-28 h-28 rounded-full object-cover border-4 border-emerald-500 shadow-md mx-auto"
            />
            <span className="absolute -bottom-1 right-0 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow">
              ✓
            </span>
          </div>
          <p className="text-xs font-extrabold text-emerald-700">{c.selfieVerified}</p>
          <button
            type="button"
            onClick={() => {
              setSelfieDataUrl('');
              startCamera();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-amber-100 text-[#7C1D1D] border border-amber-300 text-xs font-bold cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>{c.retakeBtn}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {cameraActive ? (
            <div className="space-y-2.5">
              <div className="w-36 h-36 mx-auto rounded-full overflow-hidden border-4 border-[#7C1D1D] bg-black shadow-inner">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <button
                type="button"
                onClick={captureSelfieFromStream}
                className="px-5 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Camera size={14} />
                <span>{c.captureBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={startCamera}
                className="px-4 py-2 rounded-full bg-[#7C1D1D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Camera size={14} />
                <span>{c.openCamera}</span>
              </button>

              {cameraError && (
                <p className="text-[11px] text-amber-800">{cameraError}</p>
              )}

              <label className="block">
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-white border border-amber-300 text-[11px] font-bold text-slate-700 cursor-pointer hover:bg-amber-100">
                  📷 Capture via Device Camera
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handleFallbackCameraFile}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const localizedResetQuestion = getLocalizedQuestion(securityQuestion, activeLang);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {wrongPinPopup && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xs w-full p-6 shadow-2xl border-2 border-red-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle size={26} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-red-700">
                {c.wrongPinPopupTitle}
              </h3>
              <p className="text-xs font-semibold text-slate-600">{wrongPinPopup}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWrongPinPopup('');
                setPin('');
              }}
              className="w-full py-2.5 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X size={14} />
              <span>{c.popupOkBtn}</span>
            </button>
          </div>
        </div>
      )}

      <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-7 shadow-2xl border border-amber-200 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              stopSpeech();
              if (step === 'phone' && onBack) onBack();
              else setStep('phone');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-[#7C1D1D] border border-amber-200 text-xs font-extrabold cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>{c.back}</span>
          </button>

          <AuthLanguagePicker
            lang={activeLang}
            onChange={(l) => {
              stopSpeech();
              if (onLangChange) onLangChange(l);
            }}
          />
        </div>

        <div className="text-center space-y-1">
          <img
            src="/auth-shield.png"
            alt="Rojgar Mitra Verification"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/logo.png';
            }}
            className="w-32 h-32 rounded-2xl object-contain mx-auto bg-amber-50/80 p-1.5 border border-amber-200 shadow-sm"
          />
          <h1 className="text-xl font-extrabold text-[#7C1D1D]">{c.title}</h1>
          <p className="text-xs text-slate-500">{c.sub}</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#7C1D1D] truncate">
            {step === 'phone'
              ? activeLang === 'bn'
                ? 'সাজেশন: ১০ সংখ্যার নম্বর লিখে OTP পাঠান চাপুন'
                : activeLang === 'hi'
                ? 'सुझाव: 10 अंकों का नंबर लिखकर OTP भेजें दबाएं'
                : 'Suggestion: Enter 10-digit mobile number & tap Send OTP'
              : step === 'otp'
              ? activeLang === 'bn'
                ? 'সাজেশন: ৪ সংখ্যার OTP লিখে যাচাই করুন'
                : activeLang === 'hi'
                ? 'सुझाव: 4 अंकों का OTP डालकर सत्यापित करें'
                : 'Suggestion: Enter 4-digit OTP & verify'
              : step === 'pin'
              ? activeLang === 'bn'
                ? 'সাজেশন: ৪ সংখ্যার PIN দিয়ে লগইন করুন'
                : activeLang === 'hi'
                ? 'सुझाव: 4 अंकों का PIN डालकर लॉगिन करें'
                : 'Suggestion: Enter your 4-digit PIN to login'
              : activeLang === 'bn'
              ? 'সাজেশন: সেলফি ও তথ্য দিয়ে প্রোফাইল সম্পূর্ণ করুন'
              : activeLang === 'hi'
              ? 'सुझाव: सेल्फी और विवरण भरकर आगे बढ़ें'
              : 'Suggestion: Complete selfie & profile details'}
          </p>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => speakStepSuggestion(step, activeLang)}
              className="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3B0808] text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>Play</span>
            </button>

            <button
              type="button"
              onClick={stopSpeech}
              className="px-2.5 py-1 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>Stop</span>
            </button>
          </div>
        </div>

        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Phone size={14} className="text-[#7C1D1D]" />
                <span>{c.phoneLabel}</span>
              </label>
              <div className="flex items-center rounded-2xl border border-amber-300 bg-amber-50/40 overflow-hidden">
                <span className="px-3.5 py-3 text-sm font-extrabold text-[#7C1D1D] bg-amber-100/80 border-r border-amber-200">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9830011223"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-3 text-sm font-bold bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>{loading ? c.sending : c.sendOtp}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {demoOtpHint && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-2.5 text-center text-xs font-extrabold">
                Demo OTP: <span className="text-base tracking-widest">{demoOtpHint}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#7C1D1D]" />
                <span>{c.otpLabel}</span>
              </label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="1234"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 rounded-2xl border border-amber-300 text-center text-lg font-black tracking-[0.5em]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>{loading ? c.verifying : c.verifyOtp}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 'pin' && (
          <form onSubmit={handleVerifyPinLogin} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                  <Lock size={14} className="text-[#7C1D1D]" />
                  <span>{c.pinTitle}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStep('reset');
                    setTimeout(() => {
                      speakGuide(c.buildResetSpeech(localizedResetQuestion), activeLang);
                    }, 150);
                  }}
                  className="text-xs font-bold text-[#7C1D1D] underline cursor-pointer"
                >
                  {c.forgotPin}
                </button>
              </div>

              <input
                type="password"
                required
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 rounded-2xl border border-amber-300 text-center text-lg font-black tracking-[0.5em]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:bg-[#5C1212] disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <CheckCircle2 size={16} />
              <span>{c.loginBtn}</span>
            </button>
          </form>
        )}

        {step === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            {renderOneTimeSelfieBox()}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('worker')}
                className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  role === 'worker'
                    ? 'bg-[#7C1D1D] text-white border-[#7C1D1D]'
                    : 'bg-amber-50 text-slate-700 border-amber-200'
                }`}
              >
                👷 {c.roleWorker}
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  role === 'employer'
                    ? 'bg-[#7C1D1D] text-white border-[#7C1D1D]'
                    : 'bg-amber-50 text-slate-700 border-amber-200'
                }`}
              >
                🏢 {c.roleEmployer}
              </button>
            </div>

            <div className="relative">
              <User size={15} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                required
                placeholder={c.nameLabel}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <Briefcase size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder={c.skillLabel}
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder={c.locationLabel}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <input
              type="password"
              required
              maxLength={4}
              placeholder={c.createPinLabel}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />

            <select
              value={securityQuestion}
              onChange={(e) => setSecurityQuestion(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q.value} value={q.value}>
                  {q[activeLang] || q.en}
                </option>
              ))}
            </select>

            <input
              type="text"
              required
              placeholder={c.secAnswerLabel}
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />

            <button
              type="submit"
              disabled={loading || !selfieDataUrl}
              className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:bg-[#5C1212] disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <CheckCircle2 size={16} />
              <span>{c.registerBtn}</span>
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPinSubmit} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-800">{c.resetTitle}</h2>
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopSpeech();
                  else speakGuide(c.buildResetSpeech(localizedResetQuestion), activeLang);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border cursor-pointer transition ${
                  isSpeaking
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] border-amber-300'
                }`}
              >
                {isSpeaking ? <Square size={12} /> : <Volume2 size={14} />}
                <span>{isSpeaking ? c.stopGuide : c.listenGuide}</span>
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs font-bold text-[#7C1D1D] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <KeyRound size={14} className="shrink-0" />
                <span>{localizedResetQuestion}</span>
              </div>
              <button
                type="button"
                onClick={() => speakGuide(localizedResetQuestion, activeLang)}
                title={c.listenGuide}
                className="p-1.5 rounded-full bg-white hover:bg-amber-100 text-[#7C1D1D] border border-amber-300 shrink-0 cursor-pointer"
              >
                <Volume2 size={13} />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder={c.secAnswerLabel}
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />

            <input
              type="password"
              required
              maxLength={4}
              placeholder={c.newPinLabel}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:bg-[#5C1212] disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <CheckCircle2 size={16} />
              <span>{c.resetBtn}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
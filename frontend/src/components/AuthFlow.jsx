import React, { useState } from 'react';
import { Phone, ShieldCheck, User, Briefcase, ArrowRight, CheckCircle2 } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';
const ACCOUNTS_DB_KEY = 'rm_saved_accounts_v2';

const AUTH_TEXT = {
  bn: {
    appTitle: 'Rojgar Mitra',
    tagline: 'সবার জন্য রোজগার',
    loginTitle: 'ফোন নম্বর দিয়ে লগইন করুন',
    loginSub: 'আগের অ্যাকাউন্ট থাকলে সরাসরি খুলে যাবে',
    phonePlaceholder: '১০ সংখ্যার মোবাইল নম্বর দিন',
    sendOtp: 'OTP পাঠান',
    otpTitle: 'OTP যাচাই করুন',
    otpSub: 'ডেমো OTP: 1234',
    verifyBtn: 'যাচাই করুন ও এগিয়ে যান',
    foundAccount: 'পুরোনো অ্যাকাউন্ট পাওয়া গেছে! সরাসরি লগইন হবে।',
    createProfile: 'আপনার প্রোফাইল তৈরি করুন',
    nameLabel: 'আপনার পুরো নাম *',
    namePh: 'যেমন: রাহুল দাস',
    roleLabel: 'আপনি কী করতে চান?',
    workerOption: 'কাজ খুঁজছি (Worker)',
    employerOption: 'কর্মী খুঁজছি (Employer)',
    skillLabel: 'প্রধান দক্ষতা / কাজের ধরন',
    finishBtn: 'শুরু করুন'
  },
  hi: {
    appTitle: 'Rojgar Mitra',
    tagline: 'सबको रोज़गार',
    loginTitle: 'फ़ोन नंबर से लॉगिन करें',
    loginSub: 'पुराना अकाउंट होने पर सीधे खुल जाएगा',
    phonePlaceholder: '10 अंकों का मोबाइल नंबर लिखें',
    sendOtp: 'OTP भेजें',
    otpTitle: 'OTP सत्यापित करें',
    otpSub: 'डेमो OTP: 1234',
    verifyBtn: 'सत्यापित करें',
    foundAccount: 'पुराना अकाउंट मिल गया है! सीधे लॉगिन होगा।',
    createProfile: 'अपनी प्रोफ़ाइल बनाएं',
    nameLabel: 'आपका पूरा नाम *',
    namePh: 'जैसे: राहुल दास',
    roleLabel: 'आप क्या करना चाहते हैं?',
    workerOption: 'काम चाहिए (Worker)',
    employerOption: 'कर्मचारी चाहिए (Employer)',
    skillLabel: 'मुख्य कौशल / काम',
    finishBtn: 'शुरू करें'
  },
  en: {
    appTitle: 'Rojgar Mitra',
    tagline: 'Sabko Rojgar',
    loginTitle: 'Login with Phone Number',
    loginSub: 'Returning users will log in directly to their saved account',
    phonePlaceholder: 'Enter 10-digit mobile number',
    sendOtp: 'Send OTP',
    otpTitle: 'Verify OTP',
    otpSub: 'Demo OTP: 1234',
    verifyBtn: 'Verify & Continue',
    foundAccount: 'Existing account found! Logging you in directly.',
    createProfile: 'Create Your Profile',
    nameLabel: 'Your Full Name *',
    namePh: 'e.g., Rahul Das',
    roleLabel: 'Select Your Role',
    workerOption: 'Looking for Work (Worker)',
    employerOption: 'Hiring Workers (Employer)',
    skillLabel: 'Primary Skill / Category',
    finishBtn: 'Get Started'
  }
};

function getSavedAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_DB_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveAccountLocally(clean10, userObj) {
  try {
    const all = getSavedAccounts();
    all[clean10] = userObj;
    localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(all));
  } catch {}
}

export default function AuthFlow({ lang = 'bn', language, onComplete, onLogin }) {
  const activeLang = AUTH_TEXT[lang] ? lang : AUTH_TEXT[language] ? language : 'bn';
  const t = AUTH_TEXT[activeLang];

  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('1234');
  const [name, setName] = useState('');
  const [role, setRole] = useState('worker');
  const [skill, setSkill] = useState('ডেলিভারি / ড্রাইভার');
  const [loading, setLoading] = useState(false);

  const clean10 = phone.replace(/[^0-9]/g, '').slice(-10);
  const existingLocalUser = clean10.length === 10 ? getSavedAccounts()[clean10] : null;

  const finishLogin = (userData) => {
    const digits = String(userData.phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (digits.length === 10) {
      saveAccountLocally(digits, userData);
    }
    localStorage.setItem('rojgar_mitra_user_v1', JSON.stringify(userData));
    localStorage.setItem('rm_user', JSON.stringify(userData));
    if (onComplete) onComplete(userData);
    if (onLogin) onLogin(userData);
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (clean10.length < 10) {
      alert('সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন');
      return;
    }
    setStep('otp');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) return;
    setLoading(true);

    // ১. প্রথমে লোকাল সেভ করা অ্যাকাউন্ট চেক করা
    const localMatch = getSavedAccounts()[clean10];
    if (localMatch && localMatch.name) {
      setLoading(false);
      finishLogin(localMatch);
      return;
    }

    // ২. ব্যাকএন্ড সার্ভারে পুরোনো অ্যাকাউন্ট আছে কি না চেক করা
    try {
      const res = await fetch(`${API_BASE}/auth/check-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: clean10 })
      });
      const data = await res.json();
      if (data.exists && data.user) {
        setLoading(false);
        finishLogin(data.user);
        return;
      }
    } catch {
      // Backend offline হলেও সমস্যা নেই
    }

    setLoading(false);
    // একদম নতুন নম্বর হলে তবেই প্রোফাইল তৈরি করতে বলবে
    setStep('profile');
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    const newUserObj = {
      name: name.trim() || 'Rojgar Mitra User',
      phone: `+91 ${clean10}`,
      role,
      skill
    };

    try {
      const res = await fetch(`${API_BASE}/auth/save-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUserObj)
      });
      const data = await res.json();
      if (data.success && data.user) {
        setLoading(false);
        finishLogin(data.user);
        return;
      }
    } catch {
      // Offline fallback
    }

    setLoading(false);
    finishLogin(newUserObj);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-amber-200 rounded-3xl p-7 shadow-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#7C1D1D] text-white font-bold text-2xl flex items-center justify-center mx-auto mb-3 shadow">
            RM
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t.appTitle}</h1>
          <p className="text-sm text-[#8B1E1E] font-medium">{t.tagline}</p>
        </div>

        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{t.loginTitle}</h2>
              <p className="text-xs text-gray-500 mt-0.5">{t.loginSub}</p>
            </div>

            <div className="flex items-center border-2 border-amber-200 focus-within:border-[#7C1D1D] rounded-xl overflow-hidden bg-amber-50/30">
              <span className="px-3.5 py-3 font-bold text-gray-700 bg-amber-100/60 border-r border-amber-200">
                +91
              </span>
              <input
                type="tel"
                required
                maxLength={10}
                placeholder={t.phonePlaceholder}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-3.5 py-3 bg-transparent focus:outline-none font-semibold text-gray-900"
              />
            </div>

            {existingLocalUser && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                <span>
                  {t.foundAccount} ({existingLocalUser.name})
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#7C1D1D] hover:bg-[#601414] text-white font-bold flex items-center justify-center gap-2 transition"
            >
              <Phone size={18} /> {t.sendOtp}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{t.otpTitle}</h2>
              <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                +91 {clean10} • {t.otpSub}
              </p>
            </div>

            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full text-center tracking-[0.5em] text-xl font-bold border-2 border-amber-200 focus:border-[#7C1D1D] rounded-xl py-3 focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#7C1D1D] hover:bg-[#601414] text-white font-bold flex items-center justify-center gap-2 transition"
            >
              <ShieldCheck size={18} /> {loading ? '...' : t.verifyBtn}
            </button>
          </form>
        )}

        {step === 'profile' && (
          <form onSubmit={handleCreateProfile} className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{t.createProfile}</h2>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {t.nameLabel}
              </label>
              <div className="flex items-center border border-gray-300 rounded-xl px-3">
                <User size={18} className="text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder={t.namePh}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-2.5 py-2.5 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                {t.roleLabel}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('worker')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    role === 'worker'
                      ? 'bg-[#7C1D1D] text-white border-[#7C1D1D]'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  <CheckCircle2 size={14} /> {t.workerOption}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    role === 'employer'
                      ? 'bg-[#7C1D1D] text-white border-[#7C1D1D]'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  <Briefcase size={14} /> {t.employerOption}
                </button>
              </div>
            </div>

            {role === 'worker' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {t.skillLabel}
                </label>
                <select
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:border-[#7C1D1D]"
                >
                  <option value="ডেলিভারি / ড্রাইভার">ডেলিভারি / ড্রাইভার</option>
                  <option value="নির্মাণ হেল্পার ও লোডার">নির্মাণ হেল্পার ও লোডার</option>
                  <option value="ইলেকট্রিশিয়ান ও প্লাম্বার">ইলেকট্রিশিয়ান ও প্লাম্বার</option>
                  <option value="সিকিউরিটি গার্ড">সিকিউরিটি গার্ড</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#7C1D1D] hover:bg-[#601414] text-white font-bold flex items-center justify-center gap-2 transition"
            >
              {t.finishBtn} <ArrowRight size={18} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
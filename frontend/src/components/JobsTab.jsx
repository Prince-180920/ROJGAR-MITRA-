import React, { useState, useEffect, useCallback } from 'react';
import {
  MapPin,
  Clock,
  Star,
  CheckCircle2,
  Phone,
  Plus,
  ArrowRight,
  ArrowLeft,
  X,
  MessageCircle,
  Navigation,
  Users
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export function getActiveUser(userProp) {
  if (userProp && (userProp.name || userProp.phone)) return userProp;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes('user')) {
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        if (parsed?.name || parsed?.phone) return parsed;
      } catch {
        // ignore
      }
    }
  }
  return null;
}

export function getActiveUserPhone(userProp) {
  const u = getActiveUser(userProp);
  if (u?.phone) {
    const digits = String(u.phone).replace(/[^0-9]/g, '');
    return digits.slice(-10) || 'guest';
  }
  return 'guest';
}

const UI_TEXT = {
  bn: {
    nearbyJobs: 'কাছাকাছি যাচাইকৃত কাজ',
    postJobBtn: 'কাজ দিন',
    verified: 'যাচাইকৃত',
    appliedBadge: 'আবেদন হয়েছে ✓',
    appliedComplete: 'আবেদন সম্পন্ন হয়েছে ✓',
    applyNow: 'এখনই আবেদন করুন',
    callOwner: 'মালিককে কল করুন',
    back: 'ফিরে যান',
    rating: 'রেটিং',
    reqTitle: 'প্রয়োজনীয় যোগ্যতা ও সুবিধা:',
    nearLocation: 'আপনার বর্তমান অবস্থান থেকে দূরত্ব দেখতে ক্লিক করুন ↗',
    loading: 'কাজ লোড হচ্ছে...',
    applicantsCount: 'জন আবেদন করেছেন',
    applicantsTitle: 'যাঁরা এই কাজে আবেদন করেছেন:',
    callWorker: 'কল করুন',
    postModalTitle: 'নতুন কাজ পোস্ট করুন',
    jobTitleLabel: 'কাজের নাম *',
    jobTitlePh: 'যেমন: রাজমিস্ত্রি হেল্পার / ডেলিভারি বয়',
    companyLabel: 'কোম্পানি বা মালিকের নাম',
    companyPh: 'যেমন: মা তারা এন্টারপ্রাইজ',
    locationLabel: 'কাজের ঠিকানা *',
    locationPh: 'যেমন: রাজারহাট, কলকাতা',
    wageLabel: 'মজুরি *',
    wagePh: 'যেমন: ₹৭০০ / দিন',
    phoneLabel: 'যোগাযোগের ফোন নম্বর *',
    publishBtn: 'কাজটি প্রকাশ করুন',
    defaultReqs: [
      'সুস্থ ও কর্মঠ হতে হবে',
      'আধার কার্ড বা পরিচয়পত্র থাকতে হবে',
      'কাজের জায়গায় সুরক্ষা ও খাবার সুবিধা রয়েছে',
      'কাজ শেষে দৈনিক/মাসিক সঠিক মজুরির নিশ্চয়তা'
    ]
  },
  hi: {
    nearbyJobs: 'नज़दीकी सत्यापित काम',
    postJobBtn: 'काम दें',
    verified: 'सत्यापित',
    appliedBadge: 'आवेदन हो गया ✓',
    appliedComplete: 'आवेदन पूरा हुआ ✓',
    applyNow: 'अभी आवेदन करें',
    callOwner: 'मालिक को कॉल करें',
    back: 'वापस जाएं',
    rating: 'रेटिंग',
    reqTitle: 'आवश्यक योग्यता और सुविधाएं:',
    nearLocation: 'अपनी वर्तमान लोकेशन से दूरी देखने के लिए क्लिक करें ↗',
    loading: 'काम लोड हो रहा है...',
    applicantsCount: 'लोगों ने आवेदन किया है',
    applicantsTitle: 'इस काम के आवेदक:',
    callWorker: 'कॉल करें',
    postModalTitle: 'नया काम पोस्ट करें',
    jobTitleLabel: 'काम का नाम *',
    jobTitlePh: 'जैसे: राजमिस्त्री हेल्पर / डिलीवरी बॉय',
    companyLabel: 'कंपनी या मालिक का नाम',
    companyPh: 'जैसे: मां तारा एंटरप्राइज',
    locationLabel: 'काम का पता *',
    locationPh: 'जैसे: राजारहाट, कोलकाता',
    wageLabel: 'मजदूरी *',
    wagePh: 'जैसे: ₹700 / दिन',
    phoneLabel: 'संपर्क फ़ोन नंबर *',
    publishBtn: 'काम प्रकाशित करें',
    defaultReqs: [
      'स्वस्थ और मेहनती होना चाहिए',
      'आधार कार्ड या पहचान पत्र होना चाहिए',
      'कार्यस्थल पर सुरक्षा और भोजन की सुविधा उपलब्ध है',
      'काम के बाद समय पर सही मजदूरी की गारंटी'
    ]
  },
  en: {
    nearbyJobs: 'Nearby Verified Jobs',
    postJobBtn: 'Post a Job',
    verified: 'Verified',
    appliedBadge: 'Applied ✓',
    appliedComplete: 'Application Submitted ✓',
    applyNow: 'Apply Now',
    callOwner: 'Call Employer',
    back: 'Go Back',
    rating: 'Rating',
    reqTitle: 'Requirements & Benefits:',
    nearLocation: 'Tap to check distance & route on Google Maps ↗',
    loading: 'Loading jobs...',
    applicantsCount: 'Applicants',
    applicantsTitle: 'Workers who applied for this job:',
    callWorker: 'Call',
    postModalTitle: 'Post a New Job',
    jobTitleLabel: 'Job Title *',
    jobTitlePh: 'e.g., Construction Helper / Delivery Rider',
    companyLabel: 'Company or Employer Name',
    companyPh: 'e.g., Maa Tara Enterprise',
    locationLabel: 'Work Location *',
    locationPh: 'e.g., Rajarhat, Kolkata',
    wageLabel: 'Wage / Salary *',
    wagePh: 'e.g., ₹700 / day',
    phoneLabel: 'Contact Phone Number *',
    publishBtn: 'Publish Job',
    defaultReqs: [
      'Must be physically fit and hardworking',
      'Must have Aadhaar card or valid ID proof',
      'Workplace safety and meal support available',
      'Timely daily or monthly wage assurance'
    ]
  }
};

export default function JobsTab({ lang = 'bn', language, user, currentUser }) {
  const activeLang = UI_TEXT[lang] ? lang : UI_TEXT[language] ? language : 'bn';
  const t = UI_TEXT[activeLang];

  const userProp = getActiveUser(user || currentUser);
  const phoneKey = getActiveUserPhone(userProp);
  const storageKey = `rm_applied_list_${phoneKey}`;

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedList, setAppliedList] = useState([]);
  const [showPostModal, setShowPostModal] = useState(false);
  const [applicantsModalJob, setApplicantsModalJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    wage: '',
    timing: '9:00 AM – 6:00 PM',
    phone: ''
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setAppliedList(Array.isArray(saved) ? saved : []);
    } catch {
      setAppliedList([]);
    }
  }, [storageKey]);

  const getText = (val) => {
    if (!val) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (typeof val === 'object') {
      return val[activeLang] || val.en || val.bn || val.hi || '';
    }
    return '';
  };

  const handleOpenGoogleMaps = (destinationText) => {
    const encodedDest = encodeURIComponent(destinationText || 'Kolkata');
    const fallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedDest}&travelmode=driving`;

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const exactUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodedDest}&travelmode=driving`;
          window.open(exactUrl, '_blank', 'noopener,noreferrer');
        },
        () => {
          window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
        },
        { timeout: 5000 }
      );
    } else {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      if (!res.ok) throw new Error('Backend error');
      const data = await res.json();
      if (Array.isArray(data)) {
        setJobs(data);
        localStorage.setItem('rm_jobs_cache', JSON.stringify(data));
      }
    } catch {
      const cached = JSON.parse(localStorage.getItem('rm_jobs_cache') || '[]');
      if (Array.isArray(cached) && cached.length > 0) setJobs(cached);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 3000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  const handlePostJob = async (e) => {
    e.preventDefault();
    const loggedInDigits = phoneKey !== 'guest' ? phoneKey : String(newJob.phone).replace(/[^0-9]/g, '').slice(-10);

    try {
      const res = await fetch(`${API_BASE}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newJob,
          company: newJob.company || userProp?.name || 'Verified Employer',
          ownerPhone: loggedInDigits
        })
      });
      const data = await res.json();
      if (data.success && data.job) {
        setJobs((prev) => [data.job, ...prev]);
      }
    } catch {
      alert('Backend server (port 5000) চালু নেই! টার্মিনালে node server.js চালান।');
    }

    window.dispatchEvent(new Event('rm_jobs_updated'));
    setShowPostModal(false);
    setNewJob({
      title: '',
      company: '',
      location: '',
      wage: '',
      timing: '9:00 AM – 6:00 PM',
      phone: ''
    });
  };

  const handleApply = async (jobObj) => {
    const alreadyExists = appliedList.some((item) => item.id === jobObj.id);
    if (alreadyExists) return;

    const applicantInfo = {
      workerName: userProp?.name || 'নিবন্ধিত কর্মী',
      workerPhone: userProp?.phone || phoneKey,
      workerSkill: userProp?.skill || 'কর্মী'
    };

    const updatedList = [jobObj, ...appliedList];
    setAppliedList(updatedList);
    localStorage.setItem(storageKey, JSON.stringify(updatedList));
    window.dispatchEvent(new Event('rm_jobs_updated'));

    try {
      const res = await fetch(`${API_BASE}/jobs/${jobObj.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicantInfo)
      });
      const data = await res.json();
      if (data.success && data.job) {
        setJobs((prev) => prev.map((j) => (j.id === jobObj.id ? data.job : j)));
        setSelectedJob(data.job);
      }
    } catch {
      alert('Backend server (port 5000) চালু নেই! টার্মিনালে node server.js চালান।');
    }
  };

  const isJobApplied = (id) => appliedList.some((item) => item.id === id);

  if (selectedJob) {
    const liveSelected = jobs.find((j) => j.id === selectedJob.id) || selectedJob;
    const isApplied = isJobApplied(liveSelected.id);
    const phoneStr = getText(liveSelected.phone) || '+919830011122';
    const cleanPhone = phoneStr.replace(/[^0-9]/g, '');
    const destinationText = getText(liveSelected.location);
    const applicants = Array.isArray(liveSelected.appliedUsers) ? liveSelected.appliedUsers : [];
    const waMessage = encodeURIComponent(
      activeLang === 'en'
        ? `Hello, I want to apply for "${getText(liveSelected.title)}" via Rojgar Mitra app.`
        : `নমস্কার, আমি Rojgar Mitra অ্যাপ থেকে "${getText(liveSelected.title)}" কাজটির জন্য আবেদন করতে চাই।`
    );

    return (
      <div className="max-w-2xl mx-auto p-4 pb-32 bg-[#FFFDF9] min-h-screen">
        <button
          onClick={() => setSelectedJob(null)}
          className="mb-4 flex items-center gap-2 text-[#7C1D1D] font-semibold hover:underline"
        >
          <ArrowLeft size={18} /> {t.back}
        </button>

        <div className="bg-white border border-amber-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex justify-between items-start gap-2">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{getText(liveSelected.title)}</h2>
              <p className="text-gray-500 font-medium mt-1">
                {getText(liveSelected.company) || 'Verified Employer'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 size={14} /> {t.verified}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            <div className="border border-amber-200 bg-amber-50/40 rounded-xl px-4 py-2.5 text-[#8B1E1E] font-bold">
              {getText(liveSelected.wage)}
            </div>
            <div className="border border-amber-200 bg-amber-50/40 rounded-xl px-4 py-2.5 text-gray-700 flex items-center gap-2">
              <MapPin size={16} className="text-[#8B1E1E] shrink-0" />
              <span className="truncate">{destinationText}</span>
            </div>
            <div className="border border-amber-200 bg-amber-50/40 rounded-xl px-4 py-2.5 text-gray-700 flex items-center gap-2">
              <Clock size={16} className="text-amber-600 shrink-0" />
              <span>{getText(liveSelected.timing) || '8:00 AM – 6:00 PM'}</span>
            </div>
            <div className="border border-amber-200 bg-amber-50/40 rounded-xl px-4 py-2.5 text-gray-700 flex items-center gap-2">
              <Star size={16} className="text-amber-500 fill-amber-500 shrink-0" />
              <span>{getText(liveSelected.rating) || '4.8'} {t.rating}</span>
            </div>
          </div>

          {applicants.length > 0 && (
            <div className="mt-6 bg-amber-50/70 border border-amber-200 rounded-xl p-4">
              <h4 className="font-bold text-[#7C1D1D] text-sm flex items-center gap-1.5 mb-3">
                <Users size={16} /> {t.applicantsTitle} ({applicants.length})
              </h4>
              <div className="space-y-2">
                {applicants.map((appUser, i) => (
                  <div
                    key={i}
                    className="bg-white border border-amber-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{appUser.workerName}</p>
                      <p className="text-xs text-gray-500">
                        {appUser.workerSkill} • {appUser.workerPhone}
                      </p>
                    </div>
                    <a
                      href={`tel:${appUser.workerPhone}`}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Phone size={12} /> {t.callWorker}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 className="font-bold text-gray-900 mt-6 mb-3 text-lg">{t.reqTitle}</h3>
          <ul className="space-y-2.5">
            {t.defaultReqs.map((req, idx) => (
              <li key={idx} className="flex items-center gap-2.5 text-gray-700">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => handleOpenGoogleMaps(destinationText)}
          className="w-full bg-gradient-to-r from-emerald-50 via-amber-50 to-orange-50 hover:from-emerald-100/80 hover:to-amber-100/80 border border-amber-200 hover:border-[#7C1D1D] rounded-2xl p-6 text-center mb-6 transition cursor-pointer group shadow-sm"
        >
          <div className="w-12 h-12 rounded-full bg-[#7C1D1D] group-hover:scale-110 text-white flex items-center justify-center mx-auto mb-3 shadow transition">
            <Navigation size={22} />
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white px-4 py-2 rounded-full border border-amber-200 text-sm font-semibold text-[#7C1D1D] shadow-xs">
            <span>📍 {destinationText} • {t.nearLocation}</span>
          </div>
        </button>

        <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-md flex flex-wrap sm:flex-nowrap gap-3">
          <a
            href={`tel:${phoneStr}`}
            className="flex-1 py-3 px-4 rounded-xl border-2 border-[#7C1D1D] text-[#7C1D1D] font-bold flex items-center justify-center gap-2 hover:bg-red-50 transition"
          >
            <Phone size={18} /> {t.callOwner}
          </a>

          <a
            href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="py-3 px-4 rounded-xl bg-green-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-green-700 transition"
          >
            <MessageCircle size={18} /> WhatsApp
          </a>

          <button
            onClick={() => !isApplied && handleApply(liveSelected)}
            disabled={isApplied}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition ${
              isApplied
                ? 'bg-emerald-600 cursor-default'
                : 'bg-[#7C1D1D] hover:bg-[#601414]'
            }`}
          >
            {isApplied ? t.appliedComplete : t.applyNow}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-28 bg-[#FFFDF9] min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{t.nearbyJobs}</h2>
        <button
          onClick={() => setShowPostModal(true)}
          className="bg-[#7C1D1D] hover:bg-[#601414] text-white px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 shadow-sm transition"
        >
          <Plus size={18} /> {t.postJobBtn}
        </button>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-10">{t.loading}</p>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const isApplied = isJobApplied(job.id);
            const applicants = Array.isArray(job.appliedUsers) ? job.appliedUsers : [];

            return (
              <div
                key={job.id}
                className="bg-white border border-amber-200 rounded-2xl p-5 flex items-center justify-between gap-4 shadow-sm hover:border-[#7C1D1D]/40 transition"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-gray-900">{getText(job.title)}</h3>
                    {job.verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 size={12} /> {t.verified}
                      </span>
                    )}
                    {applicants.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setApplicantsModalJob(job)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-[#7C1D1D] border border-amber-300 hover:bg-amber-200 transition"
                      >
                        <Users size={12} /> {applicants.length} {t.applicantsCount}
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1.5 flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#8B1E1E]" />
                    <span>{getText(job.location)}</span>
                    <span>•</span>
                    <span className="font-bold text-[#8B1E1E]">{getText(job.wage)}</span>
                  </p>
                </div>

                {isApplied ? (
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-sm shrink-0"
                  >
                    {t.appliedBadge}
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="px-5 py-2.5 rounded-full bg-[#7C1D1D] hover:bg-[#601414] text-white font-semibold flex items-center gap-1.5 shrink-0 transition"
                  >
                    Go <ArrowRight size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {applicantsModalJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{t.applicantsTitle}</h3>
                <p className="text-xs text-gray-500">{getText(applicantsModalJob.title)}</p>
              </div>
              <button
                onClick={() => setApplicantsModalJob(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {(applicantsModalJob.appliedUsers || []).map((appUser, idx) => (
                <div
                  key={idx}
                  className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{appUser.workerName}</p>
                    <p className="text-xs text-gray-600">
                      {appUser.workerSkill} • {appUser.workerPhone}
                    </p>
                  </div>
                  <a
                    href={`tel:${appUser.workerPhone}`}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <Phone size={12} /> {t.callWorker}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showPostModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">{t.postModalTitle}</h3>
              <button onClick={() => setShowPostModal(false)} className="text-gray-500 hover:text-gray-800">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handlePostJob} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.jobTitleLabel}</label>
                <input
                  type="text"
                  required
                  placeholder={t.jobTitlePh}
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.companyLabel}</label>
                <input
                  type="text"
                  placeholder={t.companyPh}
                  value={newJob.company}
                  onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.locationLabel}</label>
                <input
                  type="text"
                  required
                  placeholder={t.locationPh}
                  value={newJob.location}
                  onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{t.wageLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.wagePh}
                    value={newJob.wage}
                    onChange={(e) => setNewJob({ ...newJob, wage: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{t.phoneLabel}</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g., 9830012345"
                    value={newJob.phone}
                    onChange={(e) => setNewJob({ ...newJob, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#7C1D1D] hover:bg-[#601414] text-white font-bold py-3 rounded-xl mt-2 transition"
              >
                {t.publishBtn}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
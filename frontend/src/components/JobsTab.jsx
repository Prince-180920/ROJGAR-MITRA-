import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  CheckCircle2,
  Volume2,
  Square,
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Phone,
  Building2,
  Briefcase,
  Trash2,
  Sparkles,
  Users,
  ExternalLink
} from 'lucide-react';

export function getActiveUser() {
  try {
    return JSON.parse(localStorage.getItem('rojgar_mitra_user_v1') || 'null');
  } catch {
    return null;
  }
}

export function getActiveUserPhone() {
  const user = getActiveUser();
  return user?.phone ? String(user.phone).trim() : '';
}

function resolveLocalizedValue(val, lang = 'en') {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  if (typeof val === 'object') {
    const picked = val[lang] ?? val.en ?? val.bn ?? val.hi ?? '';
    if (typeof picked === 'object') {
      return resolveLocalizedValue(picked, lang);
    }
    return String(picked);
  }
  return String(val);
}

const COPY = {
  bn: {
    heading: 'কাছাকাছি যাচাইকৃত কাজ',
    backAllJobs: 'সব কাজে ফিরে যান',
    listenAllBtn: 'AI কাজ শুনুন',
    stopBtn: 'থামান',
    postBtn: '+ কাজ পোস্ট করুন',
    searchPlaceholder: 'কাজ বা এলাকার নাম খুঁজুন...',
    verified: 'Verified',
    goBtn: 'দেখুন →',
    jobDetailsTitle: 'কাজের বিস্তারিত তথ্য (Job Details)',
    applied: 'আবেদন করা হয়েছে ✓',
    applyNow: 'এখনই আবেদন করুন',
    listenJob: 'কাজটি শুনুন',
    openGoogleMap: 'Google Maps-এ দেখুন',
    callEmployer: 'কল করুন',
    applicants: 'আবেদনকারী',
    noJobs: 'এই মুহূর্তে কোনো কাজ পাওয়া যায়নি।',
    deleteConfirm: 'আপনি কি নিশ্চিত যে এই কাজটি ডিলিট করতে চান?',
    categories: [
      { id: 'all', label: 'সব কাজ' },
      { id: 'construction', label: 'নির্মাণ' },
      { id: 'electrician', label: 'ইলেকট্রিশিয়ান' },
      { id: 'delivery', label: 'ডেলিভারি' },
      { id: 'security', label: 'সিকিউরিটি' }
    ],
    postModalTitle: 'নতুন কাজ পোস্ট করুন',
    titlePlaceholder: 'কাজের নাম (যেমন: ডেলিভারি পার্টনার / হেল্পার)',
    companyPlaceholder: 'কোম্পানি বা মালিকের নাম',
    locationPlaceholder: 'এলাকা (যেমন: সল্টলেক, কলকাতা)',
    wagePlaceholder: 'মজুরি (যেমন: ₹650 / দিন)',
    phonePlaceholder: 'যোগাযোগের ফোন নম্বর',
    descPlaceholder: 'কাজের বিবরণ লিখুন...',
    submitPost: 'কাজ প্রকাশ করুন',
    posting: 'পোস্ট হচ্ছে...'
  },
  hi: {
    heading: 'नज़दीकी सत्यापित काम',
    backAllJobs: 'सभी काम पर वापस जाएं',
    listenAllBtn: 'AI काम सुनें',
    stopBtn: 'रोकें',
    postBtn: '+ काम पोस्ट करें',
    searchPlaceholder: 'काम या इलाके का नाम खोजें...',
    verified: 'Verified',
    goBtn: 'देखें →',
    jobDetailsTitle: 'काम का पूरा विवरण (Job Details)',
    applied: 'आवेदन किया गया ✓',
    applyNow: 'अभी आवेदन करें',
    listenJob: 'काम सुनें',
    openGoogleMap: 'Google Maps पर देखें',
    callEmployer: 'कॉल करें',
    applicants: 'आवेदक',
    noJobs: 'अभी कोई काम उपलब्ध नहीं है।',
    deleteConfirm: 'क्या आप वाकई इस काम को डिलीट करना चाहते हैं?',
    categories: [
      { id: 'all', label: 'सभी काम' },
      { id: 'construction', label: 'निर्माण' },
      { id: 'electrician', label: 'इलेक्ट्रीशियन' },
      { id: 'delivery', label: 'डिलीवरी' },
      { id: 'security', label: 'सुरक्षा' }
    ],
    postModalTitle: 'नया काम पोस्ट करें',
    titlePlaceholder: 'काम का नाम (जैसे: डिलीवरी पार्टनर / हेल्पर)',
    companyPlaceholder: 'कंपनी या मालिक का नाम',
    locationPlaceholder: 'इलाका (जैसे: सॉल्ट लेक, कोलकाता)',
    wagePlaceholder: 'मज़दूरी (जैसे: ₹650 / दिन)',
    phonePlaceholder: 'संपर्क फ़ोन नंबर',
    descPlaceholder: 'काम का विवरण लिखें...',
    submitPost: 'काम प्रकाशित करें',
    posting: 'पोस्ट हो रहा है...'
  },
  en: {
    heading: 'Nearby Verified Jobs',
    backAllJobs: 'Back to All Jobs',
    listenAllBtn: 'AI Listen Jobs',
    stopBtn: 'Stop',
    postBtn: '+ Post Job',
    searchPlaceholder: 'Search skill or location (e.g. helper, electrician, delivery)...',
    verified: 'Verified',
    goBtn: 'Go →',
    jobDetailsTitle: 'Job Details',
    applied: 'Applied ✓',
    applyNow: 'Apply Now',
    listenJob: 'Listen Job Details',
    openGoogleMap: 'Open in Google Maps',
    callEmployer: 'Call',
    applicants: 'Applicants',
    noJobs: 'No matching jobs found right now.',
    deleteConfirm: 'Are you sure you want to delete this job posting?',
    categories: [
      { id: 'all', label: 'All Jobs' },
      { id: 'construction', label: 'Construction' },
      { id: 'electrician', label: 'Electrician' },
      { id: 'delivery', label: 'Delivery' },
      { id: 'security', label: 'Security' }
    ],
    postModalTitle: 'Post a New Job',
    titlePlaceholder: 'Job Title (e.g. Helper Partner, Delivery)',
    companyPlaceholder: 'Company / Employer Name',
    locationPlaceholder: 'Location (e.g. Murshidabad, Salt Lake)',
    wagePlaceholder: 'Daily Wage (e.g. ₹650 / day)',
    phonePlaceholder: 'Contact Phone Number',
    descPlaceholder: 'Work timings & job details...',
    submitPost: 'Publish Job',
    posting: 'Posting...'
  }
};

export default function JobsTab({
  jobs = [],
  setJobs,
  user,
  lang = 'en',
  searchQuery = '',
  setSearchQuery,
  onJobsUpdated
}) {
  const c = COPY[lang] || COPY.en;
  const activeUser = user || getActiveUser();

  const [localJobs, setLocalJobs] = useState(Array.isArray(jobs) ? jobs : []);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const audioRef = useRef(null);
  const speakSessionRef = useRef(0);

  useEffect(() => {
    setLocalJobs(Array.isArray(jobs) ? jobs : []);
  }, [jobs]);

  const syncJobs = (updater) => {
    setLocalJobs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (setJobs) setJobs(next);
      return next;
    });
  };

  const [postForm, setPostForm] = useState({
    title: '',
    company: resolveLocalizedValue(activeUser?.name, lang),
    location: resolveLocalizedValue(activeUser?.location, lang),
    wage: '₹650 / day',
    phone: resolveLocalizedValue(activeUser?.phone, lang) || '+919830011223',
    category: 'construction',
    description: ''
  });

  const cleanPhone10 = String(activeUser?.phone || '').replace(/\D/g, '').slice(-10);

  const stopAllSpeech = () => {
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

  useEffect(() => {
    stopAllSpeech();
    return () => stopAllSpeech();
  }, [lang]);

  const getLocalized = (val) => resolveLocalizedValue(val, lang);

  const formatWageForSpeech = (rawWage, targetLang) => {
    const w = String(rawWage || '');
    if (targetLang === 'bn') {
      return w
        .replace(/₹/g, '')
        .replace(/\/\s*day/gi, ' টাকা প্রতিদিন')
        .replace(/\/\s*দিন/gi, ' টাকা প্রতিদিন')
        .replace(/\/\s*month/gi, ' টাকা প্রতি মাস')
        .replace(/\/\s*মাস/gi, ' টাকা প্রতি মাস')
        .replace(/\//g, ' প্রতি ');
    }
    if (targetLang === 'hi') {
      return w
        .replace(/₹/g, '')
        .replace(/\/\s*day/gi, ' रुपये प्रति दिन')
        .replace(/\/\s*दिन/gi, ' रुपये प्रति दिन')
        .replace(/\/\s*month/gi, ' रुपये प्रति महीना')
        .replace(/\/\s*महीना/gi, ' रुपये प्रति महीना')
        .replace(/\//g, ' प्रति ');
    }
    return w
      .replace(/₹/g, '')
      .replace(/\/\s*day/gi, ' rupees per day')
      .replace(/\/\s*month/gi, ' rupees per month')
      .replace(/\//g, ' per ');
  };

  const speakText = (text, targetLang = lang) => {
    const cleanText = resolveLocalizedValue(text, targetLang);
    if (!cleanText) return;
    stopAllSpeech();

    const sessionId = speakSessionRef.current;
    const chunks = cleanText
      .split(/(?<=[।.?!])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (chunks.length === 0) return;
    setIsSpeaking(true);

    const playChunk = (index) => {
      if (speakSessionRef.current !== sessionId || index >= chunks.length) {
        if (speakSessionRef.current === sessionId) setIsSpeaking(false);
        return;
      }

      const chunk = chunks[index].slice(0, 180);
      const url = `/api/tts?tl=${targetLang}&q=${encodeURIComponent(chunk)}`;
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => playChunk(index + 1);
      audio.onerror = () => {
        if (speakSessionRef.current !== sessionId) return;
        try {
          const utter = new SpeechSynthesisUtterance(chunk);
          utter.lang =
            targetLang === 'bn' ? 'bn-IN' : targetLang === 'hi' ? 'hi-IN' : 'en-IN';
          utter.rate = 0.95;
          utter.onend = () => playChunk(index + 1);
          utter.onerror = () => setIsSpeaking(false);
          window.speechSynthesis?.speak(utter);
        } catch {
          setIsSpeaking(false);
        }
      };

      audio.play().catch(() => {
        if (speakSessionRef.current === sessionId) setIsSpeaking(false);
      });
    };

    playChunk(0);
  };

  const handleSpeakSingleJob = (job) => {
    const title = getLocalized(job.title);
    const loc = getLocalized(job.location);
    const wage = formatWageForSpeech(getLocalized(job.wage), lang);
    const company = getLocalized(job.company);

    const sentence =
      lang === 'bn'
        ? `কাজ: ${title}। স্থান: ${loc}। মজুরি: ${wage}। ${
            company ? `নিয়োগকর্তা: ${company}।` : ''
          } বিস্তারিত দেখতে দেখুন বাটনে চাপ দিন।`
        : lang === 'hi'
        ? `काम: ${title}। जगह: ${loc}। मज़दूरी: ${wage}। ${
            company ? `नियोक्ता: ${company}।` : ''
          } पूरी जानकारी के लिए देखें बटन दबाएं।`
        : `Job: ${title}. Location: ${loc}. Wage: ${wage}. ${
            company ? `Employer: ${company}.` : ''
          } Tap Go to view job details and map.`;

    speakText(sentence, lang);
  };

  const handleAiListenAll = async () => {
    if (isSpeaking) {
      stopAllSpeech();
      return;
    }

    const fallbackSummary = filteredJobs
      .slice(0, 5)
      .map((j, idx) => {
        const title = getLocalized(j.title);
        const loc = getLocalized(j.location);
        const wage = formatWageForSpeech(getLocalized(j.wage), lang);
        if (lang === 'bn') return `কাজ ${idx + 1}: ${title}, জায়গা ${loc}, মজুরি ${wage}।`;
        if (lang === 'hi') return `काम ${idx + 1}: ${title}, जगह ${loc}, मज़दूरी ${wage}।`;
        return `Job ${idx + 1}: ${title} at ${loc}, wage ${wage}.`;
      })
      .join(' ');

    speakText(fallbackSummary, lang);
  };

  const filteredJobs = localJobs.filter((job) => {
    const titleStr = resolveLocalizedValue(job?.title, lang).toLowerCase();
    const locStr = resolveLocalizedValue(job?.location, lang).toLowerCase();
    const catStr = resolveLocalizedValue(job?.category, lang).toLowerCase();

    const matchesCat =
      selectedCategory === 'all' ||
      catStr.includes(selectedCategory) ||
      titleStr.includes(selectedCategory);

    const q = resolveLocalizedValue(searchQuery, lang).toLowerCase().trim();
    const matchesSearch = !q || titleStr.includes(q) || locStr.includes(q);

    return matchesCat && matchesSearch;
  });

  const isFiltered =
    Boolean(resolveLocalizedValue(searchQuery, lang).trim()) || selectedCategory !== 'all';

  const handleResetAllJobs = () => {
    stopAllSpeech();
    setSelectedCategory('all');
    if (setSearchQuery) setSearchQuery('');
  };

  const hasUserApplied = (job) => {
    if (!Array.isArray(job?.appliedUsers) || !cleanPhone10) return false;
    return job.appliedUsers.some(
      (u) => String(u?.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone10
    );
  };

  const handleApplyJob = async (job) => {
    if (!job || hasUserApplied(job)) return;
    const jobId = resolveLocalizedValue(job.id || job._id, 'en');
    const applicant = {
      name: resolveLocalizedValue(activeUser?.name, lang) || 'Worker',
      phone: resolveLocalizedValue(activeUser?.phone, 'en') || '',
      skill: resolveLocalizedValue(activeUser?.skill, lang) || 'General Worker',
      appliedAt: new Date().toLocaleDateString()
    };

    syncJobs((list) =>
      list.map((j) =>
        String(resolveLocalizedValue(j.id || j._id, 'en')) === String(jobId)
          ? { ...j, appliedUsers: [...(j.appliedUsers || []), applicant] }
          : j
      )
    );
    setSelectedJob((prev) =>
      prev && String(resolveLocalizedValue(prev.id || prev._id, 'en')) === String(jobId)
        ? { ...prev, appliedUsers: [...(prev.appliedUsers || []), applicant] }
        : prev
    );

    try {
      await fetch(`/api/jobs/${encodeURIComponent(jobId)}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicant)
      });
      if (onJobsUpdated) onJobsUpdated();
    } catch {}
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.location.trim() || isPosting) return;

    setIsPosting(true);
    const tempId = Date.now();
    const payload = {
      id: tempId,
      title: postForm.title.trim(),
      company:
        String(postForm.company || '').trim() ||
        resolveLocalizedValue(activeUser?.name, lang) ||
        'Verified Employer',
      location: postForm.location.trim(),
      wage: String(postForm.wage || '₹650 / day').trim(),
      phone: String(postForm.phone || activeUser?.phone || '').trim(),
      category: postForm.category || 'construction',
      description: String(postForm.description || '').trim(),
      ownerPhone: resolveLocalizedValue(activeUser?.phone, 'en') || '',
      appliedUsers: []
    };

    syncJobs((prev) => [payload, ...prev]);
    setShowPostModal(false);
    setPostForm({
      title: '',
      company: resolveLocalizedValue(activeUser?.name, lang),
      location: resolveLocalizedValue(activeUser?.location, lang),
      wage: '₹650 / day',
      phone: resolveLocalizedValue(activeUser?.phone, lang) || '+919830011223',
      category: 'construction',
      description: ''
    });

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        const savedJob = data?.job || data;
        if (savedJob && typeof savedJob === 'object') {
          syncJobs((prev) =>
            prev.map((item) =>
              String(item.id) === String(tempId) ? { ...payload, ...savedJob } : item
            )
          );
        }
        window.dispatchEvent(new Event('rm_jobs_updated'));
        if (onJobsUpdated) onJobsUpdated();
      }
    } catch (err) {
      console.error('Job post sync error:', err);
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeleteJob = async (e, job) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const targetId = resolveLocalizedValue(job.id ?? job._id, 'en');
    if (!window.confirm(c.deleteConfirm)) return;

    syncJobs((prev) =>
      prev.filter(
        (j) =>
          String(resolveLocalizedValue(j.id ?? '', 'en')) !== String(targetId) &&
          String(resolveLocalizedValue(j._id ?? '', 'en')) !== String(targetId)
      )
    );
    if (
      selectedJob &&
      (String(resolveLocalizedValue(selectedJob.id ?? '', 'en')) === String(targetId) ||
        String(resolveLocalizedValue(selectedJob._id ?? '', 'en')) === String(targetId))
    ) {
      setSelectedJob(null);
    }

    try {
      await fetch(`/api/jobs/${encodeURIComponent(targetId)}`, {
        method: 'DELETE'
      });
      window.dispatchEvent(new Event('rm_jobs_updated'));
      if (onJobsUpdated) onJobsUpdated();
    } catch (err) {
      console.error('Delete job error:', err);
    }
  };

  return (
    <section className="space-y-4">
      {isFiltered && (
        <div className="flex items-center justify-between bg-amber-50/90 border border-amber-300 rounded-2xl px-4 py-2.5">
          <button
            type="button"
            onClick={handleResetAllJobs}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold shadow-xs transition active:scale-95 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>{c.backAllJobs}</span>
          </button>

          {resolveLocalizedValue(searchQuery, lang) &&
            resolveLocalizedValue(searchQuery, lang) !== '__NO_MATCH__' && (
              <span className="text-xs font-bold text-slate-600">
                Filter:{' '}
                <strong className="text-[#7C1D1D]">
                  {resolveLocalizedValue(searchQuery, lang)}
                </strong>
              </span>
            )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {c.heading}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAiListenAll}
            className={`px-3.5 py-2 rounded-full border text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer transition ${
              isSpeaking
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] border-amber-300'
            }`}
          >
            {isSpeaking ? <Square size={13} /> : <Sparkles size={14} />}
            <span>{isSpeaking ? c.stopBtn : c.listenAllBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPostForm((prev) => ({
                ...prev,
                company: prev.company || resolveLocalizedValue(activeUser?.name, lang),
                location:
                  prev.location || resolveLocalizedValue(activeUser?.location, lang),
                phone: prev.phone || resolveLocalizedValue(activeUser?.phone, lang)
              }));
              setShowPostModal(true);
            }}
            className="px-4 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer transition"
          >
            <Plus size={14} />
            <span>{c.postBtn}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {c.categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                if (cat.id === 'all' && setSearchQuery) setSearchQuery('');
                speakText(cat.label, lang);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap flex items-center gap-1.5 cursor-pointer transition ${
                active
                  ? 'bg-[#7C1D1D] text-white border-[#7C1D1D] shadow-xs'
                  : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
              }`}
            >
              <Volume2 size={12} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <input
          type="text"
          value={
            resolveLocalizedValue(searchQuery, lang) === '__NO_MATCH__'
              ? ''
              : resolveLocalizedValue(searchQuery, lang)
          }
          onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
          placeholder={c.searchPlaceholder}
          className="w-full px-4 py-3 pr-10 rounded-2xl bg-white border border-amber-200 text-sm focus:outline-none focus:border-[#7C1D1D] shadow-2xs"
        />
        {isFiltered && (
          <button
            type="button"
            onClick={handleResetAllJobs}
            title={c.backAllJobs}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="space-y-3">
        {filteredJobs.length === 0 ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm text-slate-500">{c.noJobs}</p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetAllJobs}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7C1D1D] text-white text-xs font-extrabold cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>{c.backAllJobs}</span>
              </button>
            )}
          </div>
        ) : (
          filteredJobs.map((job, idx) => {
            const jobKey = resolveLocalizedValue(job.id || job._id, 'en') || idx;
            const isOwner =
              cleanPhone10 &&
              (String(job.ownerPhone || '').replace(/\D/g, '').slice(-10) === cleanPhone10 ||
                String(job.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone10);
            const applicantsCount = Array.isArray(job.appliedUsers)
              ? job.appliedUsers.length
              : 0;

            return (
              <div
                key={jobKey}
                onClick={() => setSelectedJob(job)}
                className="bg-white hover:bg-amber-50/40 border border-amber-200 rounded-2xl p-4 shadow-2xs flex items-center justify-between gap-3 cursor-pointer transition"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900 truncate">
                      {getLocalized(job.title)}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                      <CheckCircle2 size={11} /> {c.verified}
                    </span>
                    {applicantsCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        <Users size={11} /> {applicantsCount} {c.applicants}
                      </span>
                    )}
                  </div>

                  {job.company && (
                    <p className="text-xs text-slate-500">{getLocalized(job.company)}</p>
                  )}

                  <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 pt-0.5">
                    <MapPin size={14} className="text-[#7C1D1D] shrink-0" />
                    <span>{getLocalized(job.location)}</span>
                    <span>•</span>
                    <span className="font-extrabold text-[#991B1B]">
                      {getLocalized(job.wage)}
                    </span>
                  </p>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleSpeakSingleJob(job)}
                    title={c.listenJob}
                    className="w-9 h-9 rounded-full bg-amber-50 hover:bg-amber-100 text-[#7C1D1D] border border-amber-300 flex items-center justify-center cursor-pointer transition active:scale-95"
                  >
                    <Volume2 size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="px-4 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1 shadow-xs cursor-pointer transition active:scale-95"
                  >
                    <span>{c.goBtn}</span>
                  </button>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteJob(e, job)}
                      title="Delete Job"
                      className="w-9 h-9 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 flex items-center justify-center cursor-pointer transition active:scale-95"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* JOB DETAILS INTERFACE */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-amber-200 max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-[#5C1212] via-[#7C1D1D] to-[#681616] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase size={18} className="text-amber-300" />
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                  {c.jobDetailsTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopAllSpeech();
                  setSelectedJob(null);
                }}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-1.5">
                  <CheckCircle2 size={12} /> {c.verified}
                </span>
                <h4 className="text-xl font-extrabold text-slate-900">
                  {getLocalized(selectedJob.title)}
                </h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Building2 size={13} />
                  {getLocalized(selectedJob.company) || 'Local Verified Employer'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5">
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Location</p>
                  <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1 mt-0.5">
                    <MapPin size={14} className="text-[#7C1D1D]" />
                    {getLocalized(selectedJob.location)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Daily Wage</p>
                  <p className="text-sm font-extrabold text-[#991B1B] mt-0.5">
                    {getLocalized(selectedJob.wage)}
                  </p>
                </div>
              </div>

              {selectedJob.description && (
                <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  {getLocalized(selectedJob.description)}
                </p>
              )}

              <div className="space-y-2">
                <div className="rounded-2xl overflow-hidden border border-amber-200 h-44 bg-amber-50">
                  <iframe
                    title="Job Location Map"
                    className="w-full h-full border-0"
                    loading="lazy"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      getLocalized(selectedJob.location)
                    )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSpeakSingleJob(selectedJob)}
                    className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] border border-amber-300 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 size={15} />
                    <span>{c.listenJob}</span>
                  </button>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      getLocalized(selectedJob.location)
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink size={14} />
                    <span>{c.openGoogleMap}</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href={`tel:${resolveLocalizedValue(selectedJob.phone, 'en') || '+919830011223'}`}
                  className="py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Phone size={15} />
                  <span>{c.callEmployer}</span>
                </a>

                <button
                  type="button"
                  disabled={hasUserApplied(selectedJob)}
                  onClick={() => handleApplyJob(selectedJob)}
                  className={`flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    hasUserApplied(selectedJob)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-[#7C1D1D] hover:bg-[#5C1212] text-white shadow-md'
                  }`}
                >
                  <Briefcase size={15} />
                  <span>
                    {hasUserApplied(selectedJob) ? c.applied : c.applyNow}
                  </span>
                  {!hasUserApplied(selectedJob) && <ArrowRight size={15} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POST JOB MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {c.postModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePostJob} className="space-y-3">
              <input
                type="text"
                required
                placeholder={c.titlePlaceholder}
                value={postForm.title}
                onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder={c.companyPlaceholder}
                value={postForm.company}
                onChange={(e) => setPostForm({ ...postForm, company: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder={c.locationPlaceholder}
                value={postForm.location}
                onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder={c.wagePlaceholder}
                  value={postForm.wage}
                  onChange={(e) => setPostForm({ ...postForm, wage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={c.phonePlaceholder}
                  value={postForm.phone}
                  onChange={(e) => setPostForm({ ...postForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder={c.descPlaceholder}
                value={postForm.description}
                onChange={(e) =>
                  setPostForm({ ...postForm, description: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />

              <button
                type="submit"
                disabled={isPosting}
                className="w-full py-3 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {isPosting ? c.posting : c.submitPost}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
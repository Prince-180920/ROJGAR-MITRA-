import React, { useState } from 'react';
import {
  ArrowLeft,
  Share2,
  MapPin,
  Clock,
  Star,
  CheckCircle2,
  Phone,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

const API_BASE = '/api';

const COPY = {
  bn: {
    header: 'কাজের বিবরণ',
    reqTitle: 'প্রয়োজনীয় যোগ্যতা ও সুবিধা:',
    r1: 'ভালো শারীরিক সক্ষমতা ও সময়ানুবর্তিতা',
    r2: 'বৈধ পরিচয়পত্র (আধার / ভোটার কার্ড)',
    r3: 'সুরক্ষা সরঞ্জাম ও দৈনিক খাবারের সুবিধা',
    r4: 'সময়মতো যাচাইকৃত মজুরির গ্যারান্টি',
    nearLabel: 'আপনার এলাকার কাছেই অবস্থিত',
    openMap: 'Google Maps-এ দেখুন',
    callBtn: 'মালিককে কল করুন',
    applyBtn: 'এখনই আবেদন করুন',
    appliedBtn: 'আবেদন সম্পন্ন হয়েছে ✓',
    shareMsg: 'রোজগার মিত্র-তে এই কাজটি দেখুন:'
  },
  hi: {
    header: 'काम का विवरण',
    reqTitle: 'आवश्यकताएं और सुविधाएं:',
    r1: 'अच्छी शारीरिक फिटनेस और समय की पाबंदी',
    r2: 'वैध पहचान पत्र (आधार / वोटर आईडी)',
    r3: 'सुरक्षा उपकरण और दैनिक भोजन भत्ता शामिल',
    r4: 'समय पर सत्यापित मज़दूरी की गारंटी',
    nearLabel: 'आपके इलाके के नज़दीक स्थित',
    openMap: 'Google Maps पर देखें',
    callBtn: 'मालिक को कॉल करें',
    applyBtn: 'अभी आवेदन करें',
    appliedBtn: 'आवेदन हो गया ✓',
    shareMsg: 'रोज़गार मित्र पर यह काम देखें:'
  },
  en: {
    header: 'Job Details',
    reqTitle: 'Requirements:',
    r1: 'Good physical fitness & punctuality',
    r2: 'Valid ID proof (Aadhaar / Voter ID)',
    r3: 'Safety gear & daily food allowance included',
    r4: 'On-time verified wage guarantee',
    nearLabel: 'Located near your area',
    openMap: 'Open in Google Maps',
    callBtn: 'Call Employer',
    applyBtn: 'Apply Now',
    appliedBtn: 'Applied ✓',
    shareMsg: 'Check out this job on Rojgar Mitra:'
  }
};

export default function JobDetails({
  job,
  user,
  lang = 'en',
  onClose,
  onApplied
}) {
  const c = COPY[lang] || COPY.en;
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(() => {
    const phone = user?.phone ? String(user.phone).trim() : '';
    return (
      Array.isArray(job?.appliedUsers) &&
      job.appliedUsers.some((u) => (u.phone || u.workerPhone) === phone)
    );
  });

  if (!job) return null;

  const getLocalized = (val) => {
    if (!val) return '';
    if (typeof val === 'object') {
      return String(val[lang] || val.en || val.bn || val.hi || '');
    }
    return String(val);
  };

  const title = getLocalized(job.title);
  const company = getLocalized(job.company || job.employer || 'Verified Employer');
  const location = getLocalized(job.location || 'Kolkata');
  const wage = getLocalized(job.wage || '₹650 / day');
  const timing = getLocalized(job.timing || '8 AM - 6 PM');
  const phone = String(job.phone || '+919830011223').trim();

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    location
  )}`;

  const handleShare = async () => {
    const shareText = `${c.shareMsg} ${title} (${location}) - ${wage}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareText });
      } catch {}
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      alert('Job details copied to clipboard!');
    }
  };

  const handleApply = async () => {
    if (applied || applying) return;
    setApplying(true);

    const applicant = {
      workerName: user?.name || 'Worker',
      workerPhone: user?.phone || '',
      phone: user?.phone || '',
      workerSkill: user?.skill || 'General Worker',
      appliedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    try {
      await fetch(`${API_BASE}/jobs/${job.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicant)
      });
    } catch {}

    setApplied(true);
    setApplying(false);
    if (onApplied) onApplied();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#FFFDF9] flex flex-col overflow-y-auto">
      {/* Top Maroon Header */}
      <div className="sticky top-0 z-10 bg-[#7C1D1D] text-white px-4 py-3.5 shadow-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 transition cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>

          <h2 className="text-base sm:text-lg font-extrabold tracking-wide">
            {c.header}
          </h2>

          <button
            type="button"
            onClick={handleShare}
            className="p-2 rounded-full hover:bg-white/15 transition cursor-pointer"
            aria-label="Share"
          >
            <Share2 size={19} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 pb-28 space-y-4">
        {/* Job Info Card */}
        <div className="bg-white border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {title}
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-0.5">{company}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-sm font-extrabold text-[#991B1B]">
              {wage}
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin size={15} className="text-[#C84B11] shrink-0" />
              <span className="truncate">{location}</span>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Clock size={15} className="text-amber-600 shrink-0" />
              <span>{timing}</span>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Star size={15} className="text-amber-500 fill-amber-500 shrink-0" />
              <span>4.8 Rating</span>
            </div>
          </div>

          <div className="pt-1 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">
              {c.reqTitle}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{c.r1}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{c.r2}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{c.r3}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{c.r4}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Working Live Map Card */}
        <div className="bg-white border border-amber-200 rounded-3xl overflow-hidden shadow-xs">
          <div className="h-48 sm:h-56 w-full bg-amber-50 relative">
            <iframe
              title={`Map - ${location}`}
              className="w-full h-full border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=88.42%2C22.56%2C88.50%2C22.63&layer=mapnik&marker=22.595%2C88.46"
            />
          </div>

          <div className="p-3.5 bg-gradient-to-r from-emerald-50/70 via-amber-50/70 to-orange-50/70 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800">
              <MapPin size={16} className="text-[#7C1D1D] shrink-0" />
              <span>
                {location} • {c.nearLabel}
              </span>
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-bold shadow-xs transition"
            >
              <span>{c.openMap}</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-amber-200 p-3.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="max-w-3xl mx-auto grid grid-cols-2 gap-3">
          <a
            href={`tel:${phone}`}
            className="py-3 rounded-xl border-2 border-[#C84B11] text-[#C84B11] hover:bg-orange-50 font-extrabold text-sm flex items-center justify-center gap-2 transition"
          >
            <Phone size={16} />
            <span>{c.callBtn}</span>
          </a>

          <button
            type="button"
            onClick={handleApply}
            disabled={applied || applying}
            className={`py-3 rounded-xl font-extrabold text-sm text-white flex items-center justify-center gap-2 shadow-md transition cursor-pointer ${
              applied
                ? 'bg-emerald-600'
                : 'bg-[#E65100] hover:bg-[#c84600]'
            }`}
          >
            <span>{applied ? c.appliedBtn : c.applyBtn}</span>
            {!applied && <ArrowRight size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
import React from 'react';
import { ArrowLeft, Share2, MapPin, Clock, Star, CheckCircle2, PhoneCall, ArrowRight } from 'lucide-react';

const detailsText = {
  bn: {
    header: 'কাজের বিস্তারিত তথ্য',
    shift: 'সকাল ৮টা – সন্ধ্যা ৬টা',
    rating: '৪.৮ রেটিং',
    reqTitle: 'প্রয়োজনীয় যোগ্যতা ও সুবিধা:',
    reqs: [
      'সুস্থ ও কর্মঠ হতে হবে',
      'আধার কার্ড বা পরিচয়পত্র থাকতে হবে',
      'কাজের জায়গায় সুরক্ষা ও খাবার সুবিধা রয়েছে',
      'কাজ শেষে দৈনিক/মাসিক সঠিক মজুরির নিশ্চয়তা',
    ],
    mapNote: 'আপনার বর্তমান অবস্থান থেকে কাছেই',
    callBtn: 'মালিককে কল করুন',
    applyBtn: 'আবেদন করুন',
    appliedBtn: 'আবেদন সম্পন্ন হয়েছে ✓',
    sharedAlert: 'কাজের লিংক হোয়াটসঅ্যাপে শেয়ার করার জন্য কপি হয়েছে!',
  },
  hi: {
    header: 'काम का विवरण',
    shift: 'सुबह 8 – शाम 6 बजे',
    rating: '4.8 रेटिंग',
    reqTitle: 'आवश्यकताएँ और सुविधाएँ:',
    reqs: [
      'स्वस्थ और मेहनती होना चाहिए',
      'आधार कार्ड या पहचान पत्र ज़रूरी',
      'कार्यस्थल पर सुरक्षा और भोजन की सुविधा',
      'समय पर पूरी मजदूरी की गारंटी',
    ],
    mapNote: 'आपकी लोकेशन के नज़दीक',
    callBtn: 'नियोक्ता को कॉल करें',
    applyBtn: 'अभी आवेदन करें',
    appliedBtn: 'आवेदन हो गया ✓',
    sharedAlert: 'काम का लिंक शेयर करने के लिए कॉपी हो गया!',
  },
  en: {
    header: 'Job Details',
    shift: '8 AM - 6 PM',
    rating: '4.8 Rating',
    reqTitle: 'Requirements:',
    reqs: [
      'Good physical fitness & punctuality',
      'Valid ID proof (Aadhaar / Voter ID)',
      'Safety gear & daily food allowance included',
      'On-time verified wage guarantee',
    ],
    mapNote: 'Located near your area',
    callBtn: 'Call Employer',
    applyBtn: 'Apply Now',
    appliedBtn: 'Applied ✓',
    sharedAlert: 'Job details copied to share!',
  },
};

export default function JobDetails({ job, lang, isApplied, onApply, onBack }) {
  const dt = detailsText[lang] || detailsText.en;
  const title = job.title[lang] || job.title.en;
  const location = job.location[lang] || job.location.en;
  const wage = job.wage[lang] || job.wage.en;

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-slate-900 flex flex-col">
      {/* Maroon Top Header */}
      <header className="bg-[#7B1E1E] text-white px-4 py-4 shadow sticky top-0 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-[#5E1414]">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-bold text-base">{dt.header}</h1>
          <button
            onClick={() => alert(dt.sharedAlert)}
            className="p-1.5 rounded-lg hover:bg-[#5E1414]"
          >
            <Share2 size={18} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 pb-24 space-y-4">
        <div className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800">{title}</h2>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{job.employer}</p>
          </div>

          {/* 4 Info Badges */}
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <div className="bg-orange-50 text-[#7B1E1E] border border-orange-200 px-3 py-2 rounded-xl">
              {wage}
            </div>
            <div className="bg-orange-50 text-slate-700 border border-orange-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
              <MapPin size={14} className="text-orange-600 shrink-0" />
              <span className="truncate">{location}</span>
            </div>
            <div className="bg-amber-50/70 text-slate-700 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
              <Clock size={14} className="text-amber-600 shrink-0" />
              <span>{dt.shift}</span>
            </div>
            <div className="bg-amber-50/70 text-slate-700 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
              <Star size={14} className="text-amber-500 fill-amber-500 shrink-0" />
              <span>{dt.rating}</span>
            </div>
          </div>

          {/* Requirements List */}
          <div className="pt-1">
            <h3 className="text-sm font-bold text-slate-800 mb-2">{dt.reqTitle}</h3>
            <ul className="space-y-2">
              {dt.reqs.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Map Preview Card */}
        <div className="bg-white border border-orange-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="h-36 bg-gradient-to-br from-emerald-50 via-amber-50 to-orange-100 relative flex items-center justify-center">
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#7B1E1E_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-[#7B1E1E] text-white flex items-center justify-center shadow-lg">
                <MapPin size={20} />
              </div>
              <span className="mt-2 bg-white/95 text-[#7B1E1E] text-[11px] font-bold px-3 py-1 rounded-full shadow border border-orange-200">
                📍 {location} • {dt.mapNote}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Sticky Action Bar: Call Employer + Apply Now */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-orange-200 p-3.5 shadow-lg z-50">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
          <a
            href="tel:1800112026"
            className="py-3 rounded-xl border-2 border-orange-600 text-orange-600 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-orange-50 transition"
          >
            <PhoneCall size={15} /> {dt.callBtn}
          </a>
          <button
            onClick={() => onApply(job)}
            className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 text-white shadow transition ${
              isApplied ? 'bg-emerald-600' : 'bg-orange-600 hover:bg-orange-700'
            }`}
          >
            {isApplied ? dt.appliedBtn : <>{dt.applyBtn} <ArrowRight size={15} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
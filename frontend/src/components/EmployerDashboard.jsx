import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Briefcase,
  Phone,
  MessageCircle,
  MapPin,
  CheckCircle2,
  X,
  Building2,
  Sparkles
} from 'lucide-react';
import { getActiveUserPhone } from './JobsTab';

const API_BASE = 'https://rojgar-mitra-1.onrender.com';

const EMP_TEXT = {
  bn: {
    welcome: 'স্বাগতম',
    subtitle: 'আপনার প্রতিষ্ঠানের জন্য সঠিক কর্মী খুঁজে নিন',
    postNewJob: '+ নতুন কাজ পোস্ট করুন',
    postedJobsStat: 'পোস্ট করা কাজ',
    totalApplicantsStat: 'মোট আবেদনকারী',
    activeStatusStat: 'লাইভ স্ট্যাটাস',
    activeNow: 'সক্রিয়',
    myJobsSection: 'আপনার পোস্ট করা কাজ ও আবেদনকারী',
    noJobsYet: 'আপনি এখনও কোনো কাজ পোস্ট করেননি। উপরের বাটনে ক্লিক করে প্রথম কাজটি দিন!',
    applicantsCount: 'জন আবেদন করেছেন',
    waitingApplicants: 'আবেদনকারীর অপেক্ষায়...',
    callBtn: 'কল করুন',
    whatsappBtn: 'WhatsApp',
    modalTitle: 'নতুন কাজের বিজ্ঞপ্তি দিন',
    jobTitle: 'কাজের নাম *',
    jobTitlePh: 'যেমন: ডেলিভারি বয় / দোকানের হেল্পার',
    companyName: 'দোকান বা প্রতিষ্ঠানের নাম',
    companyPh: 'যেমন: বেঙ্গল বিরিয়ানি শপ',
    location: 'কাজের ঠিকানা *',
    locationPh: 'যেমন: রাজারহাট, কলকাতা',
    wage: 'মজুরি / বেতন *',
    wagePh: 'যেমন: ₹৭০০ / দিন বা ₹১৪,০০০ / মাস',
    phone: 'যোগাযোগের নম্বর *',
    publishBtn: 'কাজটি প্রকাশ করুন'
  },
  hi: {
    welcome: 'स्वागत है',
    subtitle: 'अपने व्यवसाय के लिए सही कर्मचारी खोजें',
    postNewJob: '+ नया काम पोस्ट करें',
    postedJobsStat: 'पोस्ट किए गए काम',
    totalApplicantsStat: 'कुल आवेदक',
    activeStatusStat: 'लाइव स्टेटस',
    activeNow: 'सक्रिय',
    myJobsSection: 'आपके पोस्ट किए गए काम और आवेदक',
    noJobsYet: 'आपने अभी तक कोई काम पोस्ट नहीं किया है। ऊपर बटन दबाकर पहला काम पोस्ट करें!',
    applicantsCount: 'आवेदक',
    waitingApplicants: 'आवेदकों की प्रतीक्षा...',
    callBtn: 'कॉल करें',
    whatsappBtn: 'WhatsApp',
    modalTitle: 'नया काम पोस्ट करें',
    jobTitle: 'काम का नाम *',
    jobTitlePh: 'जैसे: डिलीवरी बॉय / दुकान हेल्पर',
    companyName: 'दुकान या कंपनी का नाम',
    companyPh: 'जैसे: बंगाल बिरयानी शॉप',
    location: 'काम का पता *',
    locationPh: 'जैसे: राजारहाट, कोलकाता',
    wage: 'मजदूरी / वेतन *',
    wagePh: 'जैसे: ₹700 / दिन या ₹14,000 / महीना',
    phone: 'संपर्क नंबर *',
    publishBtn: 'काम प्रकाशित करें'
  },
  en: {
    welcome: 'Welcome',
    subtitle: 'Hire verified local workers for your business in minutes',
    postNewJob: '+ Post a New Job',
    postedJobsStat: 'Jobs Posted',
    totalApplicantsStat: 'Total Applicants',
    activeStatusStat: 'Hiring Status',
    activeNow: 'Active',
    myJobsSection: 'Your Posted Jobs & Live Applicants',
    noJobsYet: 'You have not posted any jobs yet. Tap the button above to post your first job!',
    applicantsCount: 'Applicants',
    waitingApplicants: 'Waiting for applicants...',
    callBtn: 'Call',
    whatsappBtn: 'WhatsApp',
    modalTitle: 'Post a New Job Opening',
    jobTitle: 'Job Role / Title *',
    jobTitlePh: 'e.g., Delivery Rider / Shop Helper',
    companyName: 'Shop / Business Name',
    companyPh: 'e.g., Bengal Biryani Shop',
    location: 'Work Location *',
    locationPh: 'e.g., Rajarhat, Kolkata',
    wage: 'Wage / Salary *',
    wagePh: 'e.g., ₹700 / day or ₹14,000 / month',
    phone: 'Contact Phone *',
    publishBtn: 'Publish Job Opening'
  }
};

export default function EmployerDashboard({ user, lang = 'bn', onJobsUpdated }) {
  const t = EMP_TEXT[lang] || EMP_TEXT.bn;
  const phoneKey = getActiveUserPhone(user);

  const [myJobs, setMyJobs] = useState([]);
  const [showPostModal, setShowPostModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    company: user?.name || '',
    location: '',
    wage: '',
    timing: '9:00 AM – 6:00 PM',
    phone: user?.phone || ''
  });

  const getText = (val) => {
    if (!val) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (typeof val === 'object') return val[lang] || val.en || val.bn || val.hi || '';
    return '';
  };

  const fetchEmployerJobs = useCallback(async () => {
    let allJobs = [];
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      if (res.ok) {
        allJobs = await res.json();
        localStorage.setItem('rm_jobs_cache', JSON.stringify(allJobs));
      }
    } catch {
      allJobs = JSON.parse(localStorage.getItem('rm_jobs_cache') || '[]');
    }

    if (Array.isArray(allJobs) && phoneKey !== 'guest') {
      const filtered = allJobs.filter((j) => {
        const jPhone = String(j.ownerPhone || j.phone || '').replace(/[^0-9]/g, '');
        return jPhone.endsWith(phoneKey);
      });
      setMyJobs(filtered);
    }
  }, [phoneKey]);

  useEffect(() => {
    fetchEmployerJobs();
    const timer = setInterval(fetchEmployerJobs, 3000);
    window.addEventListener('rm_jobs_updated', fetchEmployerJobs);
    return () => {
      clearInterval(timer);
      window.removeEventListener('rm_jobs_updated', fetchEmployerJobs);
    };
  }, [fetchEmployerJobs]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const ownerDigits = phoneKey !== 'guest' ? phoneKey : String(newJob.phone).replace(/[^0-9]/g, '').slice(-10);

    try {
      const res = await fetch(`${API_BASE}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newJob,
          company: newJob.company || user?.name || 'Verified Business',
          ownerPhone: ownerDigits
        })
      });
      const data = await res.json();
      if (data.success && data.job) {
        setMyJobs((prev) => [data.job, ...prev]);
        if (onJobsUpdated) onJobsUpdated();
      }
    } catch {
      alert('Backend server (port 5000) চালু নেই! টার্মিনালে node server.js চালান।');
    }

    window.dispatchEvent(new Event('rm_jobs_updated'));
    setShowPostModal(false);
    setNewJob({
      title: '',
      company: user?.name || '',
      location: '',
      wage: '',
      timing: '9:00 AM – 6:00 PM',
      phone: user?.phone || ''
    });
  };

  const totalApplicants = myJobs.reduce(
    (sum, j) => sum + (Array.isArray(j.appliedUsers) ? j.appliedUsers.length : 0),
    0
  );

  return (
    <div className="space-y-5 pb-10">
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#3730A3] text-white rounded-3xl p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1 rounded-full mb-2">
              <Building2 size={13} /> Employer Hiring Portal
            </span>
            <h2 className="text-2xl font-bold">
              {t.welcome}, {user?.name || 'Employer'}!
            </h2>
            <p className="text-indigo-200 text-sm mt-1">{t.subtitle}</p>
          </div>

          <button
            onClick={() => setShowPostModal(true)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-3 rounded-2xl flex items-center gap-2 shadow-md transition cursor-pointer"
          >
            <Plus size={19} /> {t.postNewJob}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 text-center">
            <p className="text-xs text-indigo-200">{t.postedJobsStat}</p>
            <p className="text-2xl font-bold mt-0.5">{myJobs.length}</p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 text-center">
            <p className="text-xs text-indigo-200">{t.totalApplicantsStat}</p>
            <p className="text-2xl font-bold text-amber-300 mt-0.5">{totalApplicants}</p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 text-center">
            <p className="text-xs text-indigo-200">{t.activeStatusStat}</p>
            <p className="text-sm font-bold text-emerald-300 mt-2 flex items-center justify-center gap-1">
              <Sparkles size={14} /> {t.activeNow}
            </p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Briefcase size={18} className="text-indigo-700" /> {t.myJobsSection}
        </h3>

        {myJobs.length === 0 ? (
          <div className="bg-white border border-indigo-200 rounded-2xl p-8 text-center">
            <p className="text-gray-600 text-sm font-medium">{t.noJobsYet}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myJobs.map((job) => {
              const applicants = Array.isArray(job.appliedUsers) ? job.appliedUsers : [];
              return (
                <div
                  key={job.id}
                  className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-bold text-gray-900">{getText(job.title)}</h4>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5">
                        <MapPin size={13} className="text-indigo-700" />
                        <span>{getText(job.location)}</span>
                        <span>•</span>
                        <span className="font-bold text-indigo-800">{getText(job.wage)}</span>
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        applicants.length > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {applicants.length > 0
                        ? `👥 ${applicants.length} ${t.applicantsCount}`
                        : t.waitingApplicants}
                    </span>
                  </div>

                  {applicants.length > 0 && (
                    <div className="mt-3.5 space-y-2.5">
                      {applicants.map((worker, idx) => {
                        const cleanWorkerPhone = String(worker.workerPhone || '').replace(/[^0-9]/g, '');
                        return (
                          <div
                            key={idx}
                            className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <p className="font-bold text-gray-900 text-sm">{worker.workerName}</p>
                              <p className="text-xs text-gray-600">
                                {worker.workerSkill} • {worker.workerPhone}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <a
                                href={`tel:${worker.workerPhone}`}
                                className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center gap-1 transition"
                              >
                                <Phone size={12} /> {t.callBtn}
                              </a>
                              {cleanWorkerPhone.length >= 10 && (
                                <a
                                  href={`https://wa.me/${cleanWorkerPhone.startsWith('91') ? cleanWorkerPhone : '91' + cleanWorkerPhone}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition"
                                >
                                  <MessageCircle size={12} /> {t.whatsappBtn}
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showPostModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">{t.modalTitle}</h3>
              <button onClick={() => setShowPostModal(false)} className="text-gray-500 hover:text-gray-800">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.jobTitle}</label>
                <input
                  type="text"
                  required
                  placeholder={t.jobTitlePh}
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.companyName}</label>
                <input
                  type="text"
                  placeholder={t.companyPh}
                  value={newJob.company}
                  onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">{t.location}</label>
                <input
                  type="text"
                  required
                  placeholder={t.locationPh}
                  value={newJob.location}
                  onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{t.wage}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.wagePh}
                    value={newJob.wage}
                    onChange={(e) => setNewJob({ ...newJob, wage: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{t.phone}</label>
                  <input
                    type="tel"
                    required
                    placeholder="9830012345"
                    value={newJob.phone}
                    onChange={(e) => setNewJob({ ...newJob, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-bold py-3 rounded-xl mt-2 transition"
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
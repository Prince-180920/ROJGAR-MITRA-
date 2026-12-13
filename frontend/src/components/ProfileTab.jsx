import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  User,
  Phone,
  Award,
  Briefcase,
  LogOut,
  CheckCircle2,
  MapPin,
  Users,
  RefreshCw,
  Edit3,
  Save,
  X,
  Building2,
  ClipboardList,
  Camera
} from 'lucide-react';

const API_BASE = '/api';
const ACCOUNTS_DB_KEY = 'rm_saved_accounts_v2';
const SAVED_SELFIES_KEY = 'rm_user_selfies_v1';

function resolveUser(propUser) {
  if (propUser && typeof propUser === 'object') return propUser;
  try {
    const saved = JSON.parse(localStorage.getItem('rojgar_mitra_user_v1') || 'null');
    if (saved && typeof saved === 'object') return saved;
  } catch {}
  return null;
}

function resolvePhoneKey(u) {
  const raw = u?.phone ? String(u.phone).replace(/\D/g, '') : '';
  return raw ? raw.slice(-10) : 'guest';
}

function getSavedSelfieForPhone(phoneKey) {
  try {
    if (!phoneKey || phoneKey === 'guest') return '';
    const map = JSON.parse(localStorage.getItem(SAVED_SELFIES_KEY) || '{}');
    return map[phoneKey] || '';
  } catch {
    return '';
  }
}

function saveSelfieForPhone(phoneKey, dataUrl) {
  try {
    if (!phoneKey || phoneKey === 'guest' || !dataUrl || !String(dataUrl).startsWith('data:image')) return;
    const map = JSON.parse(localStorage.getItem(SAVED_SELFIES_KEY) || '{}');
    map[phoneKey] = dataUrl;
    localStorage.setItem(SAVED_SELFIES_KEY, JSON.stringify(map));
  } catch {}
}

const PROFILE_TEXT = {
  bn: {
    workerProfileTitle: 'কর্মী প্রোফাইল',
    employerProfileTitle: 'নিয়োগকর্তা প্রোফাইল',
    verifiedWorker: 'যাচাইকৃত কর্মী',
    verifiedEmployer: 'যাচাইকৃত নিয়োগকর্তা',
    editBtn: 'এডিট করুন',
    saveBtn: 'সেভ করুন',
    cancelBtn: 'বাতিল',
    savedSuccess: 'প্রোফাইল ও সেলফি সফলভাবে আপডেট হয়েছে ✓',
    nameLabel: 'আপনার / প্রতিষ্ঠানের নাম',
    roleLabel: 'আপনার ভূমিকা পরিবর্তন করুন',
    workerRole: 'কর্মী (কাজ খুঁজছি)',
    employerRole: 'নিয়োগকর্তা (কর্মী চাই)',
    mobileNumber: 'মোবাইল নম্বর',
    primarySkill: 'প্রধান দক্ষতা / কাজ',
    businessType: 'প্রতিষ্ঠান / ব্যবসার ধরন',
    selfieLabel: 'প্রোফাইল লাইভ সেলফি পরিবর্তন করুন',
    openCameraBtn: 'ক্যামেরা চালু করুন',
    captureSelfieBtn: 'সেলফি তুলুন',
    uploadPhotoBtn: 'ক্যামেরা / ফটো বাছুন',
    appliedJobs: 'আবেদন করা কাজ',
    postedJobsCount: 'পোস্ট করা কাজ',
    totalApplicants: 'মোট আবেদনকারী',
    recentAppliedTitle: 'সাম্প্রতিক আবেদনকৃত কাজের তালিকা:',
    noAppliedYet: 'আপনি এখনও কোনো কাজে আবেদন করেননি।',
    myPostedTitle: 'আমার পোস্ট করা কাজ ও আবেদনকারী:',
    noPostedYet: 'আপনি এখনও কোনো কাজ পোস্ট করেননি। Jobs ট্যাব থেকে "+ কাজ পোস্ট করুন" চাপুন।',
    applicantsLabel: 'জন আবেদন করেছেন',
    noOneApplied: 'এখনও কেউ আবেদন করেননি',
    appliedBadge: 'আবেদন সম্পন্ন ✓',
    logoutBtn: 'লগ আউট / অ্যাকাউন্ট পরিবর্তন করুন',
    defaultSkill: 'ডেলিভারি / ড্রাইভার',
    defaultBusiness: 'স্থানীয় দোকান / ব্যবসা'
  },
  hi: {
    workerProfileTitle: 'कर्मचारी प्रोफ़ाइल',
    employerProfileTitle: 'नियोक्ता प्रोफ़ाइल',
    verifiedWorker: 'सत्यापित कर्मचारी',
    verifiedEmployer: 'सत्यापित नियोक्ता',
    editBtn: 'एडिट करें',
    saveBtn: 'सेव करें',
    cancelBtn: 'रद्द करें',
    savedSuccess: 'प्रोफ़ाइल और सेल्फ़ी सफलतापूर्वक अपडेट हो गई ✓',
    nameLabel: 'आपका / कंपनी का नाम',
    roleLabel: 'अपनी भूमिका बदलें',
    workerRole: 'कर्मचारी (काम चाहिए)',
    employerRole: 'नियोक्ता (कर्मचारी चाहिए)',
    mobileNumber: 'मोबाइल नंबर',
    primarySkill: 'मुख्य कौशल / काम',
    businessType: 'व्यवसाय / दुकान का प्रकार',
    selfieLabel: 'प्रोफ़ाइल लाइव सेल्फ़ी बदलें',
    openCameraBtn: 'कैमरा खोलें',
    captureSelfieBtn: 'सेल्फ़ी लें',
    uploadPhotoBtn: 'कैमरा / फ़ोटो चुनें',
    appliedJobs: 'आवेदन किए गए काम',
    postedJobsCount: 'पोस्ट किए गए काम',
    totalApplicants: 'कुल आवेदक',
    recentAppliedTitle: 'हाल ही में आवेदन किए गए काम:',
    noAppliedYet: 'आपने अभी तक किसी काम के लिए आवेदन नहीं किया है।',
    myPostedTitle: 'मेरे पोस्ट किए गए काम और आवेदक:',
    noPostedYet: 'आपने अभी तक कोई काम पोस्ट नहीं किया है। Jobs टैब से "+ काम पोस्ट करें" दबाएं।',
    applicantsLabel: 'लोगों ने आवेदन किया है',
    noOneApplied: 'अभी तक कोई आवेदन नहीं',
    appliedBadge: 'आवेदन पूरा हुआ ✓',
    logoutBtn: 'लॉग आउट / अकाउंट बदलें',
    defaultSkill: 'डिलीवरी / ड्राइवर',
    defaultBusiness: 'स्थानीय दुकान / व्यवसाय'
  },
  en: {
    workerProfileTitle: 'Worker Profile',
    employerProfileTitle: 'Employer Profile',
    verifiedWorker: 'Verified Worker',
    verifiedEmployer: 'Verified Employer',
    editBtn: 'Edit Profile',
    saveBtn: 'Save Changes',
    cancelBtn: 'Cancel',
    savedSuccess: 'Profile & Selfie updated successfully ✓',
    nameLabel: 'Your / Business Name',
    roleLabel: 'Switch Your Role',
    workerRole: 'Worker (Looking for Job)',
    employerRole: 'Employer (Hiring Staff)',
    mobileNumber: 'Mobile Number',
    primarySkill: 'Primary Skill / Work',
    businessType: 'Business / Shop Category',
    selfieLabel: 'Update Profile Live Selfie',
    openCameraBtn: 'Open Camera',
    captureSelfieBtn: 'Capture Selfie',
    uploadPhotoBtn: 'Device Camera / Photo',
    appliedJobs: 'Applied Jobs',
    postedJobsCount: 'Jobs Posted',
    totalApplicants: 'Total Applicants',
    recentAppliedTitle: 'Recently Applied Jobs:',
    noAppliedYet: 'You have not applied to any jobs yet.',
    myPostedTitle: 'My Posted Jobs & Applicants:',
    noPostedYet: 'You have not posted any jobs yet. Tap "+ Post Job" in Jobs tab.',
    applicantsLabel: 'Applicants',
    noOneApplied: 'No applicants yet',
    appliedBadge: 'Applied ✓',
    logoutBtn: 'Log Out / Switch Account',
    defaultSkill: 'Delivery / Driver',
    defaultBusiness: 'Local Shop / Enterprise'
  }
};

export default function ProfileTab({
  lang = 'en',
  language,
  user,
  setUser,
  currentUser,
  onLogout
}) {
  const activeLang = PROFILE_TEXT[lang] ? lang : PROFILE_TEXT[language] ? language : 'en';
  const t = PROFILE_TEXT[activeLang];

  const getText = useCallback(
    (val) => {
      if (val === null || val === undefined) return '';
      if (typeof val === 'string' || typeof val === 'number') return String(val);
      if (typeof val === 'object') {
        return String(val[activeLang] || val.en || val.bn || val.hi || '');
      }
      return '';
    },
    [activeLang]
  );

  const initialUser = resolveUser(user || currentUser) || {
    name: 'Rojgar Mitra Member',
    phone: '',
    skill: t.defaultSkill,
    role: 'worker'
  };

  const initialPhoneKey = resolvePhoneKey(initialUser);
  const initialSelfie =
    (typeof initialUser.selfie === 'string' && initialUser.selfie.startsWith('data:image')
      ? initialUser.selfie
      : '') || getSavedSelfieForPhone(initialPhoneKey);

  const [profileUser, setProfileUser] = useState({
    ...initialUser,
    selfie: initialSelfie
  });
  const [isEditing, setIsEditing] = useState(false);
  const [saveNotice, setSaveNotice] = useState(false);

  const [editName, setEditName] = useState(getText(initialUser.name));
  const [editRole, setEditRole] = useState(initialUser.role || 'worker');
  const [editSkill, setEditSkill] = useState(
    getText(initialUser.skill) || t.defaultSkill
  );
  const [editSelfie, setEditSelfie] = useState(initialSelfie);

  // Camera state for editing selfie inside ProfileTab
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const phoneKey = resolvePhoneKey(profileUser);
  const storageKey = `rm_applied_list_${phoneKey}`;
  const isEmployer = profileUser.role === 'employer';

  const [appliedJobList, setAppliedJobList] = useState([]);
  const [myPostedJobs, setMyPostedJobs] = useState([]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  useEffect(() => {
    const latest = resolveUser(user || currentUser);
    if (latest) {
      const pKey = resolvePhoneKey(latest);
      const validSelfie =
        (typeof latest.selfie === 'string' && latest.selfie.startsWith('data:image')
          ? latest.selfie
          : '') || getSavedSelfieForPhone(pKey);

      setProfileUser({ ...latest, selfie: validSelfie });
      setEditName(getText(latest.name));
      setEditRole(latest.role || 'worker');
      setEditSkill(getText(latest.skill) || t.defaultSkill);
      setEditSelfie(validSelfie);
    }
  }, [user, currentUser, t.defaultSkill, getText]);

  const startCamera = async () => {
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
    setEditSelfie(dataUrl);
    stopCamera();
  };

  const handleFallbackPhotoFile = (e) => {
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
        setEditSelfie(canvas.toDataURL('image/jpeg', 0.82));
        stopCamera();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const loadAllData = useCallback(async () => {
    let allJobs = [];
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      if (res.ok) {
        const data = await res.json();
        allJobs = Array.isArray(data) ? data : [];
        localStorage.setItem('rm_jobs_cache', JSON.stringify(allJobs));
      }
    } catch {
      try {
        const cached = JSON.parse(localStorage.getItem('rm_jobs_cache') || '[]');
        allJobs = Array.isArray(cached) ? cached : [];
      } catch {
        allJobs = [];
      }
    }

    if (phoneKey !== 'guest' && Array.isArray(allJobs)) {
      const posted = allJobs.filter((j) => {
        const jPhone = String(j?.ownerPhone || j?.phone || '').replace(/\D/g, '');
        return jPhone.endsWith(phoneKey);
      });
      setMyPostedJobs(posted);

      const appliedFromServer = allJobs.filter(
        (j) =>
          Array.isArray(j?.appliedUsers) &&
          j.appliedUsers.some((u) => {
            const uPhone = String(u?.phone || u?.workerPhone || '').replace(/\D/g, '');
            return uPhone.endsWith(phoneKey);
          })
      );

      if (appliedFromServer.length > 0) {
        setAppliedJobList(appliedFromServer);
        return;
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setAppliedJobList(Array.isArray(saved) ? saved : []);
    } catch {
      setAppliedJobList([]);
    }
  }, [storageKey, phoneKey]);

  useEffect(() => {
    loadAllData();
    const interval = setInterval(loadAllData, 5000);
    window.addEventListener('rm_jobs_updated', loadAllData);
    window.addEventListener('storage', loadAllData);

    return () => {
      clearInterval(interval);
      window.removeEventListener('rm_jobs_updated', loadAllData);
      window.removeEventListener('storage', loadAllData);
    };
  }, [loadAllData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    stopCamera();

    const finalSelfie = editSelfie || profileUser.selfie || '';
    if (finalSelfie) {
      saveSelfieForPhone(phoneKey, finalSelfie);
    }

    const updatedUser = {
      ...profileUser,
      name: editName.trim() || getText(profileUser.name),
      role: editRole,
      skill:
        editSkill.trim() ||
        (editRole === 'employer' ? t.defaultBusiness : t.defaultSkill),
      selfie: finalSelfie
    };

    setProfileUser(updatedUser);
    if (setUser) setUser(updatedUser);
    setIsEditing(false);

    try {
      localStorage.setItem('rojgar_mitra_user_v1', JSON.stringify(updatedUser));
      localStorage.setItem('rm_user', JSON.stringify(updatedUser));

      if (phoneKey !== 'guest') {
        const allAccounts = JSON.parse(localStorage.getItem(ACCOUNTS_DB_KEY) || '{}');
        allAccounts[phoneKey] = updatedUser;
        localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(allAccounts));
      }
    } catch {}

    try {
      await fetch(`${API_BASE}/users/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
    } catch {}

    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 3000);
  };

  const handleLogoutClick = () => {
    stopCamera();
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('rojgar_mitra_user_v1');
      localStorage.removeItem('rm_user');
      window.location.reload();
    }
  };

  const totalApplicantsCount = myPostedJobs.reduce(
    (sum, j) => sum + (Array.isArray(j?.appliedUsers) ? j.appliedUsers.length : 0),
    0
  );

  const displayName = getText(profileUser.name) || 'Rojgar Mitra Member';
  const displayPhone = getText(profileUser.phone) || 'Not Set';
  const hasValidSelfie =
    typeof profileUser.selfie === 'string' && profileUser.selfie.startsWith('data:image');

  return (
    <div className="max-w-3xl mx-auto p-4 pb-28 min-h-screen">
      <div
        className={`bg-white border rounded-3xl p-6 shadow-sm ${
          isEmployer ? 'border-indigo-200' : 'border-amber-200'
        }`}
      >
        {/* উপরের হেডার ও বাটন */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEmployer ? t.employerProfileTitle : t.workerProfileTitle}
          </h2>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setEditSelfie(profileUser.selfie || '');
                  setIsEditing(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white transition cursor-pointer ${
                  isEmployer
                    ? 'bg-indigo-700 hover:bg-indigo-800'
                    : 'bg-[#7C1D1D] hover:bg-[#601414]'
                }`}
              >
                <Edit3 size={13} /> {t.editBtn}
              </button>
            )}
            <button
              type="button"
              onClick={loadAllData}
              title="Refresh"
              className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-gray-700 border border-slate-200 transition cursor-pointer"
            >
              <RefreshCw size={15} />
            </button>
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold border ${
                isEmployer
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <CheckCircle2 size={14} />{' '}
              {isEmployer ? t.verifiedEmployer : t.verifiedWorker}
            </span>
          </div>
        </div>

        {saveNotice && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl">
            {t.savedSuccess}
          </div>
        )}

        {/* এডিট মোড (সেলফি এডিট সহ) */}
        {isEditing ? (
          <form
            onSubmit={handleSaveProfile}
            className="bg-slate-50 border border-slate-300 rounded-2xl p-5 mb-5 space-y-4"
          >
            {/* Selfie Edit Section */}
            <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 text-center space-y-3">
              <p className="text-xs font-extrabold text-[#7C1D1D] flex items-center justify-center gap-1.5">
                <Camera size={15} />
                <span>{t.selfieLabel}</span>
              </p>

              {cameraActive ? (
                <div className="space-y-2.5">
                  <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-[#7C1D1D] bg-black shadow-inner">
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
                    className="px-4 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera size={14} />
                    <span>{t.captureSelfieBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2.5">
                  {editSelfie && editSelfie.startsWith('data:image') ? (
                    <img
                      src={editSelfie}
                      alt="Preview Selfie"
                      className="w-24 h-24 rounded-full object-cover border-4 border-emerald-500 shadow-sm bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#7C1D1D] text-white flex items-center justify-center">
                      <User size={36} />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3.5 py-1.5 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera size={13} />
                      <span>{t.openCameraBtn}</span>
                    </button>

                    <label className="px-3.5 py-1.5 rounded-full bg-white hover:bg-amber-100 text-slate-700 border border-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      <span>📷 {t.uploadPhotoBtn}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handleFallbackPhotoFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white font-semibold focus:outline-none focus:border-[#7C1D1D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t.roleLabel}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditRole('worker')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    editRole === 'worker'
                      ? 'bg-[#7C1D1D] text-white border-[#7C1D1D]'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  {t.workerRole}
                </button>
                <button
                  type="button"
                  onClick={() => setEditRole('employer')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    editRole === 'employer'
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  {t.employerRole}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {editRole === 'employer' ? t.businessType : t.primarySkill}
              </label>
              <input
                type="text"
                value={editSkill}
                onChange={(e) => setEditSkill(e.target.value)}
                placeholder={
                  editRole === 'employer'
                    ? 'যেমন: বিরিয়ানি দোকান / কনস্ট্রাকশন কোম্পানি'
                    : 'যেমন: ডেলিভারি / ইলেকট্রিশিয়ান / হেল্পার'
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white font-semibold focus:outline-none focus:border-[#7C1D1D]"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Save size={16} /> {t.saveBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setIsEditing(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-bold text-sm flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <X size={16} /> {t.cancelBtn}
              </button>
            </div>
          </form>
        ) : (
          /* ইউজার কার্ড (Live Selfie সহ) */
          <div
            className={`border rounded-2xl p-5 flex items-center gap-4 mb-5 ${
              isEmployer
                ? 'bg-indigo-50/70 border-indigo-200'
                : 'bg-[#FFF9EE] border-amber-200'
            }`}
          >
            <div className="relative shrink-0">
              {hasValidSelfie ? (
                <img
                  src={profileUser.selfie}
                  alt={displayName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 shadow-sm bg-white"
                />
              ) : (
                <div
                  className={`w-16 h-16 rounded-full text-white flex items-center justify-center shadow-sm ${
                    isEmployer ? 'bg-indigo-700' : 'bg-[#7C1D1D]'
                  }`}
                >
                  {isEmployer ? <Building2 size={30} /> : <User size={30} />}
                </div>
              )}

              {hasValidSelfie && (
                <span
                  title="Selfie Verified"
                  className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center border-2 border-white shadow"
                >
                  <CheckCircle2 size={11} />
                </span>
              )}
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900">{displayName}</h3>
              <span
                className={`inline-flex items-center gap-1 mt-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-white border ${
                  isEmployer
                    ? 'text-indigo-700 border-indigo-300'
                    : 'text-[#7C1D1D] border-amber-300'
                }`}
              >
                <CheckCircle2 size={12} />{' '}
                {isEmployer ? t.employerRole : t.workerRole}
              </span>
            </div>
          </div>
        )}

        {/* EMPLOYER INTERFACE */}
        {isEmployer ? (
          <>
            <div className="space-y-3.5">
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-slate-600 font-medium">
                  <Phone size={18} className="text-indigo-700" /> {t.mobileNumber}
                </span>
                <span className="font-bold text-gray-900">{displayPhone}</span>
              </div>

              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-slate-600 font-medium">
                  <Building2 size={18} className="text-indigo-700" /> {t.businessType}
                </span>
                <span className="font-bold text-gray-900">
                  {getText(profileUser.skill || profileUser.category) || t.defaultBusiness}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-indigo-50/50 border border-indigo-200 rounded-2xl p-4 text-center">
                  <p className="text-xs font-semibold text-indigo-800 flex items-center justify-center gap-1">
                    <ClipboardList size={14} /> {t.postedJobsCount}
                  </p>
                  <p className="text-2xl font-bold text-indigo-900 mt-1">
                    {myPostedJobs.length}
                  </p>
                </div>

                <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 text-center">
                  <p className="text-xs font-semibold text-emerald-800 flex items-center justify-center gap-1">
                    <Users size={14} /> {t.totalApplicants}
                  </p>
                  <p className="text-2xl font-bold text-emerald-700 mt-1">
                    {totalApplicantsCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-indigo-100">
              <h4 className="text-sm font-bold text-indigo-900 mb-3 flex items-center gap-1.5">
                <Users size={16} /> {t.myPostedTitle}
              </h4>

              {myPostedJobs.length === 0 ? (
                <p className="text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                  {t.noPostedYet}
                </p>
              ) : (
                <div className="space-y-3">
                  {myPostedJobs.map((job, idx) => {
                    const jobKey = job._id || job.id || idx;
                    const applicants = Array.isArray(job.appliedUsers) ? job.appliedUsers : [];
                    return (
                      <div
                        key={jobKey}
                        className="bg-indigo-50/40 border border-indigo-200 rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{getText(job.title)}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {getText(job.location)} • {getText(job.wage)}
                            </p>
                          </div>
                          <span className="text-xs font-bold bg-white text-indigo-700 px-3 py-1 rounded-full border border-indigo-200 shrink-0">
                            {applicants.length > 0
                              ? `${applicants.length} ${t.applicantsLabel}`
                              : t.noOneApplied}
                          </span>
                        </div>

                        {applicants.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {applicants.map((u, uIdx) => {
                              const appName = getText(u.workerName || u.name) || 'Worker';
                              const appSkill = getText(u.workerSkill || u.skill) || 'Worker';
                              const appPhone = getText(u.workerPhone || u.phone);
                              return (
                                <div
                                  key={uIdx}
                                  className="bg-white rounded-lg px-3.5 py-2.5 flex items-center justify-between text-xs border border-indigo-100 shadow-2xs"
                                >
                                  <div>
                                    <p className="font-bold text-gray-900">{appName}</p>
                                    <p className="text-gray-500">
                                      {appSkill} {appPhone ? `• ${appPhone}` : ''}
                                    </p>
                                  </div>
                                  {appPhone && (
                                    <a
                                      href={`tel:${appPhone}`}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                                    >
                                      📞 Call
                                    </a>
                                  )}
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
          </>
        ) : (
          /* WORKER INTERFACE */
          <>
            <div className="space-y-3.5">
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-slate-600 font-medium">
                  <Phone size={18} className="text-[#7C1D1D]" /> {t.mobileNumber}
                </span>
                <span className="font-bold text-gray-900">{displayPhone}</span>
              </div>

              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-slate-600 font-medium">
                  <Award size={18} className="text-[#7C1D1D]" /> {t.primarySkill}
                </span>
                <span className="font-bold text-gray-900">
                  {getText(profileUser.skill || profileUser.category) || t.defaultSkill}
                </span>
              </div>

              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-slate-600 font-medium">
                  <Briefcase size={18} className="text-[#7C1D1D]" /> {t.appliedJobs}
                </span>
                <span className="font-bold text-emerald-700 text-lg">
                  {appliedJobList.length}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-amber-100">
              <h4 className="text-sm font-bold text-gray-700 mb-3">
                {t.recentAppliedTitle}
              </h4>

              {appliedJobList.length === 0 ? (
                <p className="text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                  {t.noAppliedYet}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {appliedJobList.map((job, idx) => (
                    <div
                      key={job._id || job.id || idx}
                      className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{getText(job.title)}</p>
                        <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                          <MapPin size={12} className="text-[#7C1D1D]" />
                          {getText(job.location)} •{' '}
                          <span className="font-semibold text-[#7C1D1D]">{getText(job.wage)}</span>
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
                        {t.appliedBadge}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full mt-6 py-3.5 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-[#991B1B] font-bold flex items-center justify-center gap-2 border border-red-200 transition cursor-pointer"
        >
          <LogOut size={18} /> {t.logoutBtn}
        </button>
      </div>
    </div>
  );
}
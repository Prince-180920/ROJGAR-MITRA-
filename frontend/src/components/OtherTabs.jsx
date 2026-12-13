import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Wrench,
  Video,
  Trash2,
  Phone,
  ShieldCheck,
  X,
  Upload,
  Scale,
  Heart,
  MessageCircle,
  Send
} from 'lucide-react';

const API_BASE = '/api';

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('rojgar_mitra_user_v1') || 'null');
  } catch {
    return null;
  }
}

function getCurrentUserPhone() {
  const saved = getCurrentUser();
  return saved?.phone ? String(saved.phone).trim() : '';
}

function safeText(val, lang = 'en') {
  if (!val) return '';
  if (typeof val === 'object') {
    return String(val[lang] || val.en || val.bn || val.hi || '');
  }
  return String(val);
}

const INITIAL_TOOLS = [
  {
    id: 1,
    name: {
      en: 'Heavy Hammer Drill Machine',
      bn: 'ভারী হাতুড়ি ড্রিল মেশিন',
      hi: 'भारी हथौड़ा ड्रिल मशीन'
    },
    owner: {
      en: 'Ramesh Mistri',
      bn: 'রমেশ মিস্ত্রি',
      hi: 'रमेश मिस्त्री'
    },
    location: {
      en: 'Rajarhat, Kolkata',
      bn: 'রাজারহাট, কলকাতা',
      hi: 'राजारहाट, कोलकाता'
    },
    rate: {
      en: '₹150 / day',
      bn: '₹১৫০ / দিন',
      hi: '₹150 / दिन'
    },
    phone: '+919830011223',
    ownerPhone: 'system',
    image: ''
  },
  {
    id: 2,
    name: {
      en: '20ft Aluminum Extension Ladder',
      bn: '২০ ফুট অ্যালুমিনিয়াম লম্বা মই',
      hi: '20 फीट एल्युमिनियम लंबी सीढ़ी'
    },
    owner: {
      en: 'Karim Electricals',
      bn: 'করিম ইলেকট্রিক্যালস',
      hi: 'करीम इलेक्ट्रिकल्स'
    },
    location: {
      en: 'Salt Lake, Sector 5',
      bn: 'সল্টলেক, সেক্টর ৫',
      hi: 'सॉल्ट लेक, सेक्टर 5'
    },
    rate: {
      en: '₹120 / day',
      bn: '₹১২০ / দিন',
      hi: '₹120 / दिन'
    },
    phone: '+919830044556',
    ownerPhone: 'system',
    image: ''
  }
];

const COPY = {
  bn: {
    mapTitle: 'কাছাকাছি কাজের ও টুলস ম্যাপ',
    mapSub: 'আপনার এলাকার কাছাকাছি যাচাইকৃত কাজগুলো নিচে দেখুন',
    toolsTitle: 'যন্ত্রপাতি ও টুলস শেয়ারিং',
    addToolBtn: '+ টুল যোগ করুন',
    callOwner: 'মালিককে কল করুন',
    reelsTitle: 'স্কিল রিলস ও শ্রমিক অধিকার',
    uploadReelBtn: '+ ভিডিও আপলোড করুন',
    verifiedDemo: 'যাচাইকৃত কাজের ভিডিও',
    videoErrorMsg: 'ভিডিও ফরম্যাট সাপোর্ট করছে না (H.264 MP4 আপলোড করুন)',
    uploading: 'সার্ভারে আপলোড হচ্ছে...',
    deleteConfirmReel: 'আপনি কি নিশ্চিত যে আপনার এই ভিডিওটি ডিলিট করতে চান?',
    deleteConfirmTool: 'আপনি কি নিশ্চিত যে আপনার এই টুলটি ডিলিট করতে চান?',
    likeBtn: 'পছন্দ',
    commentBtn: 'মন্তব্য',
    commentPlaceholder: 'কাজের প্রশংসা বা প্রশ্ন লিখুন...',
    noComments: 'এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্য করুন!',
    rightsTitle: 'শ্রমিক অধিকার ও সুরক্ষা (Rojgar Adhikar)',
    r1: 'ন্যূনতম মজুরি আইন: নির্ধারিত দৈনিক মজুরির কম দেওয়া বেআইনি।',
    r2: 'নিরাপদ কর্মস্থল: নির্মাণ বা ইলেকট্রিক কাজে হেলমেট ও গ্লাভস পাওয়া আপনার অধিকার।',
    r3: 'e-Shram ও দুর্ঘটনা বীমা: যেকোনো সমস্যায় ২৪x৭ হেল্পলাইন 112 বা 1800-345-6789-এ কল করুন।',
    modalReelTitle: 'আপনার কাজের ছোট ভিডিও আপলোড করুন',
    workerName: 'আপনার নাম',
    skillName: 'কাজের দক্ষতা (যেমন: ইলেকট্রিক / প্লাম্বিং / রান্না)',
    selectVideo: 'ভিডিও ফাইল বাছুন (MP4 / WebM)',
    publishReel: 'ভিডিও প্রকাশ করুন',
    modalToolTitle: 'নতুন যন্ত্রপাতি ভাড়ায় দিন',
    toolName: 'যন্ত্রপাতির নাম (যেমন: হাতুড়ি ড্রিল মেশিন / মই)',
    ownerName: 'মালিকের নাম',
    location: 'এলাকা',
    rate: 'দৈনিক ভাড়া (যেমন: ₹১৫০ / দিন)',
    phone: 'ফোন নম্বর',
    toolPhoto: 'যন্ত্রপাতির ছবি (ঐচ্ছিক)',
    publishTool: 'টুল প্রকাশ করুন'
  },
  hi: {
    mapTitle: 'नज़दीकी काम और टूल मैप',
    mapSub: 'आपके क्षेत्र के नज़दीकी सत्यापित काम नीचे देखें',
    toolsTitle: 'औज़ार और टूल शेयरिंग',
    addToolBtn: '+ टूल जोड़ें',
    callOwner: 'मालिक को कॉल करें',
    reelsTitle: 'स्किल रील्स और श्रमिक अधिकार',
    uploadReelBtn: '+ वीडियो अपलोड करें',
    verifiedDemo: 'सत्यापित काम का वीडियो',
    videoErrorMsg: 'वीडियो फ़ॉर्मेट सपोर्ट नहीं कर रहा (H.264 MP4 अपलोड करें)',
    uploading: 'सर्वर पर अपलोड हो रहा है...',
    deleteConfirmReel: 'क्या आप वाकई अपना यह वीडियो डिलीट करना चाहते हैं?',
    deleteConfirmTool: 'क्या आप वाकई अपना यह टूल डिलीट करना चाहते हैं?',
    likeBtn: 'लाइक',
    commentBtn: 'कमेंट',
    commentPlaceholder: 'काम की तारीफ़ या सवाल लिखें...',
    noComments: 'अभी कोई कमेंट नहीं है। पहला कमेंट करें!',
    rightsTitle: 'श्रमिक अधिकार और सुरक्षा (रोज़गार अधिकार)',
    r1: 'न्यूनतम मजदूरी कानून: तय दैनिक मजदूरी से कम देना गैरकानूनी है।',
    r2: 'सुरक्षित कार्यस्थल: निर्माण या बिजली के काम में हेलमेट और दस्ताने आपका अधिकार है।',
    r3: 'e-Shram और दुर्घटना बीमा: किसी भी समस्या में 112 या 1800-345-6789 पर कॉल करें।',
    modalReelTitle: 'अपने काम का छोटा वीडियो अपलोड करें',
    workerName: 'आपका नाम',
    skillName: 'काम का कौशल (जैसे: इलेक्ट्रीशियन / प्लंबिंग)',
    selectVideo: 'वीडियो फ़ाइल चुनें (MP4 / WebM)',
    publishReel: 'वीडियो प्रकाशित करें',
    modalToolTitle: 'नया औज़ार किराए पर दें',
    toolName: 'औज़ार का नाम (जैसे: हथौड़ा ड्रिल मशीन / सीढ़ी)',
    ownerName: 'मालिक का नाम',
    location: 'इलाका',
    rate: 'दैनिक किराया (जैसे: ₹150 / दिन)',
    phone: 'फ़ोन नंबर',
    toolPhoto: 'औज़ार की फ़ोटो (वैकल्पिक)',
    publishTool: 'टूल प्रकाशित करें'
  },
  en: {
    mapTitle: 'Nearby Jobs & Live Area Map',
    mapSub: 'Verified opportunities available around your location',
    toolsTitle: 'Community Tool Sharing',
    addToolBtn: '+ Add Tool',
    callOwner: 'Call Owner',
    reelsTitle: 'Skill Reels & Worker Rights',
    uploadReelBtn: '+ Upload Video',
    verifiedDemo: 'Verified Skill Demo',
    videoErrorMsg: 'Video format unsupported in browser (upload H.264 MP4)',
    uploading: 'Uploading to server...',
    deleteConfirmReel: 'Are you sure you want to delete your video?',
    deleteConfirmTool: 'Are you sure you want to delete your tool listing?',
    likeBtn: 'Like',
    commentBtn: 'Comment',
    commentPlaceholder: 'Write a comment or ask about this skill...',
    noComments: 'No comments yet. Be the first to comment!',
    rightsTitle: 'Worker Rights & Protection (Rojgar Adhikar)',
    r1: 'Minimum Wages Act: Paying below state-mandated daily wage is illegal.',
    r2: 'Workplace Safety: Protective gear (helmet, gloves) is mandatory for hazardous sites.',
    r3: 'e-Shram & Emergency Help: Call 112 or Labour Helpline 1800-345-6789 anytime.',
    modalReelTitle: 'Upload Your Work Skill Video',
    workerName: 'Your Name',
    skillName: 'Skill / Trade (e.g. House Wiring / Plumbing)',
    selectVideo: 'Choose Video File (MP4 / WebM)',
    publishReel: 'Publish Skill Reel',
    modalToolTitle: 'List a Tool for Rent / Sharing',
    toolName: 'Tool Name (e.g. Hammer Drill)',
    ownerName: 'Owner Name',
    location: 'Location',
    rate: 'Daily Rate (e.g. ₹150 / day)',
    phone: 'Contact Phone',
    toolPhoto: 'Tool Photo (Optional)',
    publishTool: 'Publish Tool'
  }
};

export default function OtherTabs({
  activeTab,
  jobs = [],
  tools: parentTools,
  setTools: setParentTools,
  reels = [],
  setReels,
  lang = 'en',
  searchQuery = ''
}) {
  const c = COPY[lang] || COPY.en;
  const currentUser = getCurrentUser();
  const currentUserPhone = getCurrentUserPhone();
  const cleanPhoneKey = currentUserPhone.replace(/\D/g, '').slice(-10);
  const currentUserKey = cleanPhoneKey || safeText(currentUser?.name, lang) || 'guest';

  const [localReels, setLocalReels] = useState(reels);
  const [brokenVideos, setBrokenVideos] = useState({});
  const [tools, setTools] = useState(
    Array.isArray(parentTools) && parentTools.length > 0 ? parentTools : INITIAL_TOOLS
  );
  const [showToolModal, setShowToolModal] = useState(false);
  const [toolForm, setToolForm] = useState({
    name: '',
    owner: safeText(currentUser?.name, lang),
    location: safeText(currentUser?.location, lang),
    rate: '₹150 / day',
    phone: currentUserPhone || '+919830011223',
    image: ''
  });

  const [showReelModal, setShowReelModal] = useState(false);
  const [isUploadingReel, setIsUploadingReel] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [reelForm, setReelForm] = useState({
    worker: safeText(currentUser?.name, lang),
    skill: '',
    duration: '15 sec'
  });

  const [openCommentsMap, setOpenCommentsMap] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  useEffect(() => {
    if (Array.isArray(reels) && reels.length > 0) {
      setLocalReels(reels);
    }
  }, [reels]);

  useEffect(() => {
    if (Array.isArray(parentTools) && parentTools.length > 0) {
      setTools(parentTools);
    }
  }, [parentTools]);

  const syncReelsState = (updater) => {
    setLocalReels((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (setReels) setReels(next);
      return next;
    });
  };

  const syncToolsState = (updater) => {
    setTools((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (setParentTools) setParentTools(next);
      return next;
    });
  };

  const fetchSharedData = () => {
    fetch(`${API_BASE}/tools?t=${Date.now()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) syncToolsState(data);
      })
      .catch(() => {});

    fetch(`${API_BASE}/reels?t=${Date.now()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          syncReelsState(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchSharedData();
  }, [activeTab, currentUserKey]);

  const getLocalized = (val) => safeText(val, lang);

  const matchesSearch = (itemFields) => {
    if (!searchQuery || !searchQuery.trim() || searchQuery === '__NO_MATCH__') return true;
    const q = searchQuery.toLowerCase().trim();
    return itemFields.some((field) => {
      if (!field) return false;
      if (typeof field === 'object') {
        return Object.values(field).some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      }
      return String(field).toLowerCase().includes(q);
    });
  };

  const handleToggleLike = async (reelId) => {
    syncReelsState((prev) =>
      prev.map((r) => {
        if (String(r._id || r.id) !== String(reelId)) return r;
        const existingLikes = Array.isArray(r.likes) ? r.likes : [];
        const hasLiked = existingLikes.includes(currentUserKey);
        const updatedLikes = hasLiked
          ? existingLikes.filter((k) => k !== currentUserKey)
          : [...existingLikes, currentUserKey];
        return { ...r, likes: updatedLikes };
      })
    );

    try {
      const res = await fetch(`${API_BASE}/reels/${reelId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPhone: cleanPhoneKey || currentUserPhone,
          userName: safeText(currentUser?.name, lang) || 'Worker'
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.likes)) {
          syncReelsState((prev) =>
            prev.map((r) =>
              String(r._id || r.id) === String(reelId) ? { ...r, likes: data.likes } : r
            )
          );
        }
      }
    } catch {}
  };

  const handleAddComment = async (e, reelId) => {
    e.preventDefault();
    const text = String(commentInputs[reelId] || '').trim();
    if (!text) return;

    const tempComment = {
      id: Date.now(),
      userName: safeText(currentUser?.name, lang) || 'Worker',
      userPhone: cleanPhoneKey,
      text,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setCommentInputs((prev) => ({ ...prev, [reelId]: '' }));
    syncReelsState((prev) =>
      prev.map((r) => {
        if (String(r._id || r.id) !== String(reelId)) return r;
        const existingComments = Array.isArray(r.comments) ? r.comments : [];
        return { ...r, comments: [...existingComments, tempComment] };
      })
    );

    try {
      const res = await fetch(`${API_BASE}/reels/${reelId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: safeText(currentUser?.name, lang) || 'Worker',
          userPhone: cleanPhoneKey || currentUserPhone,
          text
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.comments)) {
          syncReelsState((prev) =>
            prev.map((r) =>
              String(r._id || r.id) === String(reelId) ? { ...r, comments: data.comments } : r
            )
          );
        }
      }
    } catch {}
  };

  const handleToolImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setToolForm((prev) => ({
        ...prev,
        image: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  // INSTANT REEL UPLOAD (Optimistic UI + Background Server Sync)
  const handlePublishReel = async (e) => {
    e.preventDefault();
    if (!reelForm.worker.trim() || !reelForm.skill.trim() || !videoFile || isUploadingReel) return;

    const selectedFile = videoFile;
    const workerName = reelForm.worker.trim();
    const skillName = reelForm.skill.trim();
    const tempId = `temp_reel_${Date.now()}`;
    const localPreviewUrl = URL.createObjectURL(selectedFile);

    // ১. সাথে সাথে স্ক্রিনে প্রিভিউ দেখানো ও মডাল বন্ধ করা
    const optimisticReel = {
      id: tempId,
      _id: tempId,
      worker: workerName,
      skill: skillName,
      duration: reelForm.duration || '15 sec',
      videoUrl: localPreviewUrl,
      ownerPhone: currentUserPhone,
      likes: [],
      comments: []
    };

    syncReelsState((prev) => [optimisticReel, ...prev]);
    setShowReelModal(false);
    setReelForm({ worker: safeText(currentUser?.name, lang), skill: '', duration: '15 sec' });
    setVideoFile(null);
    setIsUploadingReel(true);

    // ২. ব্যাকগ্রাউন্ডে সার্ভারে আপলোড করে আসল ডাটা দিয়ে রিপ্লেস করা
    try {
      const extMatch = selectedFile.name.match(/\.[a-zA-Z0-9]+$/);
      const ext = extMatch ? extMatch[0] : '.mp4';

      const params = new URLSearchParams({
        worker: workerName,
        skill: skillName,
        ownerPhone: currentUserPhone,
        ext
      });

      const res = await fetch(`${API_BASE}/reels/upload-file?${params.toString()}`, {
        method: 'POST',
        headers: {
          'Content-Type': selectedFile.type || 'application/octet-stream'
        },
        body: selectedFile
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        const savedReel = data?.reel || data;
        if (savedReel && typeof savedReel === 'object' && savedReel.videoUrl) {
          syncReelsState((prev) =>
            prev.map((r) => (String(r.id || r._id) === tempId ? savedReel : r))
          );
        } else {
          await fetchSharedData();
        }
      } else {
        const errText = await res.text();
        alert(`Upload Warning (${res.status}): ${errText}`);
      }
    } catch (err) {
      alert(`Network Error: ${err.message}. Make sure "node server.js" is running.`);
    } finally {
      setIsUploadingReel(false);
    }
  };

  const handleDeleteReel = async (reel) => {
    const reelId = reel._id || reel.id;
    if (!window.confirm(c.deleteConfirmReel)) return;

    syncReelsState((prev) => prev.filter((r) => String(r._id || r.id) !== String(reelId)));
    try {
      await fetch(
        `${API_BASE}/reels/${reelId}?phone=${encodeURIComponent(currentUserPhone)}`,
        { method: 'DELETE' }
      );
    } catch {}
  };

  // INSTANT TOOL UPLOAD (Optimistic UI + Background Server Sync)
  const handlePublishTool = async (e) => {
    e.preventDefault();
    if (!toolForm.name.trim() || !toolForm.location.trim()) return;

    const tempId = Date.now();
    const newTool = {
      id: tempId,
      _id: tempId,
      name: toolForm.name.trim(),
      owner: String(toolForm.owner || '').trim() || safeText(currentUser?.name, lang) || 'Owner',
      location: toolForm.location.trim(),
      rate: String(toolForm.rate || '₹150 / day').trim(),
      phone: String(toolForm.phone || currentUserPhone || '+919830011223').trim(),
      image: toolForm.image || '',
      ownerPhone: currentUserPhone
    };

    // ১. সাথে সাথে স্ক্রিনে যোগ করা ও মডাল বন্ধ করা
    syncToolsState((prev) => [newTool, ...prev]);
    setToolForm({
      name: '',
      owner: safeText(currentUser?.name, lang),
      location: safeText(currentUser?.location, lang),
      rate: '₹150 / day',
      phone: currentUserPhone || '+919830011223',
      image: ''
    });
    setShowToolModal(false);

    // ২. ব্যাকগ্রাউন্ডে সার্ভারে সেভ করা
    try {
      const res = await fetch(`${API_BASE}/tools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTool)
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        const savedTool = data?.tool || data;
        if (savedTool && typeof savedTool === 'object') {
          syncToolsState((prev) =>
            prev.map((t) => (String(t.id || t._id) === String(tempId) ? { ...newTool, ...savedTool } : t))
          );
        }
      }
    } catch {}
  };

  const handleDeleteTool = async (tool) => {
    const toolId = tool._id || tool.id;
    if (!window.confirm(c.deleteConfirmTool)) return;
    syncToolsState((prev) => prev.filter((t) => String(t._id || t.id) !== String(toolId)));
    try {
      await fetch(`${API_BASE}/tools/${toolId}`, { method: 'DELETE' });
    } catch {}
  };

  if (activeTab === 'map') {
    return (
      <section className="space-y-4 animate-fade-up">
        <div className="bg-white/95 border border-amber-200 rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#7C1D1D]">
            <MapPin size={22} />
            <h2 className="text-xl font-extrabold">{c.mapTitle}</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">{c.mapSub}</p>

          <div className="rounded-2xl overflow-hidden border border-amber-200 h-60 bg-amber-50">
            <iframe
              title="Rojgar Mitra Kolkata Map"
              className="w-full h-full border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=88.38%2C22.54%2C88.50%2C22.62&layer=mapnik&marker=22.58%2C88.44"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {jobs.map((job, idx) => (
            <div
              key={job._id || job.id || idx}
              className="bg-white/95 border border-amber-200/80 rounded-2xl p-4 flex items-center justify-between gap-3 card-hover-lift"
            >
              <div>
                <h3 className="font-bold text-slate-900">
                  {getLocalized(job.title)}
                </h3>
                <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                  <MapPin size={13} className="text-[#7C1D1D]" />
                  {getLocalized(job.location)} •{' '}
                  <span className="font-bold text-[#991B1B]">
                    {getLocalized(job.wage)}
                  </span>
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  getLocalized(job.location)
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-full bg-[#7C1D1D] text-white text-xs font-bold"
              >
                Google Maps ↗
              </a>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (activeTab === 'tools') {
    const visibleTools = tools.filter((tool) =>
      matchesSearch([tool.name, tool.owner, tool.location])
    );

    return (
      <section className="space-y-4 animate-fade-up">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-900">
            <Wrench size={22} className="text-[#7C1D1D]" />
            <h2 className="text-xl font-extrabold">{c.toolsTitle}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setToolForm((prev) => ({
                ...prev,
                owner: prev.owner || safeText(currentUser?.name, lang),
                location: prev.location || safeText(currentUser?.location, lang),
                phone: prev.phone || currentUserPhone || '+919830011223'
              }));
              setShowToolModal(true);
            }}
            className="px-4 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            {c.addToolBtn}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {visibleTools.map((tool, idx) => {
            const toolKey = tool._id || tool.id || idx;
            const isOwner =
              cleanPhoneKey &&
              String(tool.ownerPhone || '').replace(/\D/g, '').slice(-10) === cleanPhoneKey;

            return (
              <div
                key={toolKey}
                className="bg-white/95 border border-amber-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3 card-hover-lift"
              >
                {tool.image && (
                  <img
                    src={tool.image}
                    alt={getLocalized(tool.name)}
                    className="w-full h-36 object-cover rounded-xl border border-amber-100"
                  />
                )}

                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-base text-slate-900">
                      {getLocalized(tool.name)}
                    </h3>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTool(tool)}
                        title="Delete Tool"
                        className="p-2 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 transition cursor-pointer shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    👤 {getLocalized(tool.owner)}
                    {tool.location ? ` • 📍 ${getLocalized(tool.location)}` : ''}
                  </p>
                  <p className="text-sm font-extrabold text-[#991B1B]">
                    {getLocalized(tool.rate || tool.rent)}
                  </p>
                </div>

                <a
                  href={`tel:${getLocalized(tool.phone || '+919830011223')}`}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Phone size={14} /> {c.callOwner}
                </a>
              </div>
            );
          })}
        </div>

        {showToolModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-up">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {c.modalToolTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowToolModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handlePublishTool} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder={c.toolName}
                  value={toolForm.name}
                  onChange={(e) =>
                    setToolForm({ ...toolForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={c.ownerName}
                  value={toolForm.owner}
                  onChange={(e) =>
                    setToolForm({ ...toolForm, owner: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={c.location}
                  value={toolForm.location}
                  onChange={(e) =>
                    setToolForm({ ...toolForm, location: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={c.rate}
                    value={toolForm.rate}
                    onChange={(e) =>
                      setToolForm({ ...toolForm, rate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={c.phone}
                    value={toolForm.phone}
                    onChange={(e) =>
                      setToolForm({ ...toolForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <label className="block text-xs font-bold text-slate-600">
                  {c.toolPhoto}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleToolImageChange}
                    className="mt-1 block w-full text-xs text-slate-500"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#7C1D1D] text-white font-bold text-sm cursor-pointer"
                >
                  {c.publishTool}
                </button>
              </form>
            </div>
          </div>
        )}
      </section>
    );
  }

  // SKILL REELS TAB (With Cross-Profile Likes & Comments)
  const visibleReels = localReels.filter((reel) =>
    matchesSearch([reel.skill, reel.worker, reel.title])
  );

  return (
    <section className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-900">
          <Video size={22} className="text-[#7C1D1D]" />
          <h2 className="text-xl font-extrabold">{c.reelsTitle}</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setReelForm((prev) => ({
              ...prev,
              worker: prev.worker || safeText(currentUser?.name, lang)
            }));
            setShowReelModal(true);
          }}
          className="px-4 py-2 rounded-full bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Upload size={14} />
          <span>{c.uploadReelBtn}</span>
        </button>
      </div>

      {isUploadingReel && (
        <div className="bg-amber-50 border border-amber-300 text-[#7C1D1D] text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#7C1D1D] animate-ping" />
          <span>{c.uploading}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleReels.map((reel, idx) => {
          const reelId = reel._id || reel.id || idx;
          const isOwner =
            cleanPhoneKey &&
            String(reel.ownerPhone || '').replace(/\D/g, '').slice(-10) === cleanPhoneKey;
          const likesArr = Array.isArray(reel.likes) ? reel.likes : [];
          const commentsArr = Array.isArray(reel.comments) ? reel.comments : [];
          const isLiked = likesArr.includes(currentUserKey);
          const isCommentsOpen = Boolean(openCommentsMap[reelId]);
          const hasVideoError = Boolean(brokenVideos[reelId]);

          return (
            <div
              key={reelId}
              className="bg-white/95 border border-amber-200 rounded-2xl p-4 shadow-xs space-y-3 card-hover-lift"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    {getLocalized(reel.skill)}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    👷 {getLocalized(reel.worker)} • ⏱️ {reel.duration || '15 sec'}
                  </p>
                </div>

                {isOwner && (
                  <button
                    type="button"
                    onClick={() => handleDeleteReel(reel)}
                    title="Delete My Video"
                    className="p-2 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 transition cursor-pointer shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              {reel.videoUrl && !hasVideoError ? (
                <video
                  src={reel.videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onError={() =>
                    setBrokenVideos((prev) => ({ ...prev, [reelId]: true }))
                  }
                  className="w-full h-48 rounded-xl bg-slate-900 object-contain border border-amber-100"
                />
              ) : (
                <div className="w-full h-40 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200 flex flex-col items-center justify-center text-center p-3">
                  <Video size={28} className="text-[#7C1D1D] mb-1" />
                  <p className="text-xs font-bold text-[#7C1D1D]">
                    {c.verifiedDemo} ({getLocalized(reel.worker)})
                  </p>
                  {hasVideoError && (
                    <p className="text-[11px] text-slate-600 mt-1">
                      {c.videoErrorMsg}
                    </p>
                  )}
                </div>
              )}

              {/* Like & Comment Action Bar */}
              <div className="flex items-center gap-2 pt-1 border-t border-amber-100">
                <button
                  type="button"
                  onClick={() => handleToggleLike(reelId)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition active:scale-95 cursor-pointer ${
                    isLiked
                      ? 'bg-rose-50 text-rose-600 border-rose-300'
                      : 'bg-slate-50 hover:bg-amber-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Heart
                    size={15}
                    className={isLiked ? 'fill-rose-600 text-rose-600' : ''}
                  />
                  <span>
                    {c.likeBtn} ({likesArr.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOpenCommentsMap((prev) => ({
                      ...prev,
                      [reelId]: !prev[reelId]
                    }))
                  }
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-700 border border-slate-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <MessageCircle size={15} className="text-[#7C1D1D]" />
                  <span>
                    {c.commentBtn} ({commentsArr.length})
                  </span>
                </button>
              </div>

              {/* Expandable Comments Section */}
              {isCommentsOpen && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2.5">
                  <div className="max-h-32 overflow-y-auto space-y-1.5">
                    {commentsArr.length === 0 ? (
                      <p className="text-[11px] text-slate-500 text-center py-1">
                        {c.noComments}
                      </p>
                    ) : (
                      commentsArr.map((cm, cIdx) => (
                        <div
                          key={cm.id || cIdx}
                          className="bg-white rounded-lg px-2.5 py-1.5 border border-amber-100 text-xs"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-[#7C1D1D]">
                            <span>{cm.userName}</span>
                            <span className="text-slate-400">{cm.createdAt}</span>
                          </div>
                          <p className="text-slate-800 mt-0.5">{cm.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => handleAddComment(e, reelId)}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      placeholder={c.commentPlaceholder}
                      value={commentInputs[reelId] || ''}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [reelId]: e.target.value
                        }))
                      }
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs focus:outline-none focus:border-[#7C1D1D]"
                    />
                    <button
                      type="submit"
                      className="p-2 rounded-lg bg-[#7C1D1D] hover:bg-[#5C1212] text-white cursor-pointer"
                      aria-label="Send comment"
                    >
                      <Send size={13} />
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-300 rounded-3xl p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-[#7C1D1D]">
          <Scale size={20} />
          <h3 className="font-extrabold text-base sm:text-lg">
            {c.rightsTitle}
          </h3>
        </div>
        <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
          <li className="flex items-start gap-2">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>{c.r1}</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>{c.r2}</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>{c.r3}</span>
          </li>
        </ul>
      </div>

      {showReelModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {c.modalReelTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowReelModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePublishReel} className="space-y-3">
              <input
                type="text"
                required
                placeholder={c.workerName}
                value={reelForm.worker}
                onChange={(e) =>
                  setReelForm({ ...reelForm, worker: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder={c.skillName}
                value={reelForm.skill}
                onChange={(e) =>
                  setReelForm({ ...reelForm, skill: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />

              <label className="block text-xs font-bold text-slate-600">
                {c.selectVideo}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/*"
                  required
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="mt-1 block w-full text-xs text-slate-500"
                />
              </label>

              <button
                type="submit"
                disabled={isUploadingReel}
                className="w-full py-3 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {isUploadingReel ? c.uploading : c.publishReel}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
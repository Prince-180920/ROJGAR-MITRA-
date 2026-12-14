import React, { useState, useEffect, useRef } from 'react';
import {
  Briefcase,
  Wrench,
  Film,
  User as UserIcon,
  ShieldAlert,
  Mic,
  Volume2,
  Square,
  Search,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  LogOut,
  PhoneCall,
  Camera,
  ArrowLeft,
  Phone,
  Coins,
  AudioWaveform,
  ImagePlus,
  RefreshCw,
  X,
  Hammer,
  Plug,
  Truck,
  HardHat,
  Car,
  Play,
  Pause,
  Delete,
  Scissors,
  Drill,
  Clapperboard,
  Video,
  Clock,
  Star,
  ClipboardCheck
} from 'lucide-react';
import AuthFlow from './components/AuthFlow.jsx';
import { API_BASE_URL } from './api/api';
import { safeText } from './safeText.js';

const USER_STORAGE_KEY = 'rojgar_mitra_user_v1';
const LANG_STORAGE_KEY = 'rojgar_mitra_lang_v1';

const LANG_OPTIONS = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাং' },
  { code: 'hi', label: 'हिं' }
];

const LOCATION_COORDS = {
  kolkata: [22.5726, 88.3639],
  howrah: [22.5958, 88.2636],
  'salt lake': [22.5867, 88.4172],
  bidhannagar: [22.5804, 88.4195],
  rajarhat: [22.6164, 88.4896],
  newtown: [22.5937, 88.4847],
  dum: [22.6289, 88.4211],
  dumdum: [22.6289, 88.4211],
  sealdah: [22.5698, 88.3698],
  barrackpore: [22.7606, 88.3709],
  murshidabad: [24.1758, 88.2802]
};

function resolveCoordsForLocation(rawLocation = '') {
  const lower = String(rawLocation || '').trim().toLowerCase();
  if (!lower) return [22.5726, 88.3639];
  for (const [key, coords] of Object.entries(LOCATION_COORDS)) {
    if (lower.includes(key)) {
      return coords;
    }
  }
  return [22.5726, 88.3639];
}

function ensureLeafletLoaded() {
  return new Promise((resolve, reject) => {
    if (window.L && typeof window.L.map === 'function') {
      resolve(window.L);
      return;
    }

    if (!document.querySelector('link[data-leaflet-css="true"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.setAttribute('data-leaflet-css', 'true');
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector('script[data-leaflet-js="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.L));
      existingScript.addEventListener('error', reject);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-leaflet-js', 'true');
    script.onload = () => {
      if (window.L && typeof window.L.map === 'function') {
        resolve(window.L);
      } else {
        reject(new Error('Leaflet failed to initialize'));
      }
    };
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function DetailLocationMap({ locationText, titleText }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const [lat, lng] = resolveCoordsForLocation(locationText);

    ensureLeafletLoaded()
      .then((L) => {
        if (cancelled || !mapContainerRef.current || !L) return;

        if (mapInstanceRef.current) {
          try {
            mapInstanceRef.current.remove();
          } catch {}
          mapInstanceRef.current = null;
        }

        const map = L.map(mapContainerRef.current, {
          center: [lat, lng],
          zoom: 13,
          scrollWheelZoom: false
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        const pin = L.circleMarker([lat, lng], {
          radius: 9,
          color: '#7C1D1D',
          weight: 3,
          fillColor: '#EF4444',
          fillOpacity: 0.9
        }).addTo(map);

        if (titleText || locationText) {
          pin.bindPopup(`<strong>${titleText || locationText}</strong><br/>${locationText || ''}`);
        }

        mapInstanceRef.current = map;

        setTimeout(() => {
          if (!cancelled && mapInstanceRef.current) {
            try {
              mapInstanceRef.current.invalidateSize();
            } catch {}
          }
        }, 120);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch {}
        mapInstanceRef.current = null;
      }
    };
  }, [locationText, titleText]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height: '176px', width: '100%', zIndex: 1 }}
      className="bg-amber-50/70"
    />
  );
}

const QUICK_SKILL_CHIPS = [
  {
    key: 'carpenter',
    query: 'Carpenter',
    labels: {
      en: 'Carpenter',
      bn: 'কাঠমিস্ত্রি (Carpenter)',
      hi: 'बढ़ई (Carpenter)'
    },
    Icon: Hammer
  },
  {
    key: 'electrician',
    query: 'Electrician',
    labels: {
      en: 'Electrician',
      bn: 'ইলেকট্রিশিয়ান (Electrician)',
      hi: 'इलेक्ट्रीशियन (Electrician)'
    },
    Icon: Plug
  },
  {
    key: 'delivery',
    query: 'Delivery',
    labels: {
      en: 'Delivery',
      bn: 'ডেলিভারি (Delivery)',
      hi: 'डिलीवरी (Delivery)'
    },
    Icon: Truck
  },
  {
    key: 'laborer',
    query: 'Laborer',
    labels: {
      en: 'Laborer',
      bn: 'লেবার / মজদুর (Laborer)',
      hi: 'मज़दूर (Laborer)'
    },
    Icon: HardHat
  },
  {
    key: 'driver',
    query: 'Driver',
    labels: {
      en: 'Driver',
      bn: 'ড্রাইভার (Driver)',
      hi: 'ड्राइवर (Driver)'
    },
    Icon: Car
  }
];

const QUICK_TOOL_CHIPS = [
  {
    key: 'hammer',
    query: 'hammer',
    labels: {
      en: 'Hammer & Chisels',
      bn: 'হাতুড়ি ও বাটাল (Hammer & Chisels)',
      hi: 'हथौड़ा व छेनी (Hammer & Chisels)'
    },
    Icon: Hammer
  },
  {
    key: 'saw',
    query: 'saw',
    labels: {
      en: 'Saws & Blades',
      bn: 'করাত ও কাটার (Saws & Blades)',
      hi: 'आरी व ब्लेड (Saws & Blades)'
    },
    Icon: Scissors
  },
  {
    key: 'drill',
    query: 'drill',
    labels: {
      en: 'Drills & Drivers',
      bn: 'ড্রিল ও স্ক্রু-ড্রাইভার (Drills & Drivers)',
      hi: 'ड्रिल व स्क्रूड्राइवर (Drills & Drivers)'
    },
    Icon: Drill
  },
  {
    key: 'safety',
    query: 'safety',
    labels: {
      en: 'Safety Gear',
      bn: 'সেফটি হেলমেট ও কিট (Safety Gear)',
      hi: 'सेफ्टी हेलमेट व किट (Safety Gear)'
    },
    Icon: HardHat
  },
  {
    key: 'ladder',
    query: 'ladder',
    labels: {
      en: 'Ladder & Scaffolding',
      bn: 'মই ও সিঁড়ি (Ladder & Scaffolding)',
      hi: 'सीढ़ी व मचान (Ladder & Scaffolding)'
    },
    Icon: Wrench
  }
];

const QUICK_REEL_CHIPS = [
  {
    key: 'carpentry',
    query: 'carpenter',
    labels: {
      en: 'Carpentry Videos',
      bn: 'কাঠমিস্ত্রির কাজ (Carpentry Videos)',
      hi: 'बढ़ई का काम (Carpentry Videos)'
    },
    Icon: Hammer
  },
  {
    key: 'wiring',
    query: 'wiring',
    labels: {
      en: 'Electrical Wiring',
      bn: 'ইলেকট্রিক ওয়্যারিং (Electrical Wiring)',
      hi: 'इलेक्ट्रिक वायरिंग (Electrical Wiring)'
    },
    Icon: Plug
  },
  {
    key: 'masonry',
    query: 'mason',
    labels: {
      en: 'Masonry & Construction',
      bn: 'রাজমিস্ত্রির কাজ (Masonry & Construction)',
      hi: 'राजमिस्त्री का काम (Masonry & Construction)'
    },
    Icon: HardHat
  },
  {
    key: 'delivery',
    query: 'delivery',
    labels: {
      en: 'Delivery Training',
      bn: 'ডেলিভারি প্রশিক্ষণ (Delivery Training)',
      hi: 'डिलीवरी प्रशिक्षण (Delivery Training)'
    },
    Icon: Truck
  },
  {
    key: 'driving',
    query: 'driver',
    labels: {
      en: 'Driving Videos',
      bn: 'ড্রাইভিং ও ট্র্যাফিক (Driving Videos)',
      hi: 'ड्राइविंग वीडियो (Driving Videos)'
    },
    Icon: Car
  }
];

function normalizePhone10(val) {
  return String(val || '').replace(/\D/g, '').slice(-10);
}

function getItemIdentifier(item) {
  if (!item || typeof item !== 'object') return '';
  if (item._id !== undefined && item._id !== null && String(item._id).trim()) {
    return String(item._id).trim();
  }
  if (item.id !== undefined && item.id !== null && String(item.id).trim()) {
    return String(item.id).trim();
  }
  return '';
}

function getLocalizedField(rawVal, targetLang = 'en') {
  if (!rawVal) return '';
  if (typeof rawVal === 'string') return rawVal.trim();
  if (typeof rawVal === 'object') {
    const langKey = ['en', 'bn', 'hi'].includes(targetLang) ? targetLang : 'en';
    const picked = rawVal[langKey] || rawVal.en || rawVal.bn || rawVal.hi || '';
    if (typeof picked === 'string') return picked.trim();
  }
  return safeText(rawVal, targetLang).trim();
}

function sanitizeForSpeech(text, targetLang = 'en') {
  let spoken = String(text || '').trim();
  if (!spoken) return '';

  if (targetLang === 'bn') {
    spoken = spoken.replace(/₹/g, ' টাকা ');
    spoken = spoken.replace(/\//g, ' প্রতি ');
  } else if (targetLang === 'hi') {
    spoken = spoken.replace(/₹/g, ' रुपये ');
    spoken = spoken.replace(/\//g, ' प्रति ');
  } else {
    spoken = spoken.replace(/₹/g, ' rupees ');
    spoken = spoken.replace(/\//g, ' per ');
  }

  return spoken.replace(/\s+/g, ' ').trim().slice(0, 180);
}

function isGenericJobRequest(queryText = '') {
  const q = String(queryText || '').trim().toLowerCase();
  if (!q) return false;
  const genericPhrases = [
    'kaj chai',
    'kaaj chai',
    'kono kaj chai',
    'কাজ চাই',
    'কাজ লাগবে',
    'কাজ খুঁজছি',
    'job',
    'jobs',
    'want job',
    'need job',
    'need work',
    'kaam chahiye',
    'काम चाहिए',
    'काम खोज रहा'
  ];
  return genericPhrases.some((phrase) => q === phrase || q.includes(phrase));
}

function BrandLogo({ size = 48 }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-[#FFFDF7] text-[#7C1D1D] font-black flex items-center justify-center shrink-0 select-none shadow-md border-2 border-amber-300 text-[10px]"
      >
        RM
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-[#FFFDF7] p-0.5 flex items-center justify-center shrink-0 shadow-md border-2 border-amber-300 overflow-hidden"
    >
      <img
        src="/logo.png"
        alt="Rojgar Mitra"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
}

function InlineLanguagePicker({ lang = 'en', onChange }) {
  return (
    <div className="inline-flex items-center rounded-full px-1 py-0.5 border border-amber-300/70 bg-[#4A0B0B]/95 text-amber-100 shadow-inner">
      {LANG_OPTIONS.map((item, idx) => {
        const active = lang === item.code;
        return (
          <React.Fragment key={item.code}>
            {idx > 0 && <span className="text-amber-200/35 text-xs select-none">|</span>}
            <button
              type="button"
              onClick={() => onChange && onChange(item.code)}
              className={`px-2.5 py-1 rounded-full text-xs font-extrabold cursor-pointer transition ${
                active
                  ? 'bg-amber-400 text-[#3B0808] shadow-xs'
                  : 'text-amber-100/90 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

const UI_TEXT = {
  en: {
    appName: 'Rojgar Mitra',
    tagline: 'Trusted Jobs & Voice Support (চাকরি ও ভয়েস সাপোর্ট)',
    loginBtn: 'Login / Sign Up',
    logout: 'Logout',
    guestName: 'Guest User',
    guestRole: 'Visitor',
    tabJobs: 'Jobs',
    tabTools: 'Tools',
    tabReels: 'Video / Reels',
    tabProfile: 'Profile',
    sosBtn: 'SOS',
    backBtn: 'Back',
    returnBtn: 'Go Back',
    clearFilterBtn: 'Clear',
    activeJobsTitle: 'Jobs for You',
    allJobsFilter: 'All Jobs',
    myPostedFilter: 'My Posted',
    voiceAssistant: 'Voice Job Search',
    voiceSub: 'Tap here & speak: "Kolkata job" | এখানে ছুঁয়ে মুখে বলুন: "কলকাতায় কাজ"',
    listenGuideBtn: 'Listen to Guide',
    playLabel: 'Play',
    quickTradeTitle: 'Quick trade selector',
    guideSpeechText: 'Tap and speak what work you want, like carpenter, electrician, delivery, laborer, or driver.',
    needJobSuggestion: (availableTitles = '') =>
      availableTitles
        ? `You asked for work. Suggestion: you can search for ${availableTitles}, or say a work name and area like Kolkata carpenter.`
        : 'You asked for work. Suggestion: try carpenter, electrician, delivery, laborer, or driver in your area.',
    noMatchSuggestion: (q) =>
      `No job found for "${q}". Suggestion: try carpenter, electrician, delivery, laborer, or driver.`,
    noToolMatchSuggestion: (q) =>
      `No tool found for "${q}". Suggestion: try hammer, saw, drill, safety gear, or ladder.`,
    noReelMatchSuggestion: (q) =>
      `No video reel found for "${q}". Suggestion: try carpentry, wiring, masonry, delivery, or driving.`,
    formatToolSpeech: (idx, total, name, location, rent) =>
      `Tool ${idx} of ${total}: ${name}${location ? `, ${location}` : ''}${rent ? `, ${rent}` : ''}`,
    formatReelSpeech: (idx, total, caption) =>
      `Video ${idx} of ${total}: ${caption}`,
    tapToSpeak: 'Tap to Speak',
    listeningBadge: 'Listening...',
    askBtn: 'Find Jobs',
    stopVoice: 'Stop Voice',
    voiceBarPrefix: 'Listen on Voice',
    speakingPrefix: 'AI Speaking',
    mistakePrefix: 'Mistake found',
    emptySearchErr: 'You did not type or speak any job or area. Suggestion: say carpenter, electrician, delivery, laborer, or driver.',
    missingTitleErr: 'Mistake: Please enter a job title before posting the job.',
    formatJobSpeech: (idx, total, title, location, wage) =>
      `Job ${idx} of ${total}: ${title}${location ? `, ${location}` : ''}${wage ? `, ${wage}` : ''}`,
    searchPlaceholder: 'Search job or area...',
    allLocations: 'Kolkata & Howrah',
    postJobBtn: 'Post Job',
    jobPhotoLabel: 'Job Photo (Required)',
    jobPhotoSub: 'Upload a photo of the work site, furniture, wiring, or task before posting.',
    uploadPhotoBtn: 'Upload Photo',
    takePhotoBtn: 'Take Photo',
    capturePhotoBtn: 'Capture Photo',
    retakePhotoBtn: 'Retake Photo',
    photoRequiredErr: 'Mistake: Please upload or capture a job photo before posting!',
    jobTitlePlaceholder: 'Job Title (e.g. Carpenter)',
    jobLocationPlaceholder: 'Location (e.g. Kolkata)',
    jobWagePlaceholder: 'Wage (e.g. ₹500 - ₹700 / Day)',
    jobDescPlaceholder: 'Short details',
    applyBtn: 'Apply Now',
    appliedBadge: 'Applied ✓',
    deleteBtn: 'Delete',
    onlyOwnerDeleteErr: 'Mistake: Only the person who posted this job can delete it.',
    onlyOwnerToolDeleteErr: 'Mistake: Only the person who shared this tool can delete it.',
    onlyOwnerReelDeleteErr: 'Mistake: Only the person who uploaded this reel can delete it.',
    deleteFailedErr: 'Could not delete from server. Please try again.',
    noJobs: 'No matching jobs found right now.',
    detailVoiceBar: 'Listen on Voice (Details in Voice)',
    verifiedBadge: 'Verified',
    defaultEmployer: 'Local Verified Employer',
    defaultToolOwner: 'Verified Tool Owner',
    defaultShift: '8:00 AM – 6:00 PM',
    defaultRating: '4.8 Rating',
    reqTitle: 'Required Qualifications & Benefits:',
    jobPerks: [
      'Must be healthy, active, and hard-working',
      'Aadhaar card or valid ID required',
      'Workplace safety & meal/break support available',
      'Timely daily or monthly payment assurance'
    ],
    toolPerks: [
      'Checked & working condition before handover',
      'Valid ID or contact verification required',
      'Flexible daily or weekly rental terms',
      'Direct owner pickup & support available'
    ],
    descHeading: 'Job Description & Responsibilities:',
    toolDescHeading: 'Tool Details & Usage Notes:',
    defaultJobDesc: 'Skilled local work with proper site guidance and timely wage settlement.',
    defaultToolDesc: 'Reliable work equipment available for local jobs and daily projects.',
    nearLocationLabel: 'Near your current area',
    listenVoiceBtn: 'Listen on Voice',
    applyConfirmBtn: 'Apply Now ✓',
    bookToolBtn: 'Book Tool Now ✓',
    callOwnerBtn: 'Call Owner',
    applicantsNote: '10+ workers applied • Full-time work',
    toolNote: 'Ready for pickup • Direct owner contact',
    toolsTitle: 'Working Tools & Equipment',
    toolsSub: 'Hammer, Saw, Drills, Safety Gear & Tools | হাতুড়ি, করাত, ড্রিল মেশিন ও কাজের সরঞ্জাম',
    quickToolTitle: 'Select a needed work tool quickly',
    toolVoiceDefault: 'Choose your needed work tool: hammer, saw, drill machine, or safety kit.',
    toolGuideSpeech: 'Tap and speak the tool you need, like hammer, saw, drill, safety gear, or ladder.',
    searchToolsBtn: 'Search Tools',
    searchToolPlaceholder: 'Search tool or area...',
    addToolBtn: 'Share Tool',
    toolPhotoLabel: 'Tool Photo (Required)',
    toolPhotoSub: 'Upload or capture a clear photo of the tool before sharing.',
    toolNamePlaceholder: 'Tool Name (e.g. Hammer / Drill Machine)',
    toolLocationPlaceholder: 'Location (e.g. Kolkata)',
    toolRentPlaceholder: 'Rent (e.g. ₹100 / Day)',
    saveToolBtn: 'Save Tool',
    missingToolErr: 'Mistake: Please enter a tool name before saving.',
    toolPhotoRequiredErr: 'Mistake: Please upload or capture a tool photo before sharing!',
    noTools: 'No tools listed yet.',
    reelsTitle: 'Work Tutorial Videos & Reels',
    reelsSub: 'Watch Videos to Learn Work: Carpentry, Wiring, Masonry, Driving & Delivery',
    quickReelTitle: 'Choose a work learning video',
    reelVoiceDefault: 'Speak which work learning video you want to watch, such as carpentry, wiring, masonry, or driving.',
    reelGuideSpeech: 'Speak which work learning video you want to watch, such as carpentry, wiring, masonry, or driving.',
    searchVideosBtn: 'Search Videos',
    searchReelPlaceholder: 'Search video or skill...',
    addReelBtn: 'Add Reel',
    reelVideoLabel: 'Upload Video from Storage (Required)',
    reelVideoSub: 'Select a video file directly from your phone or computer storage.',
    chooseVideoBtn: 'Choose Video File',
    changeVideoBtn: 'Change Video',
    reelCaptionPlaceholder: 'Reel Title / Skill (e.g. Woodwork Demo)',
    postReelBtn: 'Upload Reel',
    missingReelErr: 'Mistake: Please enter a reel title before uploading.',
    reelVideoRequiredErr: 'Mistake: Please select a video file directly from your device storage!',
    noReels: 'No reels uploaded yet.',
    sosTitle: 'Emergency SOS Alert',
    sosDesc: 'Send an immediate safety alert with your current location to support & nearby contacts.',
    sosConfirm: 'Send Emergency SOS',
    sosSent: 'Emergency SOS alert sent!'
  },
  bn: {
    appName: 'রোজগার মিত্র',
    tagline: 'চাকরি ও ভয়েস সাপোর্ট (Trusted Jobs & Voice Support)',
    loginBtn: 'লগইন / সাইন আপ',
    logout: 'লগআউট',
    guestName: 'অতিথি ব্যবহারকারী',
    guestRole: 'ভিজিটর',
    tabJobs: 'চাকরি (Jobs)',
    tabTools: 'টুলস (Tools)',
    tabReels: 'ভিডিও (Video / Reels)',
    tabProfile: 'প্রোফাইল (Profile)',
    sosBtn: 'SOS',
    backBtn: 'পেছনে',
    returnBtn: 'ফিরে যান',
    clearFilterBtn: 'মুছুন',
    activeJobsTitle: 'আপনার জন্য কাজ (Jobs for You)',
    allJobsFilter: 'সব কাজ (All Jobs)',
    myPostedFilter: 'আমার দেওয়া (My Posted)',
    voiceAssistant: 'মুখে বলুন ও কাজ খুঁজুন (Voice Job Search)',
    voiceSub: 'এখানে ছুঁয়ে মুখে বলুন: "কলকাতায় কাজ" | Tap here & speak: "Kolkata job"',
    listenGuideBtn: 'শুনে বুঝুন',
    playLabel: 'Play',
    quickTradeTitle: 'দ্রুত কাজের ধরন বেছে নিন',
    guideSpeechText: 'আপনি কী কাজ করতে চান মুখে বলুন, যেমন কাঠমিস্ত্রি, ইলেকট্রিশিয়ান, ডেলিভারি, মজদুর বা ড্রাইভার।',
    needJobSuggestion: (availableTitles = '') =>
      availableTitles
        ? `আপনি কাজ চেয়েছেন। সাজেশন: আপনি ${availableTitles} কাজের জন্য খুঁজতে পারেন, অথবা কাজের নাম ও জায়গা বলুন যেমন কলকাতায় কাঠমিস্ত্রি।`
        : 'আপনি কাজ চেয়েছেন। সাজেশন: আপনি কাঠমিস্ত্রি, ইলেকট্রিশিয়ান, ডেলিভারি, মজদুর বা ড্রাইভার কাজের জন্য খুঁজতে পারেন।',
    noMatchSuggestion: (q) =>
      `"${q}" এর জন্য কোনো কাজ পাওয়া যায়নি। সাজেশন: কাঠমিস্ত্রি, ইলেকট্রিশিয়ান, ডেলিভারি, মজদুর বা ড্রাইভার লিখে বা বলে খুঁজুন।`,
    noToolMatchSuggestion: (q) =>
      `"${q}" এর জন্য কোনো টুল পাওয়া যায়নি। সাজেশন: হাতুড়ি, করাত, ড্রিল, সেফটি কিট বা মই বলে বা লিখে খুঁজুন।`,
    noReelMatchSuggestion: (q) =>
      `"${q}" এর জন্য কোনো ভিডিও রিল পাওয়া যায়নি। সাজেশন: কাঠমিস্ত্রি, ওয়্যারিং, রাজমিস্ত্রি, ডেলিভারি বা ড্রাইভিং বলে খুঁজুন।`,
    formatToolSpeech: (idx, total, name, location, rent) =>
      `${total}টির মধ্যে ${idx} নম্বর টুল: ${name}${location ? `, ${location}` : ''}${rent ? `, ${rent}` : ''}`,
    formatReelSpeech: (idx, total, caption) =>
      `${total}টির মধ্যে ${idx} নম্বর ভিডিও: ${caption}`,
    tapToSpeak: 'ছুঁয়ে বলুন (Tap to Speak)',
    listeningBadge: 'শোনা হচ্ছে...',
    askBtn: 'কাজ খুঁজুন (Find Jobs)',
    stopVoice: 'ভয়েস বন্ধ করুন',
    voiceBarPrefix: 'ভয়েসে শুনুন',
    speakingPrefix: 'AI বলছে',
    mistakePrefix: 'ভুল ধরা পড়েছে',
    emptySearchErr: 'আপনি কোনো কাজের নাম বা জায়গা বলেননি বা লেখেননি। সাজেশন: কাঠমিস্ত্রি, ইলেকট্রিশিয়ান, ডেলিভারি, মজদুর বা ড্রাইভার বলুন বা লিখুন।',
    missingTitleErr: 'ভুল হয়েছে: কাজ পোস্ট করার আগে কাজের নাম লিখুন।',
    formatJobSpeech: (idx, total, title, location, wage) =>
      `${title}${location ? `, ${location}` : ''}${wage ? `, ${wage}` : ''} (${idx}/${total})`,
    searchPlaceholder: 'কাজ বা এলাকা খুঁজুন...',
    allLocations: 'কলকাতা ও হাওড়া (Kolkata & Howrah)',
    postJobBtn: 'নতুন কাজ দিন / Post Job',
    jobPhotoLabel: 'কাজের ছবি (বাধ্যতামূলক)',
    jobPhotoSub: 'কাজ পোস্ট করার আগে কাজের স্থান, আসবাব বা কাজের একটি ছবি আপলোড বা তুলুন।',
    uploadPhotoBtn: 'ছবি আপলোড করুন',
    takePhotoBtn: 'ছবি তুলুন',
    capturePhotoBtn: 'ক্যাপচার করুন',
    retakePhotoBtn: 'আবার তুলুন',
    photoRequiredErr: 'ভুল হয়েছে: কাজ পোস্ট করার আগে কাজের একটি ছবি আপলোড করুন বা তুলুন!',
    jobTitlePlaceholder: 'কাজের নাম (যেমন: কাঠমিস্ত্রি)',
    jobLocationPlaceholder: 'এলাকা (যেমন: কলকাতা)',
    jobWagePlaceholder: 'পারিশ্রমিক (যেমন: ₹500 - ₹700 / দিন)',
    jobDescPlaceholder: 'কাজের সংক্ষিপ্ত বিবরণ',
    applyBtn: 'আবেদন করুন (Apply Now)',
    appliedBadge: 'আবেদন করা হয়েছে ✓',
    deleteBtn: 'মুছে ফেলুন (Delete)',
    onlyOwnerDeleteErr: 'ভুল হয়েছে: যে ব্যক্তি এই কাজটি পোস্ট করেছেন, শুধু তিনিই এটি ডিলিট করতে পারবেন।',
    onlyOwnerToolDeleteErr: 'ভুল হয়েছে: যে ব্যক্তি এই টুলটি শেয়ার করেছেন, শুধু তিনিই এটি ডিলিট করতে পারবেন।',
    onlyOwnerReelDeleteErr: 'ভুল হয়েছে: যে ব্যক্তি এই রিলটি আপলোড করেছেন, শুধু তিনিই এটি ডিলিট করতে পারবেন।',
    deleteFailedErr: 'সার্ভার থেকে ডিলিট করা যায়নি। আবার চেষ্টা করুন।',
    noJobs: 'এই মুহূর্তে কোনো মানানসই কাজ পাওয়া যায়নি।',
    detailVoiceBar: 'ভয়েসে শুনুন (Details in Voice)',
    verifiedBadge: 'ভেরিফাইড',
    defaultEmployer: 'স্থানীয় ভেরিফাইড নিয়োগকর্তা',
    defaultToolOwner: 'ভেরিফাইড টুল মালিক',
    defaultShift: 'সকাল ৮টা – সন্ধ্যা ৬টা',
    defaultRating: '৪.৮ রেটিং',
    reqTitle: 'প্রয়োজনীয় যোগ্যতা ও সুবিধা:',
    jobPerks: [
      'সুস্থ ও কর্মঠ হতে হবে',
      'আধার কার্ড বা পরিচয়পত্র থাকতে হবে',
      'কাজের জায়গায় সুরক্ষা ও খাবার/বিরতির সুবিধা রয়েছে',
      'কাজ শেষে দৈনিক/মাসিক সঠিক মজুরির নিশ্চয়তা'
    ],
    toolPerks: [
      'হস্তান্তরের আগে যন্ত্রপাতি সচল ও পরীক্ষা করা',
      'পরিচয়পত্র বা মোবাইল নম্বর যাচাই আবশ্যক',
      'দৈনিক বা সাপ্তাহিক সহজ ভাড়ার সুবিধা',
      'মালিকের সাথে সরাসরি যোগাযোগ ও হস্তান্তরের সুবিধা'
    ],
    descHeading: 'কাজের বিবরণ ও দায়িত্ব (Job Description):',
    toolDescHeading: 'টুলের বিবরণ ও ব্যবহারের নিয়ম:',
    defaultJobDesc: 'স্থানীয় কাজের দক্ষতা, সঠিক দিকনির্দেশনা এবং সময়মতো পারিশ্রমিক প্রদান করা হবে।',
    defaultToolDesc: 'কাজের জন্য নির্ভরযোগ্য যন্ত্রপাতি ও সরঞ্জাম সহজ শর্তে পাওয়া যাচ্ছে।',
    nearLocationLabel: 'আপনার বর্তমান অবস্থান থেকে কাছেই',
    listenVoiceBtn: 'ভয়েসে শুনুন',
    applyConfirmBtn: 'এখনই আবেদন করুন ✓',
    bookToolBtn: 'টুল বুক করুন ✓',
    callOwnerBtn: 'মালিককে কল করুন',
    applicantsNote: '১০+ জন আবেদন করেছেন • কাজের বিস্তারিত',
    toolNote: 'সরাসরি যোগাযোগ করুন • সহজ ভাড়া',
    toolsTitle: 'কাজের প্রয়োজনীয় যন্ত্রপাতি ও টুলস (Working Tools & Equipment)',
    toolsSub: 'হাতুড়ি, করাত, ড্রিল মেশিন, সেফটি গিয়ার ও কাজের সরঞ্জাম | Hammer, Saw, Drills, Safety Gear & Tools',
    quickToolTitle: 'দ্রুত কাজের প্রয়োজনীয় টুল বেছে নিন',
    toolVoiceDefault: 'আপনার প্রয়োজনীয় কাজের যন্ত্রপাতি বেছে নিন: হাতুড়ি, করাত, ড্রিল মেশিন বা সেফটি কিট।',
    toolGuideSpeech: 'আপনার কী টুল দরকার মুখে বলুন, যেমন হাতুড়ি, করাত, ড্রিল মেশিন, সেফটি কিট বা মই।',
    searchToolsBtn: 'টুলস খুঁজুন (Search Tools)',
    searchToolPlaceholder: 'টুল বা এলাকা খুঁজুন...',
    addToolBtn: 'টুল শেয়ার করুন (Share Tool)',
    toolPhotoLabel: 'টুলের ছবি (বাধ্যতামূলক)',
    toolPhotoSub: 'টুল শেয়ার করার আগে যন্ত্রপাতির একটি পরিষ্কার ছবি আপলোড করুন বা তুলুন।',
    toolNamePlaceholder: 'টুলের নাম (যেমন: হাতুড়ি / ড্রিল মেশিন)',
    toolLocationPlaceholder: 'এলাকা (যেমন: কলকাতা)',
    toolRentPlaceholder: 'ভাড়া (যেমন: ₹100 / দিন)',
    saveToolBtn: 'টুল সেভ করুন',
    missingToolErr: 'ভুল হয়েছে: টুল সেভ করার আগে টুলের নাম লিখুন।',
    toolPhotoRequiredErr: 'ভুল হয়েছে: টুল শেয়ার করার আগে টুলের একটি ছবি আপলোড করুন বা তুলুন!',
    noTools: 'এখনো কোনো টুল যুক্ত করা হয়নি।',
    reelsTitle: 'কাজ শেখার ভিডিও ও রিলস (Work Tutorial Videos & Reels)',
    reelsSub: 'ভিডিও দেখে কাজ শিখুন: কাঠমিস্ত্রি, ওয়্যারিং, রাজমিস্ত্রি, ড্রাইভিং ও ডেলিভারি',
    quickReelTitle: 'কাজ শেখার ভিডিও বেছে নিন',
    reelVoiceDefault: 'আপনি কোন কাজ শেখার ভিডিও দেখতে চান মুখে বলুন, যেমন কাঠমিস্ত্রি, ওয়্যারিং, রাজমিস্ত্রি বা ড্রাইভিং।',
    reelGuideSpeech: 'আপনি কোন কাজ শেখার ভিডিও দেখতে চান মুখে বলুন, যেমন কাঠমিস্ত্রি, ওয়্যারিং, রাজমিস্ত্রি বা ড্রাইভিং।',
    searchVideosBtn: 'ভিডিও খুঁজুন (Search Videos)',
    searchReelPlaceholder: 'ভিডিও বা কাজের নাম খুঁজুন...',
    addReelBtn: 'রিল যোগ করুন (Add Reel)',
    reelVideoLabel: 'স্টোরেজ থেকে সরাসরি ভিডিও আপলোড করুন (বাধ্যতামূলক)',
    reelVideoSub: 'আপনার ফোন বা কম্পিউটারের স্টোরেজ থেকে সরাসরি একটি ভিডিও ফাইল বেছে নিন।',
    chooseVideoBtn: 'ভিডিও ফাইল বেছে নিন',
    changeVideoBtn: 'ভিডিও বদলান',
    reelCaptionPlaceholder: 'রিলের শিরোনাম বা কাজের দক্ষতা',
    postReelBtn: 'রিল আপলোড করুন',
    missingReelErr: 'ভুল হয়েছে: রিল আপলোড করার আগে রিলের নাম বা শিরোনাম লিখুন।',
    reelVideoRequiredErr: 'ভুল হয়েছে: স্টোরেজ থেকে সরাসরি একটি ভিডিও ফাইল বেছে নিন!',
    noReels: 'এখনো কোনো রিল আপলোড করা হয়নি।',
    sosTitle: 'জরুরি SOS সতর্কতা',
    sosDesc: 'আপনার বর্তমান অবস্থানসহ দ্রুত জরুরি সতর্কতা পাঠান।',
    sosConfirm: 'জরুরি SOS পাঠান',
    sosSent: 'জরুরি SOS সতর্কতা পাঠানো হয়েছে!'
  },
  hi: {
    appName: 'रोज़गार मित्र',
    tagline: 'काम व वॉइस सपोर्ट (Trusted Jobs & Voice Support)',
    loginBtn: 'लॉगिन / साइन अप',
    logout: 'लॉगआउट',
    guestName: 'अतिथि उपयोगकर्ता',
    guestRole: 'विज़िटर',
    tabJobs: 'काम (Jobs)',
    tabTools: 'औज़ार (Tools)',
    tabReels: 'वीडियो (Video / Reels)',
    tabProfile: 'प्रोफ़ाइल (Profile)',
    sosBtn: 'SOS',
    backBtn: 'पीछे',
    returnBtn: 'वापस जाएं',
    clearFilterBtn: 'मिटाएं',
    activeJobsTitle: 'आपके लिए काम (Jobs for You)',
    allJobsFilter: 'सभी काम',
    myPostedFilter: 'मेरे द्वारा पोस्ट',
    voiceAssistant: 'बोलें और काम खोजें (Voice Job Search)',
    voiceSub: 'यहाँ टैप कर बोलें: "कोलकाता में काम" | Tap here & speak: "Kolkata job"',
    listenGuideBtn: 'सुनकर समझें',
    playLabel: 'Play',
    quickTradeTitle: 'काम का प्रकार चुनें',
    guideSpeechText: 'बोलें कि आप कौन सा काम चाहते हैं, जैसे बढ़ई, इलेक्ट्रीशियन, डिलीवरी, मज़दूर या ड्राइवर।',
    needJobSuggestion: (availableTitles = '') =>
      availableTitles
        ? `आपने काम माँगा है। सुझाव: आप ${availableTitles} के काम खोज सकते हैं, या काम व जगह बोलें जैसे कोलकाता बढ़ई।`
        : 'आपने काम माँगा है। सुझाव: बढ़ई, इलेक्ट्रीशियन, डिलीवरी, मज़दूर या ड्राइवर के काम खोजें।',
    noMatchSuggestion: (q) =>
      `"${q}" के लिए कोई काम नहीं मिला। सुझाव: बढ़ई, इलेक्ट्रीशियन, डिलीवरी, मज़दूर या ड्राइवर बोलकर या लिखकर खोजें।`,
    noToolMatchSuggestion: (q) =>
      `"${q}" के लिए कोई औज़ार नहीं मिला। सुझाव: हथौड़ा, आरी, ड्रिल, सेफ़्टी किट या सीढ़ी बोलकर या लिखकर खोजें।`,
    noReelMatchSuggestion: (q) =>
      `"${q}" के लिए कोई वीडियो रील नहीं मिला। सुझाव: बढ़ई, वायरिंग, राजमिस्त्री, डिलीवरी या ड्राइविंग बोलकर खोजें।`,
    formatToolSpeech: (idx, total, name, location, rent) =>
      `${total} में से ${idx}वाँ औज़ार: ${name}${location ? `, ${location}` : ''}${rent ? `, ${rent}` : ''}`,
    formatReelSpeech: (idx, total, caption) =>
      `${total} में से ${idx}वाँ वीडियो: ${caption}`,
    tapToSpeak: 'टैप कर बोलें (Tap to Speak)',
    listeningBadge: 'सुन रहे हैं...',
    askBtn: 'काम खोजें (Find Jobs)',
    stopVoice: 'आवाज़ रोकें',
    voiceBarPrefix: 'वॉइस में सुनें',
    speakingPrefix: 'AI बोल रहा है',
    mistakePrefix: 'गलती मिली',
    emptySearchErr: 'आपने कोई काम या जगह नहीं बोली या लिखी है। सुझाव: बढ़ई, इलेक्ट्रीशियन, डिलीवरी, मज़दूर या ड्राइवर बोलें या लिखें।',
    missingTitleErr: 'गलती हुई है: काम पोस्ट करने से पहले काम का नाम लिखें।',
    formatJobSpeech: (idx, total, title, location, wage) =>
      `${title}${location ? `, ${location}` : ''}${wage ? `, ${wage}` : ''} (${idx}/${total})`,
    searchPlaceholder: 'काम या इलाका खोजें...',
    allLocations: 'कोलकाता व हावड़ा (Kolkata & Howrah)',
    postJobBtn: 'नया काम दें / Post Job',
    jobPhotoLabel: 'काम की फ़ोटो (अनिवार्य)',
    jobPhotoSub: 'काम पोस्ट करने से पहले काम की जगह या काम की फ़ोटो अपलोड करें या लें।',
    uploadPhotoBtn: 'फ़ोटो अपलोड करें',
    takePhotoBtn: 'फ़ोटो लें',
    capturePhotoBtn: 'फ़ोटो खींचें',
    retakePhotoBtn: 'दोबारा लें',
    photoRequiredErr: 'गलती हुई है: काम पोस्ट करने से पहले काम की फ़ोटो अपलोड करें या लें!',
    jobTitlePlaceholder: 'काम का नाम (जैसे: बढ़ई)',
    jobLocationPlaceholder: 'इलाका (जैसे: कोलकाता)',
    jobWagePlaceholder: 'मज़दूरी (जैसे: ₹500 - ₹700 / दिन)',
    jobDescPlaceholder: 'काम का संक्षिप्त विवरण',
    applyBtn: 'आवेदन करें (Apply Now)',
    appliedBadge: 'आवेदन हो गया ✓',
    deleteBtn: 'हटाएं (Delete)',
    onlyOwnerDeleteErr: 'गलती हुई है: जिसने यह काम पोस्ट किया है, केवल वही इसे हटा सकता है।',
    onlyOwnerToolDeleteErr: 'गलती हुई है: जिसने यह औज़ार साझा किया है, केवल वही इसे हटा सकता है।',
    onlyOwnerReelDeleteErr: 'गलती हुई है: जिसने यह रील अपलोड की है, केवल वही इसे हटा सकता है।',
    deleteFailedErr: 'सर्वर से हटाया नहीं जा सका। कृपया फिर प्रयास करें।',
    noJobs: 'अभी कोई काम नहीं मिला।',
    detailVoiceBar: 'वॉइस में सुनें (Details in Voice)',
    verifiedBadge: 'सत्यापित',
    defaultEmployer: 'स्थानीय सत्यापित नियोक्ता',
    defaultToolOwner: 'सत्यापित औज़ार मालिक',
    defaultShift: 'सुबह 8 बजे – शाम 6 बजे',
    defaultRating: '4.8 रेटिंग',
    reqTitle: 'ज़रूरी योग्यता और सुविधाएं:',
    jobPerks: [
      'स्वस्थ और मेहनती होना आवश्यक है',
      'आधार कार्ड या पहचान पत्र होना चाहिए',
      'कार्यस्थल पर सुरक्षा और भोजन/ब्रेक की सुविधा',
      'काम के बाद सही दैनिक/मासिक मज़दूरी का भरोसा'
    ],
    toolPerks: [
      'सौंपने से पहले औज़ार की जांच व सही स्थिति',
      'पहचान पत्र या मोबाइल नंबर सत्यापन आवश्यक',
      'दैनिक या साप्ताहिक आसान किराया सुविधा',
      'मालिक से सीधा संपर्क और आसानी से उपलब्धता'
    ],
    descHeading: 'काम का विवरण और ज़िम्मेदारी (Job Description):',
    toolDescHeading: 'औज़ार का विवरण और उपयोग निर्देश:',
    defaultJobDesc: 'सही मार्गदर्शन और समय पर भुगतान के साथ स्थानीय काम का अवसर।',
    defaultToolDesc: 'कामकाज के लिए मजबूत और उपयोगी औज़ार उपलब्ध है।',
    nearLocationLabel: 'आपके वर्तमान स्थान के पास',
    listenVoiceBtn: 'वॉइस में सुनें',
    applyConfirmBtn: 'अभी आवेदन करें ✓',
    bookToolBtn: 'औज़ार बुक करें ✓',
    callOwnerBtn: 'मालिक को कॉल करें',
    applicantsNote: '10+ लोगों ने आवेदन किया • पूर्णकालिक काम',
    toolNote: 'सीधे मालिक से संपर्क करें • आसान किराया',
    toolsTitle: 'काम के ज़रूरी औज़ार व उपकरण (Working Tools & Equipment)',
    toolsSub: 'हथौड़ा, आरी, ड्रिल मशीन, सेफ़्टी गियर व औज़ार | Hammer, Saw, Drills, Safety Gear & Tools',
    quickToolTitle: 'ज़रूरी काम का औज़ार जल्दी चुनें',
    toolVoiceDefault: 'अपना ज़रूरी औज़ार चुनें: हथौड़ा, आरी, ड्रिल मशीन या सेफ़्टी किट।',
    toolGuideSpeech: 'बोलें कि आपको कौन सा औज़ार चाहिए, जैसे हथौड़ा, आरी, ड्रिल, सेफ़्टी किट या सीढ़ी।',
    searchToolsBtn: 'औज़ार खोजें (Search Tools)',
    searchToolPlaceholder: 'औज़ार या इलाका खोजें...',
    addToolBtn: 'औज़ार जोड़ें (Share Tool)',
    toolPhotoLabel: 'औज़ार की फ़ोटो (अनिवार्य)',
    toolPhotoSub: 'औज़ार साझा करने से पहले उसकी फ़ोटो अपलोड करें या लें।',
    toolNamePlaceholder: 'औज़ार का नाम (जैसे: हथौड़ा / ड्रिल मशीन)',
    toolLocationPlaceholder: 'इलाका (जैसे: कोलकाता)',
    toolRentPlaceholder: 'किराया (जैसे: ₹100 / दिन)',
    saveToolBtn: 'औज़ार सेव करें',
    missingToolErr: 'गलती हुई है: औज़ार सेव करने से पहले उसका नाम लिखें।',
    toolPhotoRequiredErr: 'गलती हुई है: औज़ार साझा करने से पहले उसकी फ़ोटो अपलोड करें या लें!',
    noTools: 'अभी कोई औज़ार उपलब्ध नहीं है।',
    reelsTitle: 'काम सीखने के वीडियो व रील्स (Work Tutorial Videos & Reels)',
    reelsSub: 'वीडियो से काम सीखें: बढ़ई, वायरिंग, राजमिस्त्री, ड्राइविंग व डिलीवरी',
    quickReelTitle: 'काम सीखने का वीडियो चुनें',
    reelVoiceDefault: 'आप कौन सा काम सीखने का वीडियो देखना चाहते हैं बोलें, जैसे बढ़ई, वायरिंग, राजमिस्त्री या ड्राइविंग।',
    reelGuideSpeech: 'आप कौन सा काम सीखने का वीडियो देखना चाहते हैं बोलें, जैसे बढ़ई, वायरिंग, राजमिस्त्री या ड्राइविंग।',
    searchVideosBtn: 'वीडियो खोजें (Search Videos)',
    searchReelPlaceholder: 'वीडियो या काम का नाम खोजें...',
    addReelBtn: 'रील जोड़ें (Add Reel)',
    reelVideoLabel: 'स्टोरेज से सीधे वीडियो अपलोड करें (अनिवार्य)',
    reelVideoSub: 'अपने फ़ोन या कंप्यूटर के स्टोरेज से सीधे वीडियो फ़ाइल चुनें।',
    chooseVideoBtn: 'वीडियो फ़ाइल चुनें',
    changeVideoBtn: 'वीडियो बदलें',
    reelCaptionPlaceholder: 'रील का शीर्षक या काम का कौशल',
    postReelBtn: 'रील अपलोड करें',
    missingReelErr: 'गलती हुई है: रील अपलोड करने से पहले रील का शीर्षक लिखें।',
    reelVideoRequiredErr: 'गलती हुई है: स्टोरेज से सीधे एक वीडियो फ़ाइल चुनें!',
    noReels: 'अभी कोई रील अपलोड नहीं हुई है।',
    sosTitle: 'आपातकालीन SOS अलर्ट',
    sosDesc: 'अपनी लोकेशन के साथ तुरंत आपातकालीन सहायता अलर्ट भेजें।',
    sosConfirm: 'आपातकालीन SOS भेजें',
    sosSent: 'आपातकालीन SOS अलर्ट भेज दिया गया है!'
  }
};

function formatSpeechCaption(meta, targetLang = 'en', jobs = []) {
  if (!meta) return '';
  const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
  if (meta.mode === 'guide') {
    return activeCopy.guideSpeechText;
  }
  if (meta.mode === 'tool_guide') {
    return activeCopy.toolGuideSpeech;
  }
  if (meta.mode === 'reel_guide') {
    return activeCopy.reelGuideSpeech;
  }
  if (meta.mode === 'mistake') {
    return meta.message || '';
  }
  if (meta.mode === 'need_job') {
    const availableTitles = Array.from(
      new Set(
        jobs
          .map((j) => getLocalizedField(j.title, targetLang))
          .filter(Boolean)
          .slice(0, 4)
      )
    ).join(', ');
    return activeCopy.needJobSuggestion(availableTitles);
  }
  if (meta.mode === 'empty' || meta.mode === 'suggestion') {
    return activeCopy.noMatchSuggestion(meta.query || 'jobs');
  }
  if (meta.mode === 'job' && meta.job) {
    const titleStr = getLocalizedField(meta.job.title, targetLang) || 'Job';
    const locStr = getLocalizedField(meta.job.location, targetLang) || '';
    const wageStr = getLocalizedField(meta.job.wage, targetLang) || '';
    const summaryLine = activeCopy.formatJobSpeech(
      meta.index,
      meta.total,
      titleStr,
      locStr,
      wageStr
    );
    return `${activeCopy.voiceBarPrefix} (Job ${meta.index} of ${meta.total}): "${summaryLine}"`;
  }
  return '';
}

function getInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && ['en', 'bn', 'hi'].includes(saved)) return saved;
  } catch {}
  return 'en';
}

function getInitialUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [lang, setLang] = useState(getInitialLang);
  const [user, setUser] = useState(getInitialUser);
  const [showAuth, setShowAuth] = useState(() => !getInitialUser());
  const [showLanding, setShowLanding] = useState(true);
  // 👇 ল্যান্ডিং পেজের কথা মুখে বলার ফাংশন (en / bn / hi)
  const speakLandingIntro = (targetLang = lang) => {
    const introByLang = {
      en: 'Welcome to Rojgar Mitra. Earn by sharing skills, services and equipment. Nearby jobs, proof of skill and tool sharing all in one place. Choose your language and tap Get Started.',
      bn: 'রোজগার মিত্রে আপনাকে স্বাগতম। দক্ষতা, পরিষেবা ও যন্ত্রপাতি শেয়ার করে আয় করুন। কাছাকাছি কাজের খোঁজ, দক্ষতার প্রমাণ আর যন্ত্রের জোগান সব এক জায়গায়। আপনার ভাষা বেছে নিয়ে শুরু করুন চাপুন।',
      hi: 'रोज़गार मित्र में आपका स्वागत है। कौशल, सेवाएं और औज़ार साझा करके कमाएं। नज़दीकी काम, कौशल का प्रमाण और औज़ार सब एक ही जगह। अपनी भाषा चुनें और शुरू करें दबाएं।'
    };
    speakDetailInVoice(introByLang[targetLang] || introByLang.en, targetLang);
  };

  // 👇 First Page খুললেই যেন নিজে থেকে মুখে বলে শোনায় (আর ব্রাউজার আটকালে প্রথম ক্লিকেই বলবে)
  useEffect(() => {
    if (!showLanding) return;

    const timer = setTimeout(() => {
      speakLandingIntro(lang);
    }, 450);

    const handleFirstTap = () => {
      speakLandingIntro(lang);
      window.removeEventListener('pointerdown', handleFirstTap);
    };
    window.addEventListener('pointerdown', handleFirstTap, { once: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', handleFirstTap);
    };
  }, [showLanding]);
  const [activeTab, setActiveTab] = useState('jobs');
  const [tabHistory, setTabHistory] = useState([]);
  const [jobScopeFilter, setJobScopeFilter] = useState('ALL');

  const [selectedJobDetail, setSelectedJobDetail] = useState(null);
  const [selectedToolDetail, setSelectedToolDetail] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [tools, setTools] = useState([]);
  const [reels, setReels] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [bookedToolIds, setBookedToolIds] = useState([]);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [voiceActiveFilter, setVoiceActiveFilter] = useState('');

  const [toolSearchQuery, setToolSearchQuery] = useState('');
  const [toolActiveFilter, setToolActiveFilter] = useState('');
  const [toolVoiceCaption, setToolVoiceCaption] = useState('');

  const [reelSearchQuery, setReelSearchQuery] = useState('');
  const [reelActiveFilter, setReelActiveFilter] = useState('');
  const [reelVoiceCaption, setReelVoiceCaption] = useState('');

  const [voiceInput, setVoiceInput] = useState('');
  const [aiSpeechMeta, setAiSpeechMeta] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const speechSessionRef = useRef(0);
  const gapTimerRef = useRef(null);

  const [showJobForm, setShowJobForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobLocation, setJobLocation] = useState('Kolkata');
  const [jobWage, setJobWage] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobPhoto, setJobPhoto] = useState('');
  const [jobFormError, setJobFormError] = useState('');
  const [jobCameraOpen, setJobCameraOpen] = useState(false);
  const jobVideoRef = useRef(null);
  const jobStreamRef = useRef(null);
  const jobFileInputRef = useRef(null);

  const [showToolForm, setShowToolForm] = useState(false);
  const [toolName, setToolName] = useState('');
  const [toolLocation, setToolLocation] = useState('Kolkata');
  const [toolRent, setToolRent] = useState('');
  const [toolPhoto, setToolPhoto] = useState('');
  const [toolCameraOpen, setToolCameraOpen] = useState(false);
  const toolVideoRef = useRef(null);
  const toolStreamRef = useRef(null);
  const toolFileInputRef = useRef(null);

  const [showReelForm, setShowReelForm] = useState(false);
  const [reelCaption, setReelCaption] = useState('');
  const [reelFile, setReelFile] = useState(null);
  const [reelPreviewUrl, setReelPreviewUrl] = useState('');
  const reelFileInputRef = useRef(null);

  const [showSosModal, setShowSosModal] = useState(false);
  const [sosStatusMsg, setSosStatusMsg] = useState('');

  const t = UI_TEXT[lang] || UI_TEXT.en;
  const tx = (val) => getLocalizedField(val, lang);
  const aiReply = formatSpeechCaption(aiSpeechMeta, lang, jobs);

  const navigateToTab = (nextTab) => {
    setSelectedJobDetail(null);
    setSelectedToolDetail(null);
    if (!nextTab || nextTab === activeTab) return;
    setTabHistory((prev) => [...prev, activeTab]);
    setActiveTab(nextTab);
  };

  const notify = (msg) => {
    setErrorBanner('');
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const showError = (msg) => {
    setStatusBanner('');
    setErrorBanner(msg);
    setTimeout(() => {
      setErrorBanner((prev) => (prev === msg ? '' : prev));
    }, 4500);
  };

  const isOwnerOfItem = (item, phoneKeys = [], nameKeys = []) => {
    if (!user || !item) return false;
    const currentPhone = normalizePhone10(getLocalizedField(user.phone, 'en'));
    const itemPhone = normalizePhone10(
      phoneKeys.map((k) => getLocalizedField(item[k], 'en')).find(Boolean) || ''
    );

    if (currentPhone && itemPhone) {
      return currentPhone === itemPhone;
    }

    const currentName = getLocalizedField(user.name, 'en').trim().toLowerCase();
    const itemName = (
      nameKeys.map((k) => getLocalizedField(item[k], 'en')).find(Boolean) || ''
    )
      .trim()
      .toLowerCase();

    if (currentName && itemName) {
      return currentName === itemName;
    }

    return false;
  };

  const canUserDeleteJob = (job) =>
    isOwnerOfItem(job, ['phone', 'postedByPhone'], ['postedBy']);

  const canUserDeleteTool = (tool) =>
    isOwnerOfItem(tool, ['phone', 'ownerPhone'], ['ownerName', 'owner']);

  const canUserDeleteReel = (reel) =>
    isOwnerOfItem(reel, ['phone', 'ownerPhone'], ['uploadedBy', 'worker']);

  const stopJobCamera = () => {
    if (jobStreamRef.current) {
      jobStreamRef.current.getTracks().forEach((track) => track.stop());
      jobStreamRef.current = null;
    }
    setJobCameraOpen(false);
  };

  const stopToolCamera = () => {
    if (toolStreamRef.current) {
      toolStreamRef.current.getTracks().forEach((track) => track.stop());
      toolStreamRef.current = null;
    }
    setToolCameraOpen(false);
  };

  const openJobPostTab = () => {
    setSelectedJobDetail(null);
    setActiveTab('jobs');
    setJobFormError('');
    setShowJobForm((prev) => {
      const next = !prev;
      if (!next) {
        stopJobCamera();
      }
      return next;
    });
  };

  const stopAudio = () => {
    speechSessionRef.current += 1;
    if (gapTimerRef.current) {
      clearTimeout(gapTimerRef.current);
      gapTimerRef.current = null;
    }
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

  const speakSingleLine = (line, targetLang, sessionId, onDone) => {
    const clean = sanitizeForSpeech(line, targetLang);
    if (!clean || speechSessionRef.current !== sessionId) {
      onDone && onDone();
      return;
    }

    let finished = false;
    const completeOnce = () => {
      if (finished) return;
      finished = true;
      if (speechSessionRef.current === sessionId) {
        onDone && onDone();
      }
    };

    const tryBrowserSpeech = () => {
      if (speechSessionRef.current !== sessionId) return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(clean);
          const targetLocale =
            targetLang === 'bn' ? 'bn-IN' : targetLang === 'hi' ? 'hi-IN' : 'en-IN';
          utter.lang = targetLocale;
          utter.rate = 0.9;

          const voices = window.speechSynthesis.getVoices?.() || [];
          const langPrefix = targetLang === 'bn' ? 'bn' : targetLang === 'hi' ? 'hi' : 'en';
          const matchedVoice = voices.find((v) =>
            String(v.lang || '').toLowerCase().startsWith(langPrefix)
          );
          if (matchedVoice) {
            utter.voice = matchedVoice;
          }

          utter.onend = completeOnce;
          utter.onerror = completeOnce;
          window.speechSynthesis.speak(utter);
          return;
        }
      } catch {}
      completeOnce();
    };

    const playBlobUrl = (blob) => {
      if (!blob || blob.size === 0 || speechSessionRef.current !== sessionId) {
        tryBrowserSpeech();
        return;
      }
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      const cleanupAndFinish = () => {
        try {
          URL.revokeObjectURL(url);
        } catch {}
        completeOnce();
      };

      audio.onended = cleanupAndFinish;
      audio.onerror = () => {
        try {
          URL.revokeObjectURL(url);
        } catch {}
        tryBrowserSpeech();
      };

      audio.play().catch(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {}
        tryBrowserSpeech();
      });
    };

    fetch(`${API_BASE_URL}/api/gemini-tts?tl=${targetLang}&q=${encodeURIComponent(clean)}`)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('Gemini TTS failed'))))
      .then((blob) => playBlobUrl(blob))
      .catch(() => {
        if (speechSessionRef.current !== sessionId) return;
        fetch(`${API_BASE_URL}/api/tts?tl=${targetLang}&q=${encodeURIComponent(clean)}`)
          .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('TTS failed'))))
          .then((blob) => playBlobUrl(blob))
          .catch(tryBrowserSpeech);
      });
  };

  const speakDetailInVoice = (summaryText, targetLang = lang) => {
    const clean = String(summaryText || '').trim();
    if (!clean) return;
    stopAudio();
    const sessionId = speechSessionRef.current;
    setIsSpeaking(true);
    speakSingleLine(clean, targetLang, sessionId, () => {
      if (speechSessionRef.current === sessionId) setIsSpeaking(false);
    });
  };

  const speakMetaMessage = (meta, targetLang = lang) => {
    const textToSpeak = formatSpeechCaption(meta, targetLang, jobs);
    if (!textToSpeak) return;
    stopAudio();
    const sessionId = speechSessionRef.current;
    setAiSpeechMeta(meta);
    setIsSpeaking(true);
    speakSingleLine(textToSpeak, targetLang, sessionId, () => {
      if (speechSessionRef.current === sessionId) setIsSpeaking(false);
    });
  };

  const pointOutMistake = (mistakeText, targetLang = lang) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    const spokenMistake = mistakeText.startsWith(activeCopy.mistakePrefix)
      ? mistakeText
      : `${activeCopy.mistakePrefix}: ${mistakeText}`;

    showError(spokenMistake);
    stopAudio();
    const sessionId = speechSessionRef.current;
    setAiSpeechMeta({ mode: 'mistake', message: spokenMistake });
    setIsSpeaking(true);
    speakSingleLine(spokenMistake, targetLang, sessionId, () => {
      if (speechSessionRef.current === sessionId) setIsSpeaking(false);
    });
  };

  const speakGuideMessage = (targetLang = lang) => {
    speakMetaMessage({ mode: 'guide' }, targetLang);
  };

  const speakToolGuideMessage = (targetLang = lang) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    stopAudio();
    const sessionId = speechSessionRef.current;
    setToolVoiceCaption(activeCopy.toolGuideSpeech);
    setIsSpeaking(true);
    speakSingleLine(activeCopy.toolGuideSpeech, targetLang, sessionId, () => {
      if (speechSessionRef.current === sessionId) setIsSpeaking(false);
    });
  };

  const speakReelGuideMessage = (targetLang = lang) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    stopAudio();
    const sessionId = speechSessionRef.current;
    setReelVoiceCaption(activeCopy.reelGuideSpeech);
    setIsSpeaking(true);
    speakSingleLine(activeCopy.reelGuideSpeech, targetLang, sessionId, () => {
      if (speechSessionRef.current === sessionId) setIsSpeaking(false);
    });
  };

  const speakMatchedToolsOneByOne = (matchedTools, queryText, targetLang = lang) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    stopAudio();
    const sessionId = speechSessionRef.current;

    if (!Array.isArray(matchedTools) || matchedTools.length === 0) {
      const msg = activeCopy.noToolMatchSuggestion(queryText || 'tools');
      setToolVoiceCaption(msg);
      setIsSpeaking(true);
      speakSingleLine(msg, targetLang, sessionId, () => {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
      });
      return;
    }

    setIsSpeaking(true);

    const readAt = (index) => {
      if (speechSessionRef.current !== sessionId || index >= matchedTools.length) {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
        return;
      }

      const item = matchedTools[index];
      const nameStr = getLocalizedField(item.name, targetLang) || 'Tool';
      const locStr = getLocalizedField(item.location, targetLang) || '';
      const rentStr = getLocalizedField(item.rent || item.rate, targetLang) || '';
      const line = activeCopy.formatToolSpeech(
        index + 1,
        matchedTools.length,
        nameStr,
        locStr,
        rentStr
      );

      setToolVoiceCaption(line);
      speakSingleLine(line, targetLang, sessionId, () => {
        if (speechSessionRef.current !== sessionId) return;
        if (index + 1 < matchedTools.length) {
          gapTimerRef.current = setTimeout(() => {
            readAt(index + 1);
          }, 550);
        } else {
          setIsSpeaking(false);
        }
      });
    };

    readAt(0);
  };

  const speakMatchedReelsOneByOne = (matchedReels, queryText, targetLang = lang) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    stopAudio();
    const sessionId = speechSessionRef.current;

    if (!Array.isArray(matchedReels) || matchedReels.length === 0) {
      const msg = activeCopy.noReelMatchSuggestion(queryText || 'videos');
      setReelVoiceCaption(msg);
      setIsSpeaking(true);
      speakSingleLine(msg, targetLang, sessionId, () => {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
      });
      return;
    }

    setIsSpeaking(true);

    const readAt = (index) => {
      if (speechSessionRef.current !== sessionId || index >= matchedReels.length) {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
        return;
      }

      const item = matchedReels[index];
      const capStr =
        getLocalizedField(item.caption || item.title || item.skill, targetLang) || 'Video Reel';
      const line = activeCopy.formatReelSpeech(index + 1, matchedReels.length, capStr);

      setReelVoiceCaption(line);
      speakSingleLine(line, targetLang, sessionId, () => {
        if (speechSessionRef.current !== sessionId) return;
        if (index + 1 < matchedReels.length) {
          gapTimerRef.current = setTimeout(() => {
            readAt(index + 1);
          }, 550);
        } else {
          setIsSpeaking(false);
        }
      });
    };

    readAt(0);
  };

  const speakMatchedJobsOneByOne = (matchedJobs, queryText, targetLang = lang, autoStart = true) => {
    const activeCopy = UI_TEXT[targetLang] || UI_TEXT.en;
    stopAudio();
    const sessionId = speechSessionRef.current;

    if (!Array.isArray(matchedJobs) || matchedJobs.length === 0) {
      const noMatchMeta = { mode: 'empty', query: queryText || 'jobs' };
      setAiSpeechMeta(noMatchMeta);
      if (!autoStart) return;
      setIsSpeaking(true);
      speakSingleLine(formatSpeechCaption(noMatchMeta, targetLang, jobs), targetLang, sessionId, () => {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
      });
      return;
    }

    const firstMeta = {
      mode: 'job',
      index: 1,
      total: matchedJobs.length,
      job: matchedJobs[0]
    };
    setAiSpeechMeta(firstMeta);

    if (!autoStart) return;

    setIsSpeaking(true);

    const readAt = (index) => {
      if (speechSessionRef.current !== sessionId || index >= matchedJobs.length) {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
        return;
      }

      const job = matchedJobs[index];
      const titleStr = getLocalizedField(job.title, targetLang) || 'Job';
      const locStr = getLocalizedField(job.location, targetLang) || '';
      const wageStr = getLocalizedField(job.wage, targetLang) || '';
      const line = activeCopy.formatJobSpeech(
        index + 1,
        matchedJobs.length,
        titleStr,
        locStr,
        wageStr
      );

      setAiSpeechMeta({
        mode: 'job',
        index: index + 1,
        total: matchedJobs.length,
        job
      });

      speakSingleLine(line, targetLang, sessionId, () => {
        if (speechSessionRef.current !== sessionId) return;
        if (index + 1 < matchedJobs.length) {
          gapTimerRef.current = setTimeout(() => {
            readAt(index + 1);
          }, 550);
        } else {
          setIsSpeaking(false);
        }
      });
    };

    readAt(0);
  };

  const handleLanguageChange = (newLang) => {
    const validLang = ['en', 'bn', 'hi'].includes(newLang) ? newLang : 'en';
    stopAudio();
    setLang(validLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, validLang);
    } catch {}
    if (user) {
      const updated = { ...user, lang: validLang };
      setUser(updated);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
    }

    if (aiSpeechMeta?.mode === 'job' && aiSpeechMeta?.job) {
      const activeCopy = UI_TEXT[validLang] || UI_TEXT.en;
      const line = activeCopy.formatJobSpeech(
        aiSpeechMeta.index || 1,
        aiSpeechMeta.total || 1,
        getLocalizedField(aiSpeechMeta.job.title, validLang) || 'Job',
        getLocalizedField(aiSpeechMeta.job.location, validLang) || '',
        getLocalizedField(aiSpeechMeta.job.wage, validLang) || ''
      );
      setIsSpeaking(true);
      speakSingleLine(line, validLang, speechSessionRef.current, () => {
        setIsSpeaking(false);
      });
    } else if (
      aiSpeechMeta?.mode === 'guide' ||
      aiSpeechMeta?.mode === 'need_job' ||
      aiSpeechMeta?.mode === 'empty' ||
      aiSpeechMeta?.mode === 'suggestion'
    ) {
      speakMetaMessage(aiSpeechMeta, validLang);
    }
  };

  const fetchAllData = async () => {
    try {
      const [jobsRes, toolsRes, reelsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/jobs`).then((r) => (r.ok ? r.json() : [])),
        fetch(`${API_BASE_URL}/api/tools`).then((r) => (r.ok ? r.json() : [])),
        fetch(`${API_BASE_URL}/api/reels`).then((r) => (r.ok ? r.json() : []))
      ]);

      if (jobsRes.status === 'fulfilled') {
        const list = Array.isArray(jobsRes.value)
          ? jobsRes.value
          : Array.isArray(jobsRes.value?.jobs)
          ? jobsRes.value.jobs
          : [];
        setJobs(list);
      }

      if (toolsRes.status === 'fulfilled') {
        const list = Array.isArray(toolsRes.value)
          ? toolsRes.value
          : Array.isArray(toolsRes.value?.tools)
          ? toolsRes.value.tools
          : [];
        setTools(list);
      }

      if (reelsRes.status === 'fulfilled') {
        const list = Array.isArray(reelsRes.value)
          ? reelsRes.value
          : Array.isArray(reelsRes.value?.reels)
          ? reelsRes.value.reels
          : [];
        setReels(list);
      }
    } catch {}
  };

  useEffect(() => {
    fetchAllData();
    return () => {
      stopAudio();
      stopJobCamera();
      stopToolCamera();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  const handleAuthSuccess = (loggedUser) => {
    setUser(loggedUser);
    if (loggedUser?.lang && ['en', 'bn', 'hi'].includes(loggedUser.lang)) {
      setLang(loggedUser.lang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, loggedUser.lang);
      } catch {}
    }
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser));
    } catch {}
    setShowAuth(false);
    fetchAllData();
  };

  const handleLogout = () => {
    stopAudio();
    stopJobCamera();
    stopToolCamera();
    setSelectedJobDetail(null);
    setSelectedToolDetail(null);
    setUser(null);
    setShowAuth(true);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {}
  };

  const clearJobSearchFilter = () => {
    stopAudio();
    setSearchQuery('');
    setVoiceInput('');
    setVoiceActiveFilter('');
    setSelectedCity('ALL');
    setAiSpeechMeta(null);
  };

  const clearToolSearchFilter = () => {
    stopAudio();
    setToolSearchQuery('');
    setToolActiveFilter('');
    setToolVoiceCaption('');
  };

  const clearReelSearchFilter = () => {
    stopAudio();
    setReelSearchQuery('');
    setReelActiveFilter('');
    setReelVoiceCaption('');
  };

  const handleHeaderBack = () => {
    stopAudio();
    stopJobCamera();
    stopToolCamera();

    if (selectedJobDetail) {
      setSelectedJobDetail(null);
      return;
    }

    if (selectedToolDetail) {
      setSelectedToolDetail(null);
      return;
    }

    if (showJobForm) {
      setShowJobForm(false);
      setJobFormError('');
      return;
    }

    if (showToolForm) {
      setShowToolForm(false);
      return;
    }

    if (showReelForm) {
      setShowReelForm(false);
      return;
    }

    if (showSosModal) {
      setShowSosModal(false);
      return;
    }

    if (tabHistory.length > 0) {
      const previousTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setActiveTab(previousTab);
      return;
    }

    if (activeTab !== 'jobs') {
      setActiveTab('jobs');
    } else {
      clearJobSearchFilter();
    }
  };

  const handleTabVoiceSearch = (transcriptText) => {
    const cleanTranscript = String(transcriptText || '').trim();
    if (!cleanTranscript) {
      pointOutMistake(t.emptySearchErr, lang);
      return;
    }

    if (activeTab === 'tools') {
      handleToolSearch(null, cleanTranscript);
      return;
    }

    if (activeTab === 'reels') {
      handleReelSearch(null, cleanTranscript);
      return;
    }

    handleVoiceSearch(null, cleanTranscript);
  };

  const toggleVoiceListen = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const sampleQuery =
        activeTab === 'tools'
          ? toolSearchQuery.trim()
          : activeTab === 'reels'
          ? reelSearchQuery.trim()
          : (voiceInput || searchQuery).trim();

      if (!sampleQuery) {
        pointOutMistake(t.emptySearchErr, lang);
        return;
      }
      handleTabVoiceSearch(sampleQuery);
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        handleTabVoiceSearch(transcript);
      } else {
        pointOutMistake(t.emptySearchErr, lang);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
      pointOutMistake(t.emptySearchErr, lang);
    };
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
  };

  const handleVoiceSearch = async (e, overrideQuery) => {
    if (e) e.preventDefault();
    const queryText = (overrideQuery ?? (voiceInput || searchQuery)).trim();
    if (!queryText) {
      pointOutMistake(t.emptySearchErr, lang);
      return;
    }

    setSearchQuery(queryText);
    setVoiceInput(queryText);

    if (isGenericJobRequest(queryText)) {
      setVoiceActiveFilter('');
      speakMetaMessage({ mode: 'need_job' }, lang);
      return;
    }

    const qLower = queryText.toLowerCase();
    const words = qLower.split(/\s+/).filter(Boolean);
    const matched = jobs.filter((job) => {
      const titleStr = getLocalizedField(job.title, lang).toLowerCase();
      const locStr = getLocalizedField(job.location, lang).toLowerCase();
      const descStr = getLocalizedField(job.description, lang).toLowerCase();
      const combined = `${titleStr} ${locStr} ${descStr}`;
      return words.some((word) => combined.includes(word));
    });

    if (matched.length > 0) {
      setVoiceActiveFilter(queryText);
      speakMatchedJobsOneByOne(matched, queryText, lang, true);
    } else {
      setVoiceActiveFilter(queryText);
      speakMatchedJobsOneByOne([], queryText, lang, true);
    }
  };

  const handleQuickSkillSearch = (chip) => {
    const localizedSkill = chip.labels[lang] || chip.labels.en;
    setSearchQuery(localizedSkill);
    setVoiceInput(localizedSkill);
    setVoiceActiveFilter(localizedSkill);

    const matchTerms = [
      chip.key.toLowerCase(),
      chip.query.toLowerCase(),
      chip.labels.en.toLowerCase(),
      chip.labels.bn.toLowerCase(),
      chip.labels.hi.toLowerCase()
    ];

    const matched = jobs.filter((job) => {
      const titleStr = getLocalizedField(job.title, lang).toLowerCase();
      const locStr = getLocalizedField(job.location, lang).toLowerCase();
      const descStr = getLocalizedField(job.description, lang).toLowerCase();
      const combined = `${titleStr} ${locStr} ${descStr}`;
      return matchTerms.some((term) => term && combined.includes(term));
    });

    speakMatchedJobsOneByOne(matched, localizedSkill, lang, true);
  };

  const handleToolSearch = (e, overrideQuery) => {
    if (e) e.preventDefault();
    const queryText = (overrideQuery ?? toolSearchQuery).trim();
    if (!queryText) {
      pointOutMistake(t.missingToolErr, lang);
      return;
    }
    setToolSearchQuery(queryText);
    setToolActiveFilter(queryText);

    const words = queryText.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = tools.filter((tool) => {
      const nameStr = getLocalizedField(tool.name, lang).toLowerCase();
      const locStr = getLocalizedField(tool.location, lang).toLowerCase();
      const rentStr = getLocalizedField(tool.rent || tool.rate, lang).toLowerCase();
      const combined = `${nameStr} ${locStr} ${rentStr}`;
      return words.some((word) => combined.includes(word));
    });

    speakMatchedToolsOneByOne(matched, queryText, lang);
  };

  const handleQuickToolChip = (chip) => {
    const localizedLabel = chip.labels[lang] || chip.labels.en;
    setToolSearchQuery(localizedLabel);
    setToolActiveFilter(chip.query);

    const terms = [
      chip.key.toLowerCase(),
      chip.query.toLowerCase(),
      chip.labels.en.toLowerCase(),
      chip.labels.bn.toLowerCase(),
      chip.labels.hi.toLowerCase()
    ];

    const matched = tools.filter((tool) => {
      const nameStr = getLocalizedField(tool.name, lang).toLowerCase();
      const locStr = getLocalizedField(tool.location, lang).toLowerCase();
      const rentStr = getLocalizedField(tool.rent || tool.rate, lang).toLowerCase();
      const combined = `${nameStr} ${locStr} ${rentStr}`;
      return terms.some((term) => term && combined.includes(term));
    });

    speakMatchedToolsOneByOne(matched, localizedLabel, lang);
  };

  const handleReelSearch = (e, overrideQuery) => {
    if (e) e.preventDefault();
    const queryText = (overrideQuery ?? reelSearchQuery).trim();
    if (!queryText) {
      pointOutMistake(t.missingReelErr, lang);
      return;
    }
    setReelSearchQuery(queryText);
    setReelActiveFilter(queryText);

    const words = queryText.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = reels.filter((reel) => {
      const capStr = getLocalizedField(
        reel.caption || reel.title || reel.skill,
        lang
      ).toLowerCase();
      return words.some((word) => capStr.includes(word));
    });

    speakMatchedReelsOneByOne(matched, queryText, lang);
  };

  const handleQuickReelChip = (chip) => {
    const localizedLabel = chip.labels[lang] || chip.labels.en;
    setReelSearchQuery(localizedLabel);
    setReelActiveFilter(chip.query);

    const terms = [
      chip.key.toLowerCase(),
      chip.query.toLowerCase(),
      chip.labels.en.toLowerCase(),
      chip.labels.bn.toLowerCase(),
      chip.labels.hi.toLowerCase()
    ];

    const matched = reels.filter((reel) => {
      const capStr = getLocalizedField(
        reel.caption || reel.title || reel.skill,
        lang
      ).toLowerCase();
      return terms.some((term) => term && capStr.includes(term));
    });

    speakMatchedReelsOneByOne(matched, localizedLabel, lang);
  };

  const processImageDataUrl = (rawDataUrl, onDone) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 640;
      const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || 400) * ratio));
      const h = Math.max(1, Math.round((img.height || 300) * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      onDone(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = rawDataUrl;
  };

  const handleJobPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        processImageDataUrl(ev.target.result, (dataUrl) => {
          setJobPhoto(dataUrl);
          setJobFormError('');
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const startJobCamera = async () => {
    setJobFormError('');
    try {
      stopJobCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      jobStreamRef.current = stream;
      setJobCameraOpen(true);
      setTimeout(() => {
        if (jobVideoRef.current) {
          jobVideoRef.current.srcObject = stream;
          jobVideoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setJobCameraOpen(false);
      jobFileInputRef.current?.click();
    }
  };

  const captureJobCameraPhoto = () => {
    const video = jobVideoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, 640, 480);
    setJobPhoto(canvas.toDataURL('image/jpeg', 0.82));
    setJobFormError('');
    stopJobCamera();
  };

  const handleToolPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        processImageDataUrl(ev.target.result, (dataUrl) => {
          setToolPhoto(dataUrl);
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const startToolCamera = async () => {
    try {
      stopToolCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      toolStreamRef.current = stream;
      setToolCameraOpen(true);
      setTimeout(() => {
        if (toolVideoRef.current) {
          toolVideoRef.current.srcObject = stream;
          toolVideoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setToolCameraOpen(false);
      toolFileInputRef.current?.click();
    }
  };

  const captureToolCameraPhoto = () => {
    const video = toolVideoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, 640, 480);
    setToolPhoto(canvas.toDataURL('image/jpeg', 0.82));
    stopToolCamera();
  };

  const handleReelVideoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (reelPreviewUrl && reelPreviewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(reelPreviewUrl);
      } catch {}
    }
    const localObjUrl = URL.createObjectURL(file);
    setReelFile(file);
    setReelPreviewUrl(localObjUrl);
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!jobTitle.trim()) {
      setJobFormError(t.missingTitleErr);
      pointOutMistake(t.missingTitleErr, lang);
      return;
    }
    if (!jobPhoto) {
      setJobFormError(t.photoRequiredErr);
      pointOutMistake(t.photoRequiredErr, lang);
      return;
    }
    setJobFormError('');

    const posterName = getLocalizedField(user?.name, 'en') || 'Employer';
    const posterPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));

    const newJobPayload = {
      title: jobTitle.trim(),
      location: jobLocation.trim() || 'Kolkata',
      wage: jobWage.trim() || '₹600 / Day',
      description: jobDesc.trim(),
      photo: jobPhoto,
      imageUrl: jobPhoto,
      postedBy: posterName,
      phone: posterPhone
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJobPayload)
      });
      if (res.ok) {
        await fetchAllData();
      } else {
        setJobs((prev) => [{ id: `local-${Date.now()}`, ...newJobPayload }, ...prev]);
      }
    } catch {
      setJobs((prev) => [{ id: `local-${Date.now()}`, ...newJobPayload }, ...prev]);
    }

    stopJobCamera();
    setJobTitle('');
    setJobWage('');
    setJobDesc('');
    setJobPhoto('');
    setShowJobForm(false);
    notify(t.postJobBtn + ' ✓');
  };

  const handleApplyJob = async (job, fallbackKey) => {
    const jobObj = typeof job === 'object' && job !== null ? job : null;
    const jobId = jobObj ? getItemIdentifier(jobObj) : String(job || '');
    const targetId = jobId || fallbackKey;

    if (jobObj) {
      setSelectedJobDetail(jobObj);
    }

    if (targetId && !appliedJobIds.includes(String(targetId))) {
      setAppliedJobIds((prev) => [...prev, String(targetId)]);
    }
    notify(t.appliedBadge);

    if (!jobId) return;
    try {
      await fetch(`${API_BASE_URL}/api/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName: getLocalizedField(user?.name, 'en') || 'Worker',
          phone: normalizePhone10(getLocalizedField(user?.phone, 'en')),
          skill: getLocalizedField(user?.skill, 'en') || ''
        })
      });
    } catch {}
  };

  const handleDeleteJob = async (job, fallbackKey) => {
    if (!canUserDeleteJob(job)) {
      pointOutMistake(t.onlyOwnerDeleteErr, lang);
      return;
    }

    const rawId = getItemIdentifier(job);
    const targetKey = String(rawId || fallbackKey);
    const requesterPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));
    const requesterName = getLocalizedField(user?.name, 'en');

    if (!rawId) {
      setJobs((prev) =>
        prev.filter((j, idx) => (getItemIdentifier(j) || `job-${idx}`) !== targetKey)
      );
      if (selectedJobDetail && getItemIdentifier(selectedJobDetail) === '') {
        setSelectedJobDetail(null);
      }
      notify(t.deleteBtn + ' ✓');
      return;
    }

    try {
      const params = new URLSearchParams();
      if (requesterPhone) params.set('phone', requesterPhone);
      if (requesterName) params.set('postedBy', requesterName);
      const queryStr = params.toString() ? `?${params.toString()}` : '';

      const res = await fetch(
        `${API_BASE_URL}/api/jobs/${encodeURIComponent(rawId)}${queryStr}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: requesterPhone,
            postedBy: requesterName
          })
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        pointOutMistake(getLocalizedField(errData.error, lang) || t.deleteFailedErr, lang);
        return;
      }

      setJobs((prev) => prev.filter((j) => getItemIdentifier(j) !== rawId));
      if (selectedJobDetail && getItemIdentifier(selectedJobDetail) === rawId) {
        setSelectedJobDetail(null);
      }
      await fetchAllData();
      notify(t.deleteBtn + ' ✓');
    } catch {
      pointOutMistake(t.deleteFailedErr, lang);
    }
  };

  const handleCreateTool = async (e) => {
    e.preventDefault();
    if (!toolName.trim()) {
      pointOutMistake(t.missingToolErr, lang);
      return;
    }
    if (!toolPhoto) {
      pointOutMistake(t.toolPhotoRequiredErr, lang);
      return;
    }
    const ownerName = getLocalizedField(user?.name, 'en') || 'Member';
    const ownerPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));

    const payload = {
      name: toolName.trim(),
      location: toolLocation.trim() || 'Kolkata',
      rent: toolRent.trim() || '₹150/day',
      photo: toolPhoto,
      imageUrl: toolPhoto,
      ownerName,
      owner: ownerName,
      phone: ownerPhone
    };
    try {
      const res = await fetch(`${API_BASE_URL}/api/tools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchAllData();
      } else {
        setTools((prev) => [{ id: `tool-${Date.now()}`, ...payload }, ...prev]);
      }
    } catch {
      setTools((prev) => [{ id: `tool-${Date.now()}`, ...payload }, ...prev]);
    }
    stopToolCamera();
    setToolName('');
    setToolRent('');
    setToolPhoto('');
    setShowToolForm(false);
    notify(t.addToolBtn + ' ✓');
  };

  const handleBookTool = (tool, idx) => {
    if (tool && typeof tool === 'object') {
      setSelectedToolDetail(tool);
    }
    const key = getItemIdentifier(tool) || `tool-${idx}`;
    if (!bookedToolIds.includes(String(key))) {
      setBookedToolIds((prev) => [...prev, String(key)]);
    }
    notify(t.bookToolBtn);
  };

  const handleDeleteTool = async (tool, idx) => {
    if (!canUserDeleteTool(tool)) {
      pointOutMistake(t.onlyOwnerToolDeleteErr, lang);
      return;
    }

    const rawId = getItemIdentifier(tool);
    const requesterPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));
    const requesterName = getLocalizedField(user?.name, 'en');

    if (!rawId) {
      setTools((prev) => prev.filter((_, i) => i !== idx));
      setSelectedToolDetail(null);
      notify(t.deleteBtn + ' ✓');
      return;
    }

    try {
      const params = new URLSearchParams();
      if (requesterPhone) params.set('phone', requesterPhone);
      if (requesterName) params.set('ownerName', requesterName);
      const queryStr = params.toString() ? `?${params.toString()}` : '';

      const res = await fetch(
        `${API_BASE_URL}/api/tools/${encodeURIComponent(rawId)}${queryStr}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: requesterPhone,
            ownerName: requesterName
          })
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        pointOutMistake(getLocalizedField(errData.error, lang) || t.deleteFailedErr, lang);
        return;
      }

      setTools((prev) => prev.filter((item) => getItemIdentifier(item) !== rawId));
      if (selectedToolDetail && getItemIdentifier(selectedToolDetail) === rawId) {
        setSelectedToolDetail(null);
      }
      await fetchAllData();
      notify(t.deleteBtn + ' ✓');
    } catch {
      pointOutMistake(t.deleteFailedErr, lang);
    }
  };

  const handleCreateReel = async (e) => {
    e.preventDefault();
    if (!reelCaption.trim()) {
      pointOutMistake(t.missingReelErr, lang);
      return;
    }
    if (!reelFile) {
      pointOutMistake(t.reelVideoRequiredErr, lang);
      return;
    }

    const uploaderName = getLocalizedField(user?.name, 'en') || 'Member';
    const uploaderPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));
    const captionVal = reelCaption.trim();

    try {
      const params = new URLSearchParams({
        worker: uploaderName,
        skill: captionVal,
        ownerPhone: uploaderPhone
      });

      const res = await fetch(
        `${API_BASE_URL}/api/reels/upload-file?${params.toString()}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': reelFile.type || 'application/octet-stream'
          },
          body: reelFile
        }
      );

      if (res.ok) {
        await fetchAllData();
      } else {
        const fallbackUrl = reelPreviewUrl || URL.createObjectURL(reelFile);
        setReels((prev) => [
          {
            id: `reel-${Date.now()}`,
            caption: captionVal,
            videoUrl: fallbackUrl,
            uploadedBy: uploaderName,
            phone: uploaderPhone
          },
          ...prev
        ]);
      }
    } catch {
      const fallbackUrl = reelPreviewUrl || URL.createObjectURL(reelFile);
      setReels((prev) => [
        {
          id: `reel-${Date.now()}`,
          caption: captionVal,
          videoUrl: fallbackUrl,
          uploadedBy: uploaderName,
          phone: uploaderPhone
        },
        ...prev
      ]);
    }

    setReelCaption('');
    setReelFile(null);
    setReelPreviewUrl('');
    setShowReelForm(false);
    notify(t.addReelBtn + ' ✓');
  };

  const handleDeleteReel = async (reel, idx) => {
    if (!canUserDeleteReel(reel)) {
      pointOutMistake(t.onlyOwnerReelDeleteErr, lang);
      return;
    }

    const rawId = getItemIdentifier(reel);
    const requesterPhone = normalizePhone10(getLocalizedField(user?.phone, 'en'));
    const requesterName = getLocalizedField(user?.name, 'en');

    if (!rawId) {
      setReels((prev) => prev.filter((_, i) => i !== idx));
      notify(t.deleteBtn + ' ✓');
      return;
    }

    try {
      const params = new URLSearchParams();
      if (requesterPhone) params.set('phone', requesterPhone);
      if (requesterName) params.set('uploadedBy', requesterName);
      const queryStr = params.toString() ? `?${params.toString()}` : '';

      const res = await fetch(
        `${API_BASE_URL}/api/reels/${encodeURIComponent(rawId)}${queryStr}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: requesterPhone,
            uploadedBy: requesterName
          })
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        pointOutMistake(getLocalizedField(errData.error, lang) || t.deleteFailedErr, lang);
        return;
      }

      setReels((prev) => prev.filter((item) => getItemIdentifier(item) !== rawId));
      await fetchAllData();
      notify(t.deleteBtn + ' ✓');
    } catch {
      pointOutMistake(t.deleteFailedErr, lang);
    }
  };

  const handleTriggerSos = async () => {
    setSosStatusMsg('');
    const sendAlert = async (coords) => {
      try {
        await fetch(`${API_BASE_URL}/api/sos/trigger`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName: getLocalizedField(user?.name, 'en') || 'Guest User',
            phone: normalizePhone10(getLocalizedField(user?.phone, 'en')),
            location: coords || jobLocation || 'Kolkata',
            lang
          })
        });
      } catch {}
      setSosStatusMsg(t.sosSent);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          sendAlert(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`),
        () => sendAlert(jobLocation || 'Kolkata')
      );
    } else {
      sendAlert(jobLocation || 'Kolkata');
    }
  };
if (showLanding) {
    const landingCopy = {
      en: {
        title: 'Rojgar Mitra',
        subTag: 'ROJGAR MITRA • Trusted Jobs, Tools & Voice Support',
        headline: 'Earn by sharing skills, services & equipment',
        subline: 'Nearby jobs, proof of skill & tool sharing — all in one place',
        enSub: 'Earn by sharing skills, services & equipment • All your employment needs in one place',
        chooseLang: 'Choose Language | আপনার ভাষা বেছে নিন',
        listenBtn: 'Listen on Voice',
        voiceBar: 'Listen on Voice: Welcome to Rojgar Mitra...',
        getStarted: 'Get Started →',
        alreadyAccount: 'Already have an account?',
        loginLink: 'Log In',
        trustBadge: '✓ Voice & Audio Assisted App',
        trustSub: 'ভয়েস ও কাজের বিশ্বস্ত অ্যাপ'
      },
      bn: {
        title: 'রোজগার মিত্র',
        subTag: 'ROJGAR MITRA • Trusted Jobs, Tools & Voice Support',
        headline: 'দক্ষতা, পরিষেবা ও যন্ত্রপাতি শেয়ার করে আয় করুন',
        subline: 'কাছাকাছি কাজের খোঁজ, দক্ষতার প্রমাণ আর যন্ত্রের জোগান — সব এক জায়গায়',
        enSub: 'Earn by sharing skills, services & equipment • All your employment needs in one place',
        chooseLang: 'আপনার ভাষা বেছে নিন | Choose Language',
        listenBtn: 'শুনে বুঝুন',
        voiceBar: 'ভয়েসে শুনুন: রোজগার মিত্রে আপনাকে স্বাগতম...',
        getStarted: 'শুরু করুন (Get Started) →',
        alreadyAccount: 'আগে থেকেই অ্যাকাউন্ট আছে?',
        loginLink: 'লগ ইন করুন',
        trustBadge: '✓ ভয়েস ও কাজের বিশ্বস্ত অ্যাপ',
        trustSub: 'Voice & Audio Assisted App'
      },
      hi: {
        title: 'रोज़गार मित्र',
        subTag: 'ROJGAR MITRA • Trusted Jobs, Tools & Voice Support',
        headline: 'कौशल, सेवाएं और औज़ार साझा करके कमाएं',
        subline: 'नज़दीकी काम, कौशल का प्रमाण और औज़ार — सब एक ही जगह',
        enSub: 'Earn by sharing skills, services & equipment • All your employment needs in one place',
        chooseLang: 'अपनी भाषा चुनें | Choose Language',
        listenBtn: 'आवाज़ में सुनें',
        voiceBar: 'वॉइस में सुनें: रोज़गार मित्र में स्वागत है...',
        getStarted: 'शुरू करें (Get Started) →',
        alreadyAccount: 'पहले से खाता है?',
        loginLink: 'लॉग इन करें',
        trustBadge: '✓ वॉइस व ऑडियो सहायता ऐप',
        trustSub: 'Voice & Audio Assisted App'
      }
    }[lang] || {};

    return (
      <div
        className="min-h-screen w-full flex flex-col justify-between items-center px-4 py-6 text-white relative overflow-hidden"
        style={{
          backgroundColor: '#5C110A',
          backgroundImage:
            'linear-gradient(180deg, rgba(232,123,24,0.86) 0%, rgba(196,86,16,0.88) 42%, rgba(92,17,10,0.96) 72%, rgba(56,9,5,0.99) 100%), url("/landing-bg.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="max-w-md w-full mx-auto flex flex-col items-center text-center space-y-4 my-auto">
          <div className="w-24 h-24 rounded-full bg-[#6E170F] border-4 border-amber-300 shadow-xl flex items-center justify-center">
            <BrandLogo size={76} />
          </div>

          <div className="space-y-1">
            <h1
              className="text-3xl sm:text-4xl font-black tracking-tight text-white"
              style={{ textShadow: '0 3px 12px rgba(0,0,0,0.45)' }}
            >
              {landingCopy.title}
            </h1>
            <p className="text-[11px] sm:text-xs font-bold text-amber-100 tracking-wide">
              {landingCopy.subTag}
            </p>
          </div>

          <div className="space-y-1.5 px-2">
            <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
              {landingCopy.headline}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-amber-100/95">
              {landingCopy.subline}
            </p>
            <p className="text-[11px] text-amber-200/90">
              {landingCopy.enSub}
            </p>
          </div>

          {/* মুখে বলার বাটন (চাপলে বর্তমান ভাষায় কথা বলবে বা থামবে) */}
          <button
            type="button"
            onClick={() => (isSpeaking ? stopAudio() : speakLandingIntro(lang))}
            className="px-4 py-2 rounded-full bg-[#4A110C]/90 hover:bg-[#5E1610] text-amber-200 border border-amber-300/50 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md transition"
          >
            <Volume2 size={15} className="text-amber-300" />
            <span>{isSpeaking ? t.stopVoice : landingCopy.listenBtn}</span>
          </button>

         {/* 👇 Play ও Stop বাটন যাতে সবসময় পরিষ্কার দেখা যায় */}
          <div className="w-full bg-[#4A110C]/95 border border-amber-300/60 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-md">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Volume2 size={16} className="text-amber-300 shrink-0" />
              <span className="text-xs font-extrabold text-amber-100 truncate">
                {landingCopy.voiceBar}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => speakLandingIntro(lang)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3B0808] text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                title="Play"
              >
                <Play size={13} className="fill-current" />
                <span>Play</span>
              </button>

              <button
                type="button"
                onClick={stopAudio}
                className="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                title="Stop"
              >
                <Square size={12} />
                <span>Stop</span>
              </button>
            </div>
          </div>

          <div className="w-full pt-1 space-y-3">
            <p className="text-xs font-extrabold text-amber-100">
              {landingCopy.chooseLang}
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleLanguageChange('en');
                  setTimeout(() => speakLandingIntro('en'), 100);
                }}
                className={`py-2.5 px-2 rounded-full text-xs font-black cursor-pointer transition border ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-300 text-[#3B0808] border-amber-200 shadow-md'
                    : 'bg-[#5A1812]/80 text-white border-amber-200/30 hover:bg-[#6E1E17]'
                }`}
              >
                {lang === 'en' ? '✓ English' : 'A English'}
              </button>

              <button
                type="button"
                onClick={() => {
                  handleLanguageChange('hi');
                  setTimeout(() => speakLandingIntro('hi'), 100);
                }}
                className={`py-2.5 px-2 rounded-full text-xs font-black cursor-pointer transition border ${
                  lang === 'hi'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-300 text-[#3B0808] border-amber-200 shadow-md'
                    : 'bg-[#5A1812]/80 text-white border-amber-200/30 hover:bg-[#6E1E17]'
                }`}
              >
                {lang === 'hi' ? '✓ हिन्दी' : 'अ हिन्दी'}
              </button>

              <button
                type="button"
                onClick={() => {
                  handleLanguageChange('bn');
                  setTimeout(() => speakLandingIntro('bn'), 100);
                }}
                className={`py-2.5 px-2 rounded-full text-xs font-black cursor-pointer transition border ${
                  lang === 'bn'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-300 text-[#3B0808] border-amber-200 shadow-md'
                    : 'bg-[#5A1812]/80 text-white border-amber-200/30 hover:bg-[#6E1E17]'
                }`}
              >
                {lang === 'bn' ? '✓ বাংলা' : 'বাংলা'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stopAudio();
                setShowLanding(false);
              }}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#E68A00] via-[#F5B82E] to-[#FFCA3A] hover:from-[#D47D00] hover:to-[#F0B429] text-[#2A1003] text-sm sm:text-base font-black cursor-pointer shadow-lg border border-amber-200/70 transition"
            >
              {landingCopy.getStarted}
            </button>

            <p className="text-xs text-amber-100/90 pt-1">
              {landingCopy.alreadyAccount}{' '}
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setShowLanding(false);
                  setShowAuth(true);
                }}
                className="font-extrabold text-amber-300 underline underline-offset-4 cursor-pointer"
              >
                {landingCopy.loginLink}
              </button>
            </p>
          </div>

          <div className="mt-2 px-4 py-2 rounded-2xl bg-[#4A110C]/85 border border-amber-200/20 text-center">
            <p className="text-xs font-extrabold text-amber-100">
              {landingCopy.trustBadge}
            </p>
            <p className="text-[10px] text-amber-200/80">
              {landingCopy.trustSub}
            </p>
          </div>
        </div>
      </div>
    );
  }
  if (showAuth) {
    return (
      <AuthFlow
        currentLang={lang}
        onLangChange={handleLanguageChange}
        onBack={() => setShowAuth(false)}
        onComplete={handleAuthSuccess}
        onAuthComplete={handleAuthSuccess}
      />
    );
  }

  const cities = Array.from(
    new Set(
      jobs
        .map((j) => getLocalizedField(j.location, lang))
        .filter((loc) => Boolean(loc && loc.trim()))
    )
  );

  const scopedJobs =
    jobScopeFilter === 'MINE' ? jobs.filter((job) => canUserDeleteJob(job)) : jobs;

  const hasActiveSearch = Boolean((voiceActiveFilter || searchQuery).trim());

  const filteredJobs = scopedJobs.filter((job) => {
    const q = (voiceActiveFilter || searchQuery).trim().toLowerCase();
    const titleStr = getLocalizedField(job.title, lang).toLowerCase();
    const locStr = getLocalizedField(job.location, lang).toLowerCase();
    const descStr = getLocalizedField(job.description, lang).toLowerCase();
    const combined = `${titleStr} ${locStr} ${descStr}`;
    const words = q.split(/\s+/).filter(Boolean);
    const matchesQuery = !q || words.some((word) => combined.includes(word));
    const localizedCity = getLocalizedField(job.location, lang);
    const matchesCity = selectedCity === 'ALL' || localizedCity === selectedCity;
    return matchesQuery && matchesCity;
  });

  const displayJobs = hasActiveSearch ? filteredJobs : scopedJobs;

  const activeToolTerm = (toolActiveFilter || toolSearchQuery).trim().toLowerCase();
  const filteredTools = activeToolTerm
    ? tools.filter((tool) => {
        const nameStr = getLocalizedField(tool.name, lang).toLowerCase();
        const locStr = getLocalizedField(tool.location, lang).toLowerCase();
        const rentStr = getLocalizedField(tool.rent || tool.rate, lang).toLowerCase();
        return `${nameStr} ${locStr} ${rentStr}`.includes(activeToolTerm);
      })
    : tools;

  const activeReelTerm = (reelActiveFilter || reelSearchQuery).trim().toLowerCase();
  const filteredReels = activeReelTerm
    ? reels.filter((reel) => {
        const capStr = getLocalizedField(
          reel.caption || reel.title || reel.skill,
          lang
        ).toLowerCase();
        return capStr.includes(activeReelTerm);
      })
    : reels;

  const userPhoneClean = normalizePhone10(getLocalizedField(user?.phone, 'en'));
  const displayUserName = tx(user?.name) || t.guestName;
  const displayUserRole = tx(user?.role) || t.guestRole;

  return (
    <div className="min-h-screen bg-[#FAF6EC] text-slate-900 pb-24">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#5A0D0D] via-[#7A1414] to-[#5A0D0D] text-white border-y border-amber-400/50 shadow-lg">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleHeaderBack}
              className="px-2.5 h-9 rounded-full bg-[#FFFDF7] hover:bg-amber-100 text-[#5C1212] font-black text-xs inline-flex items-center justify-center gap-1 cursor-pointer shrink-0 shadow-xs border border-amber-300"
              title={t.backBtn}
            >
              <ArrowLeft size={14} className="text-[#5C1212]" />
              <span>←</span>
            </button>

            <BrandLogo size={44} />

            <div className="min-w-0">
              <h1 className="font-black text-base sm:text-xl leading-tight tracking-tight truncate text-white">
                {t.appName}
              </h1>
              <p className="text-[11px] text-amber-100/90 font-medium truncate">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <InlineLanguagePicker lang={lang} onChange={handleLanguageChange} />

            <button
              type="button"
              onClick={() => {
                setSosStatusMsg('');
                setShowSosModal(true);
              }}
              className="px-3 py-1.5 rounded-full bg-gradient-to-b from-[#FF2A2A] to-[#C81111] hover:from-[#FF3D3D] hover:to-[#B50D0D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border border-red-300/40"
              style={{ boxShadow: '0 0 14px rgba(239, 68, 68, 0.65)' }}
            >
              <span>{t.sosBtn}</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 h-9 rounded-full bg-[#FBF1D3] hover:bg-[#F3E2B3] text-[#5C1212] text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer shadow-xs border border-amber-300"
                title={`${t.logout} (${displayUserName} • ${displayUserRole})`}
              >
                <LogOut size={13} className="text-[#5C1212]" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 space-y-4">
        {statusBanner && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl px-4 py-2.5 text-xs font-extrabold flex items-center gap-2 shadow-xs">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}

        {errorBanner && (
          <div className="bg-red-50 border border-red-300 text-red-700 rounded-xl px-4 py-2.5 text-xs font-extrabold flex items-center gap-2 shadow-xs">
            <ShieldAlert size={15} className="shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {activeTab === 'jobs' && selectedJobDetail && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setSelectedJobDetail(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FFFDF7] hover:bg-amber-50 text-slate-900 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft size={14} />
                <span>{t.returnBtn}</span>
              </button>

              <span className="px-3.5 py-2 rounded-xl bg-[#FDF8EA] border border-amber-300/80 text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5">
                <Briefcase size={13} className="text-amber-700" />
                <span>
                  {t.tabJobs} / {tx(selectedJobDetail.title) || t.activeJobsTitle}
                </span>
              </span>

              <button
                type="button"
                onClick={() =>
                  speakDetailInVoice(
                    `${tx(selectedJobDetail.title)}. ${
                      tx(selectedJobDetail.location) ? `Area: ${tx(selectedJobDetail.location)}. ` : ''
                    }${tx(selectedJobDetail.wage) ? `Wage: ${tx(selectedJobDetail.wage)}. ` : ''}${
                      tx(selectedJobDetail.description) || t.defaultJobDesc
                    }`,
                    lang
                  )
                }
                className="flex-1 min-w-[220px] py-2 px-4 rounded-xl bg-[#FDF8EA] hover:bg-amber-100/70 border border-amber-300/85 text-xs font-extrabold text-slate-900 flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Play size={13} className="fill-current text-amber-700 shrink-0" />
                  <span className="truncate">{t.detailVoiceBar}</span>
                </span>
                <span className="flex items-center gap-0.5 text-amber-700 shrink-0">
                  <span className="w-1 h-2 rounded-full bg-amber-600" />
                  <span className="w-1 h-3.5 rounded-full bg-amber-700" />
                  <span className="w-1 h-2.5 rounded-full bg-amber-600" />
                  <span className="w-1 h-4 rounded-full bg-amber-700" />
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 bg-[#FFFDF8] rounded-3xl p-5 sm:p-6 border border-amber-300/80 shadow-xs space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 overflow-hidden">
                    {getLocalizedField(selectedJobDetail.photo || selectedJobDetail.imageUrl, 'en') ? (
                      <img
                        src={getLocalizedField(selectedJobDetail.photo || selectedJobDetail.imageUrl, 'en')}
                        alt={tx(selectedJobDetail.title) || 'Job'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Briefcase size={22} className="text-[#7C1D1D]" />
                    )}
                  </div>

                  <div>
                    <p className="text-sm sm:text-base font-black text-slate-900">
                      {tx(selectedJobDetail.postedBy) || t.defaultEmployer}
                    </p>
                    <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 size={13} />
                      <span>{t.verifiedBadge}</span>
                    </p>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {tx(selectedJobDetail.title)}
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  {selectedJobDetail.wage && (
                    <span className="px-3.5 py-2 rounded-xl bg-amber-100/80 border border-amber-300/80 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                      <Coins size={15} className="text-amber-600 shrink-0" />
                      <span>{tx(selectedJobDetail.wage)}</span>
                    </span>
                  )}

                  {selectedJobDetail.location && (
                    <span className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                      <MapPin size={15} className="text-sky-600 shrink-0" />
                      <span>{tx(selectedJobDetail.location)}</span>
                    </span>
                  )}

                  <span className="px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                    <Clock size={15} className="text-purple-600 shrink-0" />
                    <span>{t.defaultShift}</span>
                  </span>

                  <span className="px-3.5 py-2 rounded-xl bg-yellow-50 border border-yellow-300 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                    <Star size={15} className="text-amber-500 fill-current shrink-0" />
                    <span>{t.defaultRating}</span>
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                    <ClipboardCheck size={17} className="text-[#7C1D1D]" />
                    <span>{t.reqTitle}</span>
                  </h3>
                  <div className="space-y-2">
                    {t.jobPerks.map((perk, pIdx) => (
                      <div
                        key={pIdx}
                        className="px-4 py-2.5 rounded-xl bg-[#FAF6EC]/80 border border-amber-200/80 text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-2.5"
                      >
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-amber-200/70">
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {t.descHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {tx(selectedJobDetail.description) || t.defaultJobDesc}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#FFFDF8] rounded-3xl p-4 sm:p-5 border border-amber-300/80 shadow-xs space-y-4">
                <div className="rounded-2xl overflow-hidden border border-amber-200 bg-white">
                  <DetailLocationMap
                    locationText={tx(selectedJobDetail.location) || t.allLocations}
                    titleText={tx(selectedJobDetail.title)}
                  />
                  <div className="bg-white p-3.5 border-t border-amber-200/70 space-y-0.5">
                    <p className="text-xs sm:text-sm font-black text-slate-900">
                      {tx(selectedJobDetail.location) || t.allLocations}
                    </p>
                    <p className="text-xs text-slate-600 font-medium">
                      {t.nearLocationLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakDetailInVoice(
                      `${tx(selectedJobDetail.title)}. ${
                        tx(selectedJobDetail.location) ? `Area: ${tx(selectedJobDetail.location)}. ` : ''
                      }${tx(selectedJobDetail.wage) ? `Wage: ${tx(selectedJobDetail.wage)}. ` : ''}${
                        tx(selectedJobDetail.description) || t.defaultJobDesc
                      }`,
                      lang
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-[#FDF2D0] hover:bg-amber-200/70 text-slate-900 border border-amber-400/70 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Volume2 size={16} className="text-amber-800" />
                  <span>{t.listenVoiceBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyJob(selectedJobDetail, 'detail-job')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
                >
                  <span>{t.applyConfirmBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    notify(
                      `${t.callOwnerBtn} • ${tx(selectedJobDetail.postedBy) || t.defaultEmployer}`
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border-2 border-amber-500 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Phone size={15} />
                  <span>{t.callOwnerBtn}</span>
                </button>

                <p className="text-[11px] text-center text-slate-500 font-semibold">
                  {t.applicantsNote}
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'jobs' && !selectedJobDetail && (
          <>
            <section className="bg-[#FDF8EA] rounded-3xl p-4 sm:p-6 border border-amber-300/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-200/80 via-amber-100 to-orange-100 border border-amber-300 flex items-center justify-center shrink-0 shadow-2xs relative">
                  <HardHat size={34} className="text-[#7C1D1D]" />
                  <span className="w-7 h-7 rounded-full bg-white border border-amber-300 flex items-center justify-center absolute -bottom-1.5 -right-1.5 shadow-xs">
                    <Mic size={14} className="text-red-600" />
                  </span>
                </div>

                <div className="space-y-1.5 min-w-0 flex-1">
                  <h2 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-2">
                    <Mic size={19} className="text-slate-700 shrink-0" />
                    <span>{t.voiceAssistant}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    {t.voiceSub}
                  </p>
                  <div className="pt-0.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakGuideMessage(lang)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FBF2D8] hover:bg-amber-100 text-slate-900 border border-amber-300/90 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Volume2 size={14} className="text-[#7C1D1D]" />
                      <span>{t.listenGuideBtn}</span>
                      <span className="inline-flex items-center gap-1 text-slate-700">
                        <Play size={11} className="fill-current" />
                        <span>{t.playLabel}</span>
                      </span>
                    </button>

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={stopAudio}
                        className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Square size={11} />
                        <span>{t.stopVoice}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleVoiceSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <button
                  type="button"
                  onClick={toggleVoiceListen}
                  className={`md:col-span-7 py-3.5 px-5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-3 cursor-pointer transition shadow-sm border ${
                    isListening
                      ? 'bg-red-600 text-white border-red-700 animate-pulse'
                      : 'bg-gradient-to-r from-[#D98208] via-[#F2B729] to-[#F7C948] hover:from-[#C57405] hover:to-[#EBB82F] text-[#261404] border-amber-500/50'
                  }`}
                >
                  <AudioWaveform size={18} />
                  <Mic size={18} />
                  <span>{isListening ? t.listeningBadge : t.tapToSpeak}</span>
                  <AudioWaveform size={18} />
                </button>

                <button
                  type="submit"
                  className="md:col-span-5 py-3.5 px-5 rounded-2xl bg-[#FFFDF7] hover:bg-amber-50 text-slate-900 border border-amber-300 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-2xs transition"
                >
                  <Search size={18} className="text-slate-800" />
                  <span>{t.askBtn}</span>
                </button>
              </form>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-700">
                  {t.quickTradeTitle}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_SKILL_CHIPS.map((chip) => {
                    const { key, query, labels, Icon } = chip;
                    const labelText = labels[lang] || labels.en;
                    const isSelected =
                      searchQuery.trim().toLowerCase() === labelText.trim().toLowerCase() ||
                      searchQuery.trim().toLowerCase() === query.trim().toLowerCase();

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickSkillSearch(chip)}
                        className={`px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border transition ${
                          isSelected
                            ? 'bg-amber-400 text-[#3B0808] border-amber-500 shadow-2xs'
                            : 'bg-[#FFFDF7] hover:bg-amber-100/80 text-slate-800 border-amber-300/80'
                        }`}
                      >
                        <Icon size={14} className="text-[#7C1D1D] shrink-0" />
                        <span>{labelText}</span>
                      </button>
                    );
                  })}

                  {(searchQuery || voiceActiveFilter) && (
                    <button
                      type="button"
                      onClick={clearJobSearchFilter}
                      className="px-3 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 transition"
                      title={t.clearFilterBtn}
                    >
                      <Delete size={14} className="shrink-0" />
                      <span>{t.clearFilterBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            <div className="bg-[#FDF8EA] border border-amber-300/85 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Volume2 size={18} className="text-amber-700 shrink-0" />
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                  {aiReply ||
                    `${t.voiceBarPrefix} (Job 1 of ${Math.max(1, scopedJobs.length)}): "${
                      scopedJobs[0]
                        ? `${tx(scopedJobs[0].title)}${
                            scopedJobs[0].location ? `, ${tx(scopedJobs[0].location)}` : ''
                          }${scopedJobs[0].wage ? `, ${tx(scopedJobs[0].wage)}` : ''}`
                        : t.voiceAssistant
                    }"`}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-0.5 text-amber-700/80 px-1">
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4 rounded-full bg-amber-700" />
                  <span className="w-1 h-2 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-5 rounded-full bg-amber-700" />
                  <span className="w-1 h-3 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4.5 rounded-full bg-amber-700" />
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      aiSpeechMeta?.mode === 'empty' ||
                      aiSpeechMeta?.mode === 'suggestion' ||
                      aiSpeechMeta?.mode === 'need_job'
                    ) {
                      speakMetaMessage(aiSpeechMeta, lang);
                    } else {
                      speakMatchedJobsOneByOne(
                        displayJobs,
                        voiceInput || searchQuery || 'jobs',
                        lang,
                        true
                      );
                    }
                  }}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Play"
                >
                  <Play size={14} className="fill-current" />
                </button>

                <button
                  type="button"
                  onClick={stopAudio}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Pause"
                >
                  <Pause size={14} className="fill-current" />
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
              <div className="flex-1 flex items-center gap-2 bg-white border border-amber-300/90 rounded-xl px-4 py-2.5 focus-within:border-[#7C1D1D] shadow-2xs">
                <Search size={17} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVoiceInput(e.target.value);
                    setVoiceActiveFilter('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleVoiceSearch(null, searchQuery);
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {(searchQuery || voiceActiveFilter) && (
                  <button
                    type="button"
                    onClick={clearJobSearchFilter}
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#7C1D1D] inline-flex items-center gap-1 text-xs font-extrabold cursor-pointer shrink-0"
                    title={t.clearFilterBtn}
                  >
                    <Delete size={15} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 bg-white border border-amber-300/90 rounded-xl px-4 py-2.5 shadow-2xs shrink-0">
                <MapPin size={16} className="text-red-500 shrink-0" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">{t.allLocations}</option>
                  {cities.map((city, cIdx) => (
                    <option key={`${city}-${cIdx}`} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openJobPostTab}
                className="px-5 py-2.5 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm"
              >
                <Plus size={16} />
                <span>{t.postJobBtn}</span>
              </button>
            </div>

            <section className="space-y-4">
              {showJobForm && (
                <form
                  onSubmit={handleCreateJob}
                  className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-black text-[#7C1D1D] inline-flex items-center gap-2">
                      <Plus size={16} />
                      <span>{t.postJobBtn}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        stopJobCamera();
                        setShowJobForm(false);
                        setJobFormError('');
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      title="Close"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {jobFormError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-extrabold">
                      {jobFormError}
                    </div>
                  )}

                  <div className="bg-amber-50/80 border-2 border-dashed border-amber-300 rounded-2xl p-4 space-y-3">
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-extrabold text-[#7C1D1D] inline-flex items-center gap-1.5">
                        <ImagePlus size={16} />
                        <span>{t.jobPhotoLabel}</span>
                      </p>
                      <p className="text-xs text-slate-600">{t.jobPhotoSub}</p>
                    </div>

                    <input
                      ref={jobFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleJobPhotoFile}
                      className="hidden"
                    />

                    {jobPhoto ? (
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3 rounded-xl border border-amber-200">
                        <img
                          src={jobPhoto}
                          alt="Job preview"
                          className="w-28 h-24 rounded-xl object-cover border border-amber-300 shrink-0"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => jobFileInputRef.current?.click()}
                            className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <ImagePlus size={14} />
                            <span>{t.uploadPhotoBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setJobPhoto('');
                              startJobCamera();
                            }}
                            className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw size={14} />
                            <span>{t.retakePhotoBtn}</span>
                          </button>
                        </div>
                      </div>
                    ) : jobCameraOpen ? (
                      <div className="space-y-2.5 bg-white p-3 rounded-xl border border-amber-200">
                        <video
                          ref={jobVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full max-h-56 rounded-xl object-cover bg-black"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={captureJobCameraPhoto}
                            className="px-4 py-2 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Camera size={14} />
                            <span>{t.capturePhotoBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={stopJobCamera}
                            className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                          >
                            Close Camera
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => jobFileInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-white hover:bg-amber-100 text-[#7C1D1D] border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <ImagePlus size={14} />
                          <span>{t.uploadPhotoBtn}</span>
                        </button>

                        <button
                          type="button"
                          onClick={startJobCamera}
                          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3B0808] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Camera size={14} />
                          <span>{t.takePhotoBtn}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={t.jobTitlePlaceholder}
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder={t.jobLocationPlaceholder}
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                      className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t.jobWagePlaceholder}
                      value={jobWage}
                      onChange={(e) => setJobWage(e.target.value)}
                      className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t.jobDescPlaceholder}
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
                  >
                    {t.postJobBtn}
                  </button>
                </form>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <h2 className="text-base sm:text-xl font-black text-slate-900">
                  {t.activeJobsTitle}
                </h2>

                <div className="flex items-center gap-4 text-xs sm:text-sm font-bold">
                  <button
                    type="button"
                    onClick={() => setJobScopeFilter('ALL')}
                    className={`cursor-pointer transition ${
                      jobScopeFilter === 'ALL'
                        ? 'text-[#7C1D1D] font-black underline underline-offset-4'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.allJobsFilter}
                  </button>
                  <button
                    type="button"
                    onClick={() => setJobScopeFilter('MINE')}
                    className={`cursor-pointer transition ${
                      jobScopeFilter === 'MINE'
                        ? 'text-[#7C1D1D] font-black underline underline-offset-4'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.myPostedFilter}
                  </button>
                </div>
              </div>

              {displayJobs.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-amber-200 space-y-3">
                  <p className="font-bold text-slate-700">{t.noJobs}</p>
                  {hasActiveSearch && (
                    <>
                      <p className="text-xs text-amber-800">
                        {t.noMatchSuggestion(voiceActiveFilter || searchQuery)}
                      </p>
                      <button
                        type="button"
                        onClick={clearJobSearchFilter}
                        className="px-4 py-2 rounded-xl bg-[#7C1D1D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Delete size={14} />
                        <span>{t.clearFilterBtn}</span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {displayJobs.map((job, idx) => {
                    const jobId = getItemIdentifier(job);
                    const fallbackKey = `job-${idx}`;
                    const keyId = jobId || fallbackKey;
                    const jobImageSrc = getLocalizedField(job.photo || job.imageUrl, 'en');
                    const canDelete = canUserDeleteJob(job);

                    const alreadyApplied =
                      appliedJobIds.includes(String(keyId)) ||
                      (Array.isArray(job.applicants) &&
                        userPhoneClean &&
                        job.applicants.some(
                          (a) => normalizePhone10(getLocalizedField(a.phone, 'en')) === userPhoneClean
                        ));

                    return (
                      <div
                        key={keyId}
                        className="bg-[#FFFDF8] rounded-2xl overflow-hidden border border-amber-200/90 shadow-xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-44 bg-gradient-to-br from-amber-100/90 via-amber-50 to-orange-100/70 flex items-center justify-center border-b border-amber-100 overflow-hidden">
                            {jobImageSrc ? (
                              <img
                                src={jobImageSrc}
                                alt={tx(job.title) || 'Job'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-2xl bg-white/90 text-[#7C1D1D] flex items-center justify-center shadow-xs border border-amber-200">
                                <Briefcase size={28} />
                              </div>
                            )}
                          </div>

                          <div className="p-4 space-y-2">
                            <h3 className="font-black text-base text-slate-900">
                              {tx(job.title)}
                              {job.location ? ` • ${tx(job.location)}` : ''}
                            </h3>

                            {job.wage && (
                              <p className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Coins size={14} className="text-amber-500 shrink-0" />
                                <span>{tx(job.wage)}</span>
                              </p>
                            )}

                            {job.description && (
                              <p className="text-xs text-slate-600 line-clamp-2">
                                {tx(job.description)}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-1 flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => handleApplyJob(job, fallbackKey)}
                            className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                              alreadyApplied
                                ? 'bg-emerald-700 text-white'
                                : 'bg-gradient-to-b from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] text-white shadow-xs'
                            }`}
                          >
                            <Phone size={14} />
                            <span>{alreadyApplied ? t.appliedBadge : t.applyBtn}</span>
                          </button>

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteJob(job, fallbackKey)}
                              className="w-full py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <Trash2 size={14} />
                              <span>{t.deleteBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'tools' && selectedToolDetail && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setSelectedToolDetail(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FFFDF7] hover:bg-amber-50 text-slate-900 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft size={14} />
                <span>{t.returnBtn}</span>
              </button>

              <span className="px-3.5 py-2 rounded-xl bg-[#FDF8EA] border border-amber-300/80 text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5">
                <Wrench size={13} className="text-amber-700" />
                <span>
                  {t.tabTools} / {tx(selectedToolDetail.name) || t.toolsTitle}
                </span>
              </span>

              <button
                type="button"
                onClick={() =>
                  speakDetailInVoice(
                    `${tx(selectedToolDetail.name)}. ${
                      tx(selectedToolDetail.location) ? `Area: ${tx(selectedToolDetail.location)}. ` : ''
                    }${
                      tx(selectedToolDetail.rent || selectedToolDetail.rate)
                        ? `Rent: ${tx(selectedToolDetail.rent || selectedToolDetail.rate)}. `
                        : ''
                    }${t.defaultToolDesc}`,
                    lang
                  )
                }
                className="flex-1 min-w-[220px] py-2 px-4 rounded-xl bg-[#FDF8EA] hover:bg-amber-100/70 border border-amber-300/85 text-xs font-extrabold text-slate-900 flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Play size={13} className="fill-current text-amber-700 shrink-0" />
                  <span className="truncate">{t.detailVoiceBar}</span>
                </span>
                <span className="flex items-center gap-0.5 text-amber-700 shrink-0">
                  <span className="w-1 h-2 rounded-full bg-amber-600" />
                  <span className="w-1 h-3.5 rounded-full bg-amber-700" />
                  <span className="w-1 h-2.5 rounded-full bg-amber-600" />
                  <span className="w-1 h-4 rounded-full bg-amber-700" />
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 bg-[#FFFDF8] rounded-3xl p-5 sm:p-6 border border-amber-300/80 shadow-xs space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 overflow-hidden">
                    {getLocalizedField(selectedToolDetail.photo || selectedToolDetail.imageUrl, 'en') ? (
                      <img
                        src={getLocalizedField(selectedToolDetail.photo || selectedToolDetail.imageUrl, 'en')}
                        alt={tx(selectedToolDetail.name) || 'Tool'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Wrench size={22} className="text-[#7C1D1D]" />
                    )}
                  </div>

                  <div>
                    <p className="text-sm sm:text-base font-black text-slate-900">
                      {tx(selectedToolDetail.ownerName || selectedToolDetail.owner) || t.defaultToolOwner}
                    </p>
                    <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 size={13} />
                      <span>{t.verifiedBadge}</span>
                    </p>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {tx(selectedToolDetail.name)}
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  {(selectedToolDetail.rent || selectedToolDetail.rate) && (
                    <span className="px-3.5 py-2 rounded-xl bg-amber-100/80 border border-amber-300/80 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                      <Coins size={15} className="text-amber-600 shrink-0" />
                      <span>{tx(selectedToolDetail.rent || selectedToolDetail.rate)}</span>
                    </span>
                  )}

                  {selectedToolDetail.location && (
                    <span className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                      <MapPin size={15} className="text-sky-600 shrink-0" />
                      <span>{tx(selectedToolDetail.location)}</span>
                    </span>
                  )}

                  <span className="px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                    <Clock size={15} className="text-purple-600 shrink-0" />
                    <span>{t.defaultShift}</span>
                  </span>

                  <span className="px-3.5 py-2 rounded-xl bg-yellow-50 border border-yellow-300 text-xs sm:text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                    <Star size={15} className="text-amber-500 fill-current shrink-0" />
                    <span>{t.defaultRating}</span>
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                    <ClipboardCheck size={17} className="text-[#7C1D1D]" />
                    <span>{t.reqTitle}</span>
                  </h3>
                  <div className="space-y-2">
                    {t.toolPerks.map((perk, pIdx) => (
                      <div
                        key={pIdx}
                        className="px-4 py-2.5 rounded-xl bg-[#FAF6EC]/80 border border-amber-200/80 text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-2.5"
                      >
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-amber-200/70">
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {t.toolDescHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {t.defaultToolDesc}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#FFFDF8] rounded-3xl p-4 sm:p-5 border border-amber-300/80 shadow-xs space-y-4">
                <div className="rounded-2xl overflow-hidden border border-amber-200 bg-white">
                  <DetailLocationMap
                    locationText={tx(selectedToolDetail.location) || t.allLocations}
                    titleText={tx(selectedToolDetail.name)}
                  />
                  <div className="bg-white p-3.5 border-t border-amber-200/70 space-y-0.5">
                    <p className="text-xs sm:text-sm font-black text-slate-900">
                      {tx(selectedToolDetail.location) || t.allLocations}
                    </p>
                    <p className="text-xs text-slate-600 font-medium">
                      {t.nearLocationLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakDetailInVoice(
                      `${tx(selectedToolDetail.name)}. ${
                        tx(selectedToolDetail.location) ? `Area: ${tx(selectedToolDetail.location)}. ` : ''
                      }${
                        tx(selectedToolDetail.rent || selectedToolDetail.rate)
                          ? `Rent: ${tx(selectedToolDetail.rent || selectedToolDetail.rate)}. `
                          : ''
                      }${t.defaultToolDesc}`,
                      lang
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-[#FDF2D0] hover:bg-amber-200/70 text-slate-900 border border-amber-400/70 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Volume2 size={16} className="text-amber-800" />
                  <span>{t.listenVoiceBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBookTool(selectedToolDetail, 'detail-tool')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
                >
                  <span>{t.bookToolBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    notify(
                      `${t.callOwnerBtn} • ${
                        tx(selectedToolDetail.ownerName || selectedToolDetail.owner) || t.defaultToolOwner
                      }`
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border-2 border-amber-500 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Phone size={15} />
                  <span>{t.callOwnerBtn}</span>
                </button>

                <p className="text-[11px] text-center text-slate-500 font-semibold">
                  {t.toolNote}
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'tools' && !selectedToolDetail && (
          <section className="space-y-4">
            <div className="bg-[#FDF8EA] rounded-3xl p-4 sm:p-6 border border-amber-300/85 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-200/85 via-amber-100 to-orange-100 border border-amber-300 flex items-center justify-center shrink-0 shadow-2xs relative">
                  <Wrench size={34} className="text-[#7C1D1D]" />
                  <span className="w-7 h-7 rounded-full bg-white border border-amber-300 flex items-center justify-center absolute -bottom-1.5 -right-1.5 shadow-xs">
                    <Hammer size={14} className="text-amber-700" />
                  </span>
                </div>

                <div className="space-y-1.5 min-w-0 flex-1">
                  <h2 className="text-base sm:text-xl font-black text-slate-900">
                    {t.toolsTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    {t.toolsSub}
                  </p>
                  <div className="pt-0.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakToolGuideMessage(lang)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FBF2D8] hover:bg-amber-100 text-slate-900 border border-amber-300/90 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Volume2 size={14} className="text-[#7C1D1D]" />
                      <span>{t.listenGuideBtn}</span>
                      <span className="inline-flex items-center gap-1 text-slate-700">
                        <Play size={11} className="fill-current" />
                        <span>{t.playLabel}</span>
                      </span>
                    </button>

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={stopAudio}
                        className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Square size={11} />
                        <span>{t.stopVoice}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleToolSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <button
                  type="button"
                  onClick={toggleVoiceListen}
                  className={`md:col-span-6 py-3.5 px-5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2.5 cursor-pointer transition shadow-sm border ${
                    isListening
                      ? 'bg-red-600 text-white border-red-700 animate-pulse'
                      : 'bg-gradient-to-r from-[#D98208] via-[#F2B729] to-[#F7C948] hover:from-[#C57405] hover:to-[#EBB82F] text-[#261404] border-amber-500/50'
                  }`}
                >
                  <Mic size={18} />
                  <span>{isListening ? t.listeningBadge : t.tapToSpeak}</span>
                </button>

                <button
                  type="submit"
                  className="md:col-span-6 py-3.5 px-5 rounded-2xl bg-[#FFFDF7] hover:bg-amber-50 text-slate-900 border border-amber-300 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-2xs transition"
                >
                  <Search size={18} className="text-slate-800" />
                  <span>{t.searchToolsBtn}</span>
                </button>
              </form>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-700">
                  {t.quickToolTitle}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_TOOL_CHIPS.map((chip) => {
                    const { key, query, labels, Icon } = chip;
                    const labelText = labels[lang] || labels.en;
                    const isSelected =
                      toolActiveFilter.trim().toLowerCase() === query.toLowerCase() ||
                      toolSearchQuery.trim().toLowerCase() === labelText.toLowerCase();

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickToolChip(chip)}
                        className={`px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border transition ${
                          isSelected
                            ? 'bg-amber-400 text-[#3B0808] border-amber-500 shadow-2xs'
                            : 'bg-[#FFFDF7] hover:bg-amber-100/80 text-slate-800 border-amber-300/80'
                        }`}
                      >
                        <Icon size={14} className="text-[#7C1D1D] shrink-0" />
                        <span>{labelText}</span>
                      </button>
                    );
                  })}

                  {(toolSearchQuery || toolActiveFilter) && (
                    <button
                      type="button"
                      onClick={clearToolSearchFilter}
                      className="px-3 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 transition"
                      title={t.clearFilterBtn}
                    >
                      <Delete size={14} className="shrink-0" />
                      <span>{t.clearFilterBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#FDF8EA] border border-amber-300/85 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-2xs">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {toolVoiceCaption || t.toolVoiceDefault}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-0.5 text-amber-700/80 px-1">
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4 rounded-full bg-amber-700" />
                  <span className="w-1 h-2 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-5 rounded-full bg-amber-700" />
                  <span className="w-1 h-3 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4.5 rounded-full bg-amber-700" />
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                </div>

                <button
                  type="button"
                  onClick={() => speakToolGuideMessage(lang)}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Play"
                >
                  <Play size={14} className="fill-current" />
                </button>

                <button
                  type="button"
                  onClick={stopAudio}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Pause"
                >
                  <Pause size={14} className="fill-current" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 flex items-center gap-2 bg-white border border-amber-300/90 rounded-xl px-4 py-2.5 focus-within:border-[#7C1D1D] shadow-2xs">
                <Search size={17} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={toolSearchQuery}
                  onChange={(e) => {
                    setToolSearchQuery(e.target.value);
                    setToolActiveFilter('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleToolSearch(null, toolSearchQuery);
                    }
                  }}
                  placeholder={t.searchToolPlaceholder}
                  className="w-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {(toolSearchQuery || toolActiveFilter) && (
                  <button
                    type="button"
                    onClick={clearToolSearchFilter}
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#7C1D1D] inline-flex items-center gap-1 text-xs font-extrabold cursor-pointer shrink-0"
                    title={t.clearFilterBtn}
                  >
                    <Delete size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowToolForm((prev) => {
                    const next = !prev;
                    if (!next) stopToolCamera();
                    return next;
                  });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm"
              >
                <Plus size={16} />
                <span>{t.addToolBtn}</span>
              </button>
            </div>

            {showToolForm && (
              <form
                onSubmit={handleCreateTool}
                className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4"
              >
                <div className="bg-amber-50/80 border-2 border-dashed border-amber-300 rounded-2xl p-4 space-y-3">
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-extrabold text-[#7C1D1D] inline-flex items-center gap-1.5">
                      <ImagePlus size={16} />
                      <span>{t.toolPhotoLabel}</span>
                    </p>
                    <p className="text-xs text-slate-600">{t.toolPhotoSub}</p>
                  </div>

                  <input
                    ref={toolFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleToolPhotoFile}
                    className="hidden"
                  />

                  {toolPhoto ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3 rounded-xl border border-amber-200">
                      <img
                        src={toolPhoto}
                        alt="Tool preview"
                        className="w-28 h-24 rounded-xl object-cover border border-amber-300 shrink-0"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toolFileInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <ImagePlus size={14} />
                          <span>{t.uploadPhotoBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setToolPhoto('');
                            startToolCamera();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} />
                          <span>{t.retakePhotoBtn}</span>
                        </button>
                      </div>
                    </div>
                  ) : toolCameraOpen ? (
                    <div className="space-y-2.5 bg-white p-3 rounded-xl border border-amber-200">
                      <video
                        ref={toolVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full max-h-56 rounded-xl object-cover bg-black"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={captureToolCameraPhoto}
                          className="px-4 py-2 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Camera size={14} />
                          <span>{t.capturePhotoBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={stopToolCamera}
                          className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                        >
                          Close Camera
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toolFileInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-amber-100 text-[#7C1D1D] border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <ImagePlus size={14} />
                        <span>{t.uploadPhotoBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={startToolCamera}
                        className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3B0808] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Camera size={14} />
                        <span>{t.takePhotoBtn}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder={t.toolNamePlaceholder}
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder={t.toolLocationPlaceholder}
                    value={toolLocation}
                    onChange={(e) => setToolLocation(e.target.value)}
                    className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={t.toolRentPlaceholder}
                    value={toolRent}
                    onChange={(e) => setToolRent(e.target.value)}
                    className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopToolCamera();
                      setShowToolForm(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold cursor-pointer"
                  >
                    {t.saveToolBtn}
                  </button>
                </div>
              </form>
            )}

            {filteredTools.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-amber-200">
                {t.noTools}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTools.map((tool, idx) => {
                  const toolImgSrc = getLocalizedField(tool.photo || tool.imageUrl, 'en');
                  const canDeleteTool = canUserDeleteTool(tool);

                  return (
                    <div
                      key={getItemIdentifier(tool) || `tool-${idx}`}
                      className="bg-[#FFFDF8] rounded-2xl overflow-hidden border border-amber-200/90 shadow-xs flex flex-col justify-between"
                    >
                      <div
                        onClick={() => setSelectedToolDetail(tool)}
                        className="cursor-pointer"
                      >
                        <div className="h-40 bg-gradient-to-br from-amber-100/90 via-amber-50 to-orange-100/70 flex items-center justify-center border-b border-amber-100 overflow-hidden">
                          {toolImgSrc ? (
                            <img
                              src={toolImgSrc}
                              alt={tx(tool.name) || 'Tool'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-2xl bg-white/90 text-[#7C1D1D] flex items-center justify-center shadow-xs border border-amber-200">
                              <Wrench size={28} />
                            </div>
                          )}
                        </div>

                        <div className="p-4 space-y-1">
                          <h3 className="font-black text-base text-slate-900">
                            {tx(tool.name)}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1">
                            <MapPin size={13} className="text-red-500 shrink-0" />
                            <span>{tx(tool.location)}</span>
                          </p>
                          {(tool.rent || tool.rate) && (
                            <p className="text-xs sm:text-sm font-extrabold text-emerald-700 flex items-center gap-1 pt-0.5">
                              <Coins size={14} className="text-amber-500 shrink-0" />
                              <span>{tx(tool.rent || tool.rate)}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-4 pb-4 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleBookTool(tool, idx)}
                          className="w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-gradient-to-b from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <Wrench size={14} />
                          <span>{t.bookToolBtn}</span>
                        </button>

                        {canDeleteTool && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTool(tool, idx)}
                            className="w-full py-2 px-3 rounded-xl text-xs font-extrabold text-white bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>{t.deleteBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'reels' && (
          <section className="space-y-4">
            <div className="bg-[#FDF8EA] rounded-3xl p-4 sm:p-6 border border-amber-300/85 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-200/85 via-amber-100 to-orange-100 border border-amber-300 flex items-center justify-center shrink-0 shadow-2xs relative">
                  <Clapperboard size={34} className="text-[#7C1D1D]" />
                  <span className="w-7 h-7 rounded-full bg-white border border-amber-300 flex items-center justify-center absolute -bottom-1.5 -right-1.5 shadow-xs">
                    <Film size={14} className="text-amber-700" />
                  </span>
                </div>

                <div className="space-y-1.5 min-w-0 flex-1">
                  <h2 className="text-base sm:text-xl font-black text-slate-900">
                    {t.reelsTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    {t.reelsSub}
                  </p>
                  <div className="pt-0.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakReelGuideMessage(lang)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FBF2D8] hover:bg-amber-100 text-slate-900 border border-amber-300/90 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Volume2 size={14} className="text-[#7C1D1D]" />
                      <span>{t.listenGuideBtn}</span>
                      <span className="inline-flex items-center gap-1 text-slate-700">
                        <Play size={11} className="fill-current" />
                        <span>{t.playLabel}</span>
                      </span>
                    </button>

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={stopAudio}
                        className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Square size={11} />
                        <span>{t.stopVoice}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleReelSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <button
                  type="button"
                  onClick={toggleVoiceListen}
                  className={`md:col-span-6 py-3.5 px-5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2.5 cursor-pointer transition shadow-sm border ${
                    isListening
                      ? 'bg-red-600 text-white border-red-700 animate-pulse'
                      : 'bg-gradient-to-r from-[#D98208] via-[#F2B729] to-[#F7C948] hover:from-[#C57405] hover:to-[#EBB82F] text-[#261404] border-amber-500/50'
                  }`}
                >
                  <Mic size={18} />
                  <span>{isListening ? t.listeningBadge : t.tapToSpeak}</span>
                </button>

                <button
                  type="submit"
                  className="md:col-span-6 py-3.5 px-5 rounded-2xl bg-[#FFFDF7] hover:bg-amber-50 text-slate-900 border border-amber-300 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-2xs transition"
                >
                  <Search size={18} className="text-slate-800" />
                  <span>{t.searchVideosBtn}</span>
                </button>
              </form>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-700">
                  {t.quickReelTitle}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_REEL_CHIPS.map((chip) => {
                    const { key, query, labels, Icon } = chip;
                    const labelText = labels[lang] || labels.en;
                    const isSelected =
                      reelActiveFilter.trim().toLowerCase() === query.toLowerCase() ||
                      reelSearchQuery.trim().toLowerCase() === labelText.toLowerCase();

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickReelChip(chip)}
                        className={`px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border transition ${
                          isSelected
                            ? 'bg-amber-400 text-[#3B0808] border-amber-500 shadow-2xs'
                            : 'bg-[#FFFDF7] hover:bg-amber-100/80 text-slate-800 border-amber-300/80'
                        }`}
                      >
                        <Icon size={14} className="text-[#7C1D1D] shrink-0" />
                        <span>{labelText}</span>
                      </button>
                    );
                  })}

                  {(reelSearchQuery || reelActiveFilter) && (
                    <button
                      type="button"
                      onClick={clearReelSearchFilter}
                      className="px-3 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 transition"
                      title={t.clearFilterBtn}
                    >
                      <Delete size={14} className="shrink-0" />
                      <span>{t.clearFilterBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#FDF8EA] border border-amber-300/85 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-2xs">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {reelVoiceCaption || t.reelVoiceDefault}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-0.5 text-amber-700/80 px-1">
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4 rounded-full bg-amber-700" />
                  <span className="w-1 h-2 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-5 rounded-full bg-amber-700" />
                  <span className="w-1 h-3 rounded-full bg-amber-600/70" />
                  <span className="w-1 h-4.5 rounded-full bg-amber-700" />
                  <span className="w-1 h-2.5 rounded-full bg-amber-600/70" />
                </div>

                <button
                  type="button"
                  onClick={() => speakReelGuideMessage(lang)}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Play"
                >
                  <Play size={14} className="fill-current" />
                </button>

                <button
                  type="button"
                  onClick={stopAudio}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-slate-900 inline-flex items-center justify-center cursor-pointer"
                  title="Pause"
                >
                  <Pause size={14} className="fill-current" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 flex items-center gap-2 bg-white border border-amber-300/90 rounded-xl px-4 py-2.5 focus-within:border-[#7C1D1D] shadow-2xs">
                <Search size={17} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={reelSearchQuery}
                  onChange={(e) => {
                    setReelSearchQuery(e.target.value);
                    setReelActiveFilter('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleReelSearch(null, reelSearchQuery);
                    }
                  }}
                  placeholder={t.searchReelPlaceholder}
                  className="w-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {(reelSearchQuery || reelActiveFilter) && (
                  <button
                    type="button"
                    onClick={clearReelSearchFilter}
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#7C1D1D] inline-flex items-center gap-1 text-xs font-extrabold cursor-pointer shrink-0"
                    title={t.clearFilterBtn}
                  >
                    <Delete size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowReelForm((prev) => !prev)}
                className="px-5 py-2.5 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm"
              >
                <Plus size={16} />
                <span>{t.addReelBtn}</span>
              </button>
            </div>

            {showReelForm && (
              <form
                onSubmit={handleCreateReel}
                className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4"
              >
                <div className="bg-amber-50/80 border-2 border-dashed border-amber-300 rounded-2xl p-4 space-y-3">
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-extrabold text-[#7C1D1D] inline-flex items-center gap-1.5">
                      <Video size={16} />
                      <span>{t.reelVideoLabel}</span>
                    </p>
                    <p className="text-xs text-slate-600">{t.reelVideoSub}</p>
                  </div>

                  <input
                    ref={reelFileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleReelVideoFile}
                    className="hidden"
                  />

                  {reelPreviewUrl ? (
                    <div className="space-y-2.5 bg-white p-3 rounded-xl border border-amber-200">
                      <video
                        src={reelPreviewUrl}
                        controls
                        className="w-full max-h-56 rounded-xl object-cover bg-black"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700 truncate">
                          {reelFile?.name || 'Selected Video'}
                        </span>
                        <button
                          type="button"
                          onClick={() => reelFileInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} />
                          <span>{t.changeVideoBtn}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => reelFileInputRef.current?.click()}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3B0808] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Video size={15} />
                      <span>{t.chooseVideoBtn}</span>
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  placeholder={t.reelCaptionPlaceholder}
                  value={reelCaption}
                  onChange={(e) => setReelCaption(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReelForm(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#7C1D1D] hover:bg-[#5C1212] text-white text-xs font-extrabold cursor-pointer"
                  >
                    {t.postReelBtn}
                  </button>
                </div>
              </form>
            )}

            {filteredReels.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-amber-200">
                {t.noReels}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredReels.map((reel, idx) => {
                  const canDeleteReel = canUserDeleteReel(reel);
                  return (
                    <div
                      key={getItemIdentifier(reel) || `reel-${idx}`}
                      className="bg-[#FFFDF8] rounded-2xl overflow-hidden border border-amber-200 shadow-xs flex flex-col justify-between"
                    >
                      <div>
                        {reel.videoUrl ? (
                          <video
                            src={getLocalizedField(reel.videoUrl, 'en')}
                            controls
                            className="w-full aspect-[4/3] object-cover bg-black"
                          />
                        ) : (
                          <div className="w-full aspect-[4/3] bg-amber-100/70 text-[#7C1D1D] flex flex-col items-center justify-center gap-1 p-4 text-center">
                            <Film size={28} />
                            <span className="text-xs font-extrabold">Skill Reel</span>
                          </div>
                        )}
                        <div className="p-3.5">
                          <p className="text-xs sm:text-sm font-bold text-slate-800">
                            {tx(reel.caption || reel.title || reel.skill || 'Skill Reel')}
                          </p>
                        </div>
                      </div>

                      {canDeleteReel && (
                        <div className="px-3.5 pb-3.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteReel(reel, idx)}
                            className="w-full py-2 px-3 rounded-xl text-xs font-extrabold text-white bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>{t.deleteBtn}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'profile' && (
          <section className="bg-white rounded-2xl p-5 border border-amber-200 shadow-xs space-y-4">
            {user ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {user.selfie ? (
                    <img
                      src={getLocalizedField(user.selfie, 'en')}
                      alt={tx(user.name) || 'Profile'}
                      className="w-24 h-24 rounded-full object-cover border-4 border-emerald-500 shrink-0"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-amber-100 text-[#7C1D1D] flex items-center justify-center shrink-0">
                      <Camera size={28} />
                    </div>
                  )}
                  <div className="text-center sm:text-left space-y-1 min-w-0">
                    <h2 className="text-lg font-extrabold text-[#7C1D1D] truncate">
                      {tx(user.name) || 'Verified Member'}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600">
                      +91 {tx(user.phone)} • {tx(user.role) || 'worker'}
                    </p>
                    {user.skill && (
                      <p className="text-xs text-slate-700">Skill: {tx(user.skill)}</p>
                    )}
                    {user.location && (
                      <p className="text-xs text-slate-500">{tx(user.location)}</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#7C1D1D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>{t.logout}</span>
                </button>
              </div>
            ) : (
              <div className="text-center space-y-3 py-4">
                <p className="text-sm text-slate-600">{t.loginBtn}</p>
                <button
                  type="button"
                  onClick={() => setShowAuth(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#7C1D1D] text-white text-xs font-extrabold cursor-pointer"
                >
                  {t.loginBtn}
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF8] border-t border-amber-300/90 shadow-lg px-2 py-1.5"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-4 gap-1.5 sm:gap-2.5">
          {[
            { id: 'jobs', label: t.tabJobs, Icon: Briefcase },
            { id: 'tools', label: t.tabTools, Icon: Wrench },
            { id: 'reels', label: t.tabReels, Icon: Film },
            { id: 'profile', label: t.tabProfile, Icon: UserIcon }
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateToTab(id)}
                className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-extrabold cursor-pointer transition border ${
                  active
                    ? 'text-[#7C1D1D] bg-[#FBF1D3] border-[#7C1D1D]/50 shadow-2xs'
                    : 'text-slate-700 bg-white hover:bg-amber-50 border-amber-200/80'
                }`}
              >
                <BrandLogo size={14} />
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showSosModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 border-2 border-red-200 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <PhoneCall size={24} />
            </div>
            <h3 className="text-lg font-extrabold text-red-700">{t.sosTitle}</h3>
            <p className="text-xs text-slate-600">{t.sosDesc}</p>
            {sosStatusMsg && (
              <p className="text-xs font-extrabold text-emerald-700 flex items-center justify-center gap-1">
                <CheckCircle2 size={15} />
                <span>{sosStatusMsg}</span>
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowSosModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleTriggerSos}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer"
              >
                {t.sosConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
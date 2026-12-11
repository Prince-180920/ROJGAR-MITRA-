import React, { useState, useEffect } from 'react';
import { Briefcase, Wrench, Video, MapPin, User, LayoutDashboard, Users } from 'lucide-react';
import { translations } from './components/translations';
import {
  fetchJobsFromServer,
  fetchToolsFromServer,
  rentToolOnServer,
  submitJobApplication,
  triggerSosAlert,
  recordAudioClip,
  voiceSearchViaBackend,
} from './api/api';
import SplashScreen from './components/SplashScreen';
import AuthFlow from './components/AuthFlow';
import JobDetails from './components/JobDetails';
import Navbar from './components/Navbar';
import VoiceBox from './components/VoiceBox';
import HiddenSkillFinder from './components/HiddenSkillFinder';
import JobsTab from './components/JobsTab';
import EmployerDashboard from './components/EmployerDashboard';
import OtherTabs from './components/OtherTabs';
import ProfileTab from './components/ProfileTab';

const navProfileLabel = { bn: 'প্রোফাইল', hi: 'प्रोफ़ाइल', en: 'Profile' };
const empNavLabels = {
  bn: { dash: 'ড্যাশবোর্ড', workers: 'কর্মী খুঁজুন', tools: 'যন্ত্রপাতি', profile: 'প্রোফাইল' },
  hi: { dash: 'डैशबोर्ड', workers: 'कर्मचारी खोजें', tools: 'उपकरण', profile: 'प्रोफ़ाइल' },
  en: { dash: 'Dashboard', workers: 'Hire Workers', tools: 'Tools', profile: 'Profile' }
};

const STORAGE_KEY = 'rojgar_mitra_user_v1';

function getCleanPhone(userObj) {
  if (!userObj?.phone) return 'guest';
  const digits = String(userObj.phone).replace(/[^0-9]/g, '');
  return digits.slice(-10) || 'guest';
}

export default function App() {
  const savedUser = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [userProfile, setUserProfile] = useState(savedUser);
  const [screen, setScreen] = useState(savedUser ? 'app' : 'splash');
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs');
  const [lang, setLang] = useState('bn');
  const t = translations[lang] || translations.bn;
  const empT = empNavLabels[lang] || empNavLabels.bn;

  const isEmployer = userProfile?.role === 'employer';

  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [sosActive, setSosActive] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState([]);

  const [jobs, setJobs] = useState([]);
  const [tools, setTools] = useState([]);

  const [reels, setReels] = useState([
    { id: 1, worker: 'Bikash Das', skill: { bn: 'হাউস ওয়্যারিং ও ইনভার্টার সেটআপ', hi: 'हाउस वायरिंग और इन्वर्टर सेटअप', en: 'House Wiring & Inverter Setup' }, duration: '15 sec' },
    { id: 2, worker: 'Suman Mondal', skill: { bn: 'টাইলস কাটিং ও মার্বেল ফিটিং', hi: 'टाइल्स कटिंग और मार्बल फिटिंग', en: 'Tile Cutting & Marble Fitting' }, duration: '20 sec' },
  ]);

  useEffect(() => {
    const phone10 = getCleanPhone(userProfile);
    const key = `rm_applied_list_${phone10}`;
    try {
      const savedList = JSON.parse(localStorage.getItem(key) || '[]');
      setAppliedJobs(Array.isArray(savedList) ? savedList.map((item) => item.id || item) : []);
    } catch {
      setAppliedJobs([]);
    }
  }, [userProfile]);

  const reloadJobs = () => {
    fetchJobsFromServer()
      .then((data) => {
        if (Array.isArray(data)) setJobs(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    reloadJobs();
    fetchToolsFromServer()
      .then((data) => {
        if (Array.isArray(data)) setTools(data);
      })
      .catch(() => {});
  }, []);

  const saveProfileAndEnter = (profileData) => {
    setUserProfile(profileData);
    setActiveTab('jobs');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profileData));
      localStorage.setItem('rm_user', JSON.stringify(profileData));
    } catch {}
    setScreen('app');
  };

  const handleGuestStart = () => {
    const guestUser = {
      name: lang === 'bn' ? 'অতিথি কর্মী (Guest)' : lang === 'hi' ? 'गेस्ट कामगार (Guest)' : 'Guest Worker',
      phone: 'Not Linked',
      role: 'worker',
      skill: lang === 'bn' ? 'ভয়েস সার্চ মোড' : 'Voice Search Mode',
      selfie: '',
      isGuest: true,
    };
    saveProfileAndEnter(guestUser);
  };

  const handleApply = async (job) => {
    const phone10 = getCleanPhone(userProfile);
    const key = `rm_applied_list_${phone10}`;

    if (!appliedJobs.includes(job.id)) {
      const nextApplied = [...appliedJobs, job.id];
      setAppliedJobs(nextApplied);

      try {
        const existingList = JSON.parse(localStorage.getItem(key) || '[]');
        if (!existingList.some((item) => item.id === job.id)) {
          localStorage.setItem(key, JSON.stringify([job, ...existingList]));
        }
        window.dispatchEvent(new Event('rm_jobs_updated'));
      } catch {}

      try {
        await submitJobApplication({
          jobId: job.id,
          title: typeof job.title === 'object' ? job.title.en : job.title,
          applicant: userProfile?.name || 'Guest Worker',
          phone: userProfile?.phone || 'Guest',
        });
      } catch {}
    }
  };

  const handleToggleSos = async (nextState) => {
    setSosActive(nextState);
    if (nextState) {
      try {
        await triggerSosAlert({
          user: userProfile?.name || 'Guest Worker',
          location: 'Rajarhat / Chakpachuria',
          timestamp: new Date().toISOString(),
        });
      } catch {}
    }
  };

  const handleRentTool = async (id) => {
    setTools(tools.map((tool) => (tool.id === id ? { ...tool, available: false } : tool)));
    try {
      const res = await rentToolOnServer(id);
      if (res.tools) setTools(res.tools);
    } catch {}
  };

  const speakReply = (replyText) => {
    if (!('speechSynthesis' in window) || !replyText) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(replyText);
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ||
      voices.find((v) => v.lang.toLowerCase().includes('in')) ||
      voices[0];
    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    }
    utterance.rate = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceSearch = async () => {
    if (isListening) return;
    setIsListening(true);
    setVoiceText('');
    setAiResponse('');

    try {
      const { audioBase64, mimeType } = await recordAudioClip(4200);
      setIsListening(false);
      setVoiceText(lang === 'bn' ? 'AI শুনছে ও কাজ খুঁজছে...' : lang === 'hi' ? 'AI काम खोज रहा है...' : 'AI is finding jobs...');

      const res = await voiceSearchViaBackend(audioBase64, mimeType, lang);
      if (res.success) {
        setVoiceText(res.spokenText || 'Voice Query');
        setAiResponse(res.replyText);
        speakReply(res.replyText);
      } else {
        setVoiceText('');
        setAiResponse(lang === 'bn' ? 'আবার মাইকে চাপ দিয়ে স্পষ্ট করে বলুন।' : 'Please tap mic and speak again.');
      }
    } catch {
      setIsListening(false);
      setAiResponse(lang === 'bn' ? 'মাইক বা ব্যাকএন্ড সার্ভার চেক করুন।' : 'Please check mic or backend server.');
    }
  };

  if (screen === 'splash') {
    return (
      <SplashScreen
        lang={lang}
        setLang={setLang}
        onStart={() => setScreen('auth')}
        onGuestStart={handleGuestStart}
      />
    );
  }

  if (screen === 'auth') {
    return (
      <AuthFlow
        lang={lang}
        onBackToSplash={() => setScreen('splash')}
        onComplete={(profileData) => saveProfileAndEnter(profileData)}
      />
    );
  }

  if (selectedJob && !isEmployer) {
    return (
      <JobDetails
        job={selectedJob}
        lang={lang}
        isApplied={appliedJobs.includes(selectedJob.id)}
        onApply={handleApply}
        onBack={() => setSelectedJob(null)}
      />
    );
  }

  return (
    <div
      className={`min-h-screen pb-24 text-slate-900 ${
        isEmployer ? 'bg-[#F4F6FF]' : 'bg-[#FFFBF5]'
      }`}
    >
      <Navbar lang={lang} setLang={setLang} sosActive={sosActive} setSosActive={handleToggleSos} t={t} />

      {/* শুধু Worker মোডে VoiceBox দেখাবে */}
      {!isEmployer && activeTab !== 'profile' && (
        <VoiceBox
          t={t}
          activeTab={activeTab}
          isListening={isListening}
          handleVoiceSearch={handleVoiceSearch}
          voiceText={voiceText}
          aiResponse={aiResponse}
        />
      )}

      <main className="max-w-3xl mx-auto px-4 pt-4">
        {/* EMPLOYER পুরো আলাদা অ্যাপ ইন্টারফেস */}
        {isEmployer ? (
          <>
            {activeTab === 'jobs' && (
              <EmployerDashboard
                user={userProfile}
                lang={lang}
                onJobsUpdated={reloadJobs}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileTab
                user={userProfile}
                lang={lang}
                onLogout={() => {
                  try {
                    localStorage.removeItem(STORAGE_KEY);
                    localStorage.removeItem('rm_user');
                  } catch {}
                  setUserProfile(null);
                  setAppliedJobs([]);
                  setActiveTab('jobs');
                  setScreen('splash');
                }}
              />
            )}

            {(activeTab === 'reels' || activeTab === 'tools') && (
              <OtherTabs
                activeTab={activeTab}
                jobs={jobs}
                tools={tools}
                handleRentTool={handleRentTool}
                reels={reels}
                setReels={setReels}
                lang={lang}
                t={t}
              />
            )}
          </>
        ) : (
          /* WORKER অ্যাপ ইন্টারফেস */
          <>
            {activeTab === 'jobs' && (
              <>
                <HiddenSkillFinder lang={lang} jobs={jobs} onSelectJob={(job) => setSelectedJob(job)} />
                <JobsTab
                  jobs={jobs}
                  setJobs={setJobs}
                  user={userProfile}
                  appliedJobs={appliedJobs}
                  onSelectJob={(job) => setSelectedJob(job)}
                  lang={lang}
                  t={t}
                />
              </>
            )}

            {activeTab === 'profile' && (
              <ProfileTab
                user={userProfile}
                appliedCount={appliedJobs.length}
                lang={lang}
                onLogout={() => {
                  try {
                    localStorage.removeItem(STORAGE_KEY);
                    localStorage.removeItem('rm_user');
                  } catch {}
                  setUserProfile(null);
                  setAppliedJobs([]);
                  setActiveTab('jobs');
                  setScreen('splash');
                }}
              />
            )}

            <OtherTabs
              activeTab={activeTab}
              jobs={jobs}
              tools={tools}
              handleRentTool={handleRentTool}
              reels={reels}
              setReels={setReels}
              lang={lang}
              t={t}
            />
          </>
        )}
      </main>

      {/* Bottom Navigation Bar: Employer ও Worker-এর জন্য সম্পূর্ণ আলাদা */}
      {isEmployer ? (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-indigo-200 px-2 py-2.5 flex justify-around items-center shadow-lg z-50">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'jobs' ? 'text-indigo-700 font-bold' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard size={19} /> {empT.dash}
          </button>
          <button
            onClick={() => setActiveTab('reels')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'reels' ? 'text-indigo-700 font-bold' : 'text-slate-500'
            }`}
          >
            <Users size={19} /> {empT.workers}
          </button>
          <button
            onClick={() => setActiveTab('tools')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'tools' ? 'text-indigo-700 font-bold' : 'text-slate-500'
            }`}
          >
            <Wrench size={19} /> {empT.tools}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'profile' ? 'text-indigo-700 font-bold' : 'text-slate-500'
            }`}
          >
            <User size={19} /> {empT.profile}
          </button>
        </nav>
      ) : (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-orange-200 px-2 py-2.5 flex justify-around items-center shadow-lg z-50">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'jobs' ? 'text-[#7B1E1E] font-bold' : 'text-slate-500'
            }`}
          >
            <Briefcase size={19} /> {t.navJobs}
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'map' ? 'text-[#7B1E1E] font-bold' : 'text-slate-500'
            }`}
          >
            <MapPin size={19} /> {t.navMap}
          </button>
          <button
            onClick={() => setActiveTab('tools')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'tools' ? 'text-[#7B1E1E] font-bold' : 'text-slate-500'
            }`}
          >
            <Wrench size={19} /> {t.navTools}
          </button>
          <button
            onClick={() => setActiveTab('reels')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'reels' ? 'text-[#7B1E1E] font-bold' : 'text-slate-500'
            }`}
          >
            <Video size={19} /> {t.navReels}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-0.5 text-[11px] ${
              activeTab === 'profile' ? 'text-[#7B1E1E] font-bold' : 'text-slate-500'
            }`}
          >
            <User size={19} /> {navProfileLabel[lang] || 'Profile'}
          </button>
        </nav>
      )}
    </div>
  );
}
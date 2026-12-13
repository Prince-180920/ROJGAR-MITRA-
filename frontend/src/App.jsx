import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import VoiceBox from './components/VoiceBox';
import JobsTab from './components/JobsTab';
import * as OtherTabs from './components/OtherTabs';
import AuthFlow from './components/AuthFlow';
import ProfileTab from './components/ProfileTab';
import InteractiveDotBackground from './components/InteractiveDotBackground';
import { Briefcase, Wrench, Video, User, Globe, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState('en');

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rojgar_mitra_user_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [screen, setScreen] = useState(() => {
    return localStorage.getItem('rojgar_mitra_user_v1') ? 'dashboard' : 'splash';
  });

  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [reels, setReels] = useState([]);
  const [tools, setTools] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sosActive, setSosActive] = useState(false);

  const updateLanguage = (newLang) => {
    if (!['en', 'bn', 'hi'].includes(newLang)) return;
    setLang(newLang);
    localStorage.setItem('rojgar_mitra_lang', newLang);
    if (user) {
      const updatedUser = { ...user, lang: newLang };
      setUser(updatedUser);
      localStorage.setItem('rojgar_mitra_user_v1', JSON.stringify(updatedUser));
    }
  };

  const loadAllData = () => {
    fetch('/api/jobs').then((r) => (r.ok ? r.json() : [])).then((d) => Array.isArray(d) && setJobs(d)).catch(() => {});
    fetch('/api/reels').then((r) => (r.ok ? r.json() : [])).then((d) => Array.isArray(d) && setReels(d)).catch(() => {});
    fetch('/api/tools').then((r) => (r.ok ? r.json() : [])).then((d) => Array.isArray(d) && setTools(d)).catch(() => {});
  };

  useEffect(() => {
    loadAllData();
    window.addEventListener('rm_jobs_updated', loadAllData);
    return () => window.removeEventListener('rm_jobs_updated', loadAllData);
  }, []);

  const handleTabChange = (nextTab) => {
    setSearchQuery('');
    setActiveTab(nextTab);
  };

  const handleLogout = () => {
    localStorage.removeItem('rojgar_mitra_user_v1');
    setUser(null);
    setActiveTab('jobs');
    setSearchQuery('');
    setScreen('splash');
  };

  if (!user && screen === 'splash') {
    const splashCopy = {
      en: {
        tagline: 'Sabko Rojgar — Livelihood for All',
        desc: 'Voice-assisted local jobs, verified employers, skill showcase & tool sharing across India.',
        choose: 'Select Your Preferred Language',
        cta: 'Continue to Login / Sign Up'
      },
      bn: {
        tagline: 'সবকো রোজগার — সবার জন্য জীবিকা',
        desc: 'ভয়েস সহায়তায় কাছের কাজ, ভেরিফায়েড নিয়োগকর্তা, দক্ষতা প্রদর্শন ও যন্ত্রপাতি শেয়ারিং।',
        choose: 'আপনার পছন্দের ভাষা বেছে নিন',
        cta: 'লগইন / সাইন আপ করতে এগিয়ে যান'
      },
      hi: {
        tagline: 'सबको रोजगार — सभी के लिए आजीविका',
        desc: 'आवाज़ सहायता के साथ स्थानीय नौकरी, सत्यापित नियोक्ता, कौशल प्रदर्शन और औजार साझाकरण।',
        choose: 'अपनी पसंदीदा भाषा चुनें',
        cta: 'लॉगिन / साइन अप के लिए आगे बढ़ें'
      }
    }[lang];

    return (
      <div className="relative min-h-screen text-slate-900 flex items-center justify-center p-4 overflow-hidden">
        <InteractiveDotBackground />

        <div className="relative z-10 max-w-md w-full bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-7 shadow-2xl border border-amber-200/80 space-y-6 text-center">
          <img
            src="/logo.png"
            alt="Rojgar Mitra Logo"
            className="w-20 h-20 rounded-2xl object-contain mx-auto shadow-md bg-white p-1.5 border border-amber-200"
          />

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#7C1D1D]">Rojgar Mitra</h1>
            <p className="text-xs font-extrabold text-amber-700">{splashCopy.tagline}</p>
            <p className="text-xs text-slate-500 pt-1 leading-relaxed">{splashCopy.desc}</p>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#7C1D1D]">
              <Globe size={15} />
              <span>{splashCopy.choose}</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'en', label: 'English', sub: 'Default' },
                { id: 'bn', label: 'বাংলা', sub: 'Bengali' },
                { id: 'hi', label: 'हिन्दी', sub: 'Hindi' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateLanguage(item.id)}
                  className={`py-2.5 px-2 rounded-xl border-2 text-center transition cursor-pointer ${
                    lang === item.id
                      ? 'bg-[#7C1D1D] text-white border-[#7C1D1D] shadow-md scale-[1.03]'
                      : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <div className="text-sm font-extrabold">{item.label}</div>
                  <div className={`text-[10px] ${lang === item.id ? 'text-amber-200' : 'text-slate-400'}`}>
                    {item.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScreen('auth')}
            className="w-full py-3.5 rounded-2xl bg-[#7C1D1D] hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition"
          >
            <ShieldCheck size={18} />
            <span>{splashCopy.cta}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <InteractiveDotBackground />
        <div className="relative z-10">
          <AuthFlow
            currentLang={lang}
            onLangChange={updateLanguage}
            onBack={() => setScreen('splash')}
            onComplete={(loggedInUser) => {
              const finalLang = loggedInUser?.lang || localStorage.getItem('rojgar_mitra_lang') || lang;
              updateLanguage(finalLang);
              setUser({ ...loggedInUser, lang: finalLang });
              setScreen('dashboard');
            }}
            onAuthComplete={(loggedInUser) => {
              const finalLang = loggedInUser?.lang || localStorage.getItem('rojgar_mitra_lang') || lang;
              updateLanguage(finalLang);
              setUser({ ...loggedInUser, lang: finalLang });
              setScreen('dashboard');
            }}
          />
        </div>
      </div>
    );
  }

  const bottomNavItems = [
    { id: 'jobs', label: lang === 'bn' ? 'কাজ' : lang === 'hi' ? 'काम' : 'Jobs', icon: Briefcase },
    { id: 'tools', label: lang === 'bn' ? 'যন্ত্রপাতি' : lang === 'hi' ? 'औजार' : 'Tools', icon: Wrench },
    { id: 'reels', label: lang === 'bn' ? 'স্কিল রিলস' : lang === 'hi' ? 'स्किल रील्स' : 'Skill Reels', icon: Video },
    { id: 'profile', label: lang === 'bn' ? 'প্রোফাইল' : lang === 'hi' ? 'प्रोफाइल' : 'Profile', icon: User }
  ];

  const backButtonLabel =
    lang === 'bn'
      ? 'পেছনে যান (কাজের তালিকা)'
      : lang === 'hi'
      ? 'पीछे जाएं (काम की सूची)'
      : 'Back to Jobs';

  const CombinedOtherTabs = OtherTabs.default;

  return (
    <div className="relative min-h-screen text-slate-900 pb-24">
      <InteractiveDotBackground />

      <div className="relative z-10">
        <Navbar
          user={user}
          lang={lang}
          setLang={updateLanguage}
          sosActive={sosActive}
          setSosActive={setSosActive}
          onSelectTab={handleTabChange}
          onLogout={handleLogout}
        />

        <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
          {activeTab !== 'jobs' && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleTabChange('jobs')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 hover:bg-amber-50 text-[#7C1D1D] border border-amber-300 text-xs sm:text-sm font-extrabold shadow-xs transition active:scale-95 cursor-pointer"
              >
                <ArrowLeft size={16} />
                <span>{backButtonLabel}</span>
              </button>
            </div>
          )}

          {['jobs', 'tools', 'reels'].includes(activeTab) && (
            <VoiceBox
              lang={lang}
              activeTab={activeTab}
              jobs={jobs}
              onSearch={setSearchQuery}
              onResult={setSearchQuery}
              onNavigate={handleTabChange}
            />
          )}

          {activeTab === 'jobs' && (
            <JobsTab
              jobs={jobs}
              setJobs={setJobs}
              user={user}
              lang={lang}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onJobsUpdated={loadAllData}
            />
          )}

          {activeTab !== 'jobs' && activeTab !== 'profile' && (
            CombinedOtherTabs ? (
              <CombinedOtherTabs
                activeTab={activeTab}
                tab={activeTab}
                user={user}
                lang={lang}
                jobs={jobs}
                tools={tools}
                setTools={setTools}
                reels={reels}
                setReels={setReels}
                searchQuery={searchQuery}
              />
            ) : (
              <>
                {activeTab === 'tools' && OtherTabs.ToolsTab && (
                  <OtherTabs.ToolsTab
                    user={user}
                    lang={lang}
                    tools={tools}
                    setTools={setTools}
                    searchQuery={searchQuery}
                  />
                )}
                {activeTab === 'reels' && OtherTabs.ReelsTab && (
                  <OtherTabs.ReelsTab
                    user={user}
                    lang={lang}
                    reels={reels}
                    setReels={setReels}
                    searchQuery={searchQuery}
                  />
                )}
                {activeTab === 'hidden' && OtherTabs.HiddenSkillTab && (
                  <OtherTabs.HiddenSkillTab user={user} lang={lang} />
                )}
                {activeTab === 'sos' && OtherTabs.SosTab && (
                  <OtherTabs.SosTab user={user} lang={lang} />
                )}
              </>
            )
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              user={user}
              setUser={setUser}
              lang={lang}
              setLang={updateLanguage}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-amber-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="max-w-xl mx-auto grid grid-cols-4 py-2 px-2">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  isActive
                    ? 'text-[#7C1D1D] bg-amber-100/80'
                    : 'text-slate-500 hover:text-[#7C1D1D]'
                }`}
              >
                <Icon size={18} className="mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
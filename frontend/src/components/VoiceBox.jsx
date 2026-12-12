import React from 'react';
import { Mic } from 'lucide-react';

export default function VoiceBox({ t, activeTab, isListening, handleVoiceSearch, voiceText, aiResponse }) {
  const titleText = t.voiceByTab?.[activeTab]?.title || t.voiceTitle;
  const subText = t.voiceByTab?.[activeTab]?.sub || t.voiceSub;

  return (
    <section className="max-w-3xl mx-auto p-4">
      <div className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm text-center">
        <span className="bg-orange-100 text-orange-700 text-[11px] font-bold px-3 py-1 rounded-full">
          {t.aiBadge}
        </span>
        <h2 className="text-lg font-bold text-slate-800 mt-2">{titleText}</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">{subText}</p>
        <button
          onClick={handleVoiceSearch}
          className={`mx-auto flex items-center gap-2 px-6 py-3 rounded-full text-white font-semibold shadow-md transition ${
            isListening ? 'bg-red-600 animate-pulse' : 'bg-orange-600 hover:bg-orange-700'
          }`}
        >
          <Mic size={19} /> {isListening ? t.listening : t.tapSpeak}
        </button>
        {voiceText && (
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-left text-sm">
            <p className="text-slate-400 text-xs">{t.youSaid}</p>
            <p className="font-semibold text-slate-800">"{voiceText}"</p>
            {aiResponse && <p className="mt-1.5 text-emerald-700 font-semibold text-xs">{aiResponse}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
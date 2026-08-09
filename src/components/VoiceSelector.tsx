import React from 'react';
import { AI_VOICES } from '../data/constants';
import { VoiceName } from '../types';
import { User, Sparkles, Check, Mic } from 'lucide-react';

interface VoiceSelectorProps {
  selectedVoice: VoiceName;
  onSelectVoice: (voice: VoiceName) => void;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  selectedVoice,
  onSelectVoice,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
          <Mic className="w-4 h-4 text-indigo-600" />
          Select AI Voice Persona
        </label>
        <span className="text-xs text-slate-500">5 High-Fidelity Voices</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {AI_VOICES.map((voice) => {
          const isSelected = selectedVoice === voice.id;
          return (
            <button
              key={voice.id}
              type="button"
              onClick={() => onSelectVoice(voice.id)}
              className={`relative text-left p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1">
                    {voice.name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {voice.badge}
                  </span>
                </div>

                <p className="text-xs font-semibold text-indigo-600 mb-1">
                  {voice.tone}
                </p>

                <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                  {voice.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100/80 flex items-center justify-between text-[10px] text-slate-400">
                <span>{voice.gender === 'female' ? 'Female' : 'Male'}</span>
                {isSelected && (
                  <span className="text-indigo-600 font-bold flex items-center gap-0.5">
                    <Check className="w-3 h-3" /> Selected
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

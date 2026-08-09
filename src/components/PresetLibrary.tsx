import React from 'react';
import { PRESET_SCRIPTS } from '../data/constants';
import { PresetScript, VoiceName } from '../types';
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react';

interface PresetLibraryProps {
  onSelectPreset: (preset: PresetScript) => void;
}

export const PresetLibrary: React.FC<PresetLibraryProps> = ({
  onSelectPreset,
}) => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <h4 className="text-sm font-bold text-slate-800">Sample Script Library</h4>
        </div>
        <span className="text-[11px] text-slate-400">Click to load script & style</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {PRESET_SCRIPTS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className="group text-left p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-1">
                <span>{preset.category}</span>
                <span className="text-indigo-600 font-bold">{preset.voice}</span>
              </div>
              <h5 className="text-xs font-bold text-slate-800 group-hover:text-indigo-700 transition-colors mb-1">
                {preset.title}
              </h5>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                "{preset.text}"
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-200/50 flex items-center justify-between text-[10px] text-indigo-600 font-semibold">
              <span>Use Template</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

import React from 'react';
import { EMOTION_STYLES } from '../data/constants';
import { Smile, Sparkles, MessageSquareCode } from 'lucide-react';

interface StyleSelectorProps {
  selectedStyleId: string;
  customStylePrompt: string;
  onSelectStyle: (styleId: string, promptPrefix: string) => void;
  onCustomStyleChange: (customPrompt: string) => void;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyleId,
  customStylePrompt,
  onSelectStyle,
  onCustomStyleChange,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
          <Smile className="w-4 h-4 text-indigo-600" />
          Delivery Tone & Emotion
        </label>
        <span className="text-xs text-slate-500">AI Inflection Control</span>
      </div>

      {/* Preset Pill Buttons */}
      <div className="flex flex-wrap gap-2">
        {EMOTION_STYLES.map((style) => {
          const isSelected = selectedStyleId === style.id;
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onSelectStyle(style.id, style.promptPrefix)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs font-semibold'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{style.label}</span>
            </button>
          );
        })}
      </div>

      {/* Custom Delivery Prompt Input */}
      <div className="pt-1">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <input
            type="text"
            value={customStylePrompt}
            onChange={(e) => onCustomStyleChange(e.target.value)}
            placeholder="Custom AI voice direction (e.g. 'Read like a excited game show host with dramatic pauses')"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <p className="text-[11px] text-slate-400 mt-1 pl-1">
          Gemini AI accepts natural language emotion directions prefixing your text script.
        </p>
      </div>
    </div>
  );
};

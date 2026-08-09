import React, { useState, useEffect } from 'react';
import { VoiceName, AudioItem, PresetScript } from './types';
import { VoiceSelector } from './components/VoiceSelector';
import { StyleSelector } from './components/StyleSelector';
import { AudioPlayer } from './components/AudioPlayer';
import { MultiSpeakerStudio } from './components/MultiSpeakerStudio';
import { BrowserSpeechStudio } from './components/BrowserSpeechStudio';
import { PresetLibrary } from './components/PresetLibrary';
import {
  Mic,
  Sparkles,
  Users,
  Laptop,
  Loader2,
  Trash2,
  History,
  Radio,
  Volume2,
  RotateCcw,
  BookOpen,
  Wand2,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'single' | 'dialogue' | 'browser'>('single');

  // Single Speaker Form State
  const [text, setText] = useState<string>(
    'Welcome to AI Text to Speech! Type any sentence or select a voice persona and delivery emotion to synthesize studio-quality speech.'
  );
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
  const [selectedStyleId, setSelectedStyleId] = useState<string>('natural');
  const [stylePromptPrefix, setStylePromptPrefix] = useState<string>('');
  const [customStylePrompt, setCustomStylePrompt] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Audio History Feed
  const [audioHistory, setAudioHistory] = useState<AudioItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tts_audio_history');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  // Save history to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tts_audio_history', JSON.stringify(audioHistory));
    }
  }, [audioHistory]);

  const handleSelectStyle = (styleId: string, promptPrefix: string) => {
    setSelectedStyleId(styleId);
    setStylePromptPrefix(promptPrefix);
  };

  const handleSelectPreset = (preset: PresetScript) => {
    setText(preset.text);
    setSelectedVoice(preset.voice);
    setCustomStylePrompt(preset.style);
    setActiveTab('single');
  };

  const handleGenerateSingle = async () => {
    setErrorMessage(null);

    if (!text || text.trim().length === 0) {
      setErrorMessage('Please type or paste text to convert to speech.');
      return;
    }

    setIsLoading(true);

    try {
      const finalStyle = customStylePrompt.trim() || stylePromptPrefix;

      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          voice: selectedVoice,
          style: finalStyle,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to synthesize speech.');
      }

      const newItem: AudioItem = {
        id: Date.now().toString(),
        text: text.trim(),
        voice: selectedVoice,
        style: finalStyle || 'Natural',
        audioUrl: data.audioUrl,
        durationSec: data.durationSec,
        createdAt: Date.now(),
        mode: 'gemini-single',
      };

      setAudioHistory((prev) => [newItem, ...prev]);
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while generating speech.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAudioGenerated = (newItem: AudioItem) => {
    setAudioHistory((prev) => [newItem, ...prev]);
  };

  const deleteHistoryItem = (id: string) => {
    setAudioHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear your speech history?')) {
      setAudioHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* Top Banner & Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Text to Speech Generator
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  AI Neural Studio
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Synthesize lifelike speech with natural emotion, prebuilt personas & dual-voice podcast modes
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
            <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span>Gemini 3.1 Flash Speech Engine</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('single')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'single'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              AI Voice Studio
            </button>

            <button
              onClick={() => setActiveTab('dialogue')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'dialogue'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-500" />
              Multi-Speaker Dialogue
            </button>

            <button
              onClick={() => setActiveTab('browser')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'browser'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Laptop className="w-4 h-4 text-amber-500" />
              Browser Local Engine
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            {audioHistory.length} Saved Audio Snippets
          </div>
        </div>

        {/* Preset Sample Library Banner */}
        {activeTab === 'single' && (
          <PresetLibrary onSelectPreset={handleSelectPreset} />
        )}

        {/* Tab 1: Single Speaker AI Voice Studio */}
        {activeTab === 'single' && (
          <div className="space-y-6">
            {/* Main Input Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
              {/* Text Input Header */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-indigo-600" />
                  Text Script
                </label>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>{text.length} / 2000 characters</span>
                  {text && (
                    <button
                      onClick={() => setText('')}
                      className="text-slate-400 hover:text-slate-600 underline text-xs"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Text Area */}
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 2000))}
                rows={4}
                placeholder="Enter text here to synthesize speech..."
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y leading-relaxed font-normal"
              />

              {/* Voice Persona Selector */}
              <VoiceSelector
                selectedVoice={selectedVoice}
                onSelectVoice={setSelectedVoice}
              />

              {/* Delivery Tone & Emotion Selector */}
              <StyleSelector
                selectedStyleId={selectedStyleId}
                customStylePrompt={customStylePrompt}
                onSelectStyle={handleSelectStyle}
                onCustomStyleChange={setCustomStylePrompt}
              />

              {/* Error Message Display */}
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Generate Speech Action */}
              <button
                onClick={handleGenerateSingle}
                disabled={isLoading}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-sm shadow-indigo-200 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Synthesizing Speech with AI Neural Voice...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Audio
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Multi-Speaker Dialogue Studio */}
        {activeTab === 'dialogue' && (
          <MultiSpeakerStudio onAudioGenerated={handleAudioGenerated} />
        )}

        {/* Tab 3: Browser Speech Studio */}
        {activeTab === 'browser' && (
          <BrowserSpeechStudio text={text} onTextChange={setText} />
        )}

        {/* Generated Audio History Feed */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              Speech Audio Feed & Clips
            </h3>
            {audioHistory.length > 0 && (
              <button
                onClick={clearAllHistory}
                className="text-xs text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear History
              </button>
            )}
          </div>

          {audioHistory.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 space-y-2">
              <Volume2 className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">No Audio Clips Generated Yet</p>
              <p className="text-[11px] text-slate-400">
                Type text above and click "Generate Audio" to create studio speech clips.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {audioHistory.map((item) => (
                <div key={item.id} className="relative group">
                  <AudioPlayer item={item} />
                  <button
                    onClick={() => deleteHistoryItem(item.id)}
                    className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    title="Remove clip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

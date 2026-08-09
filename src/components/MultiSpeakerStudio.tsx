import React, { useState } from 'react';
import { DialogueLine, VoiceName, AudioItem } from '../types';
import { AI_VOICES } from '../data/constants';
import { Users, Plus, Trash2, Play, Sparkles, Loader2, ArrowRightLeft } from 'lucide-react';

interface MultiSpeakerStudioProps {
  onAudioGenerated: (item: AudioItem) => void;
}

export const MultiSpeakerStudio: React.FC<MultiSpeakerStudioProps> = ({
  onAudioGenerated,
}) => {
  const [speaker1Name, setSpeaker1Name] = useState('Joe');
  const [speaker1Voice, setSpeaker1Voice] = useState<VoiceName>('Kore');

  const [speaker2Name, setSpeaker2Name] = useState('Jane');
  const [speaker2Voice, setSpeaker2Voice] = useState<VoiceName>('Puck');

  const [dialogue, setDialogue] = useState<DialogueLine[]>([
    {
      id: '1',
      speaker: 'Joe',
      text: "How's the new audio project coming along today?",
    },
    {
      id: '2',
      speaker: 'Jane',
      text: "It's working fantastic! The voice clarity and expression are unreal.",
    },
    {
      id: '3',
      speaker: 'Joe',
      text: 'That is fantastic news. Let us generate the full dialogue episode!',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const addLine = (speaker: string) => {
    setDialogue((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        speaker,
        text: '',
      },
    ]);
  };

  const updateLineText = (id: string, text: string) => {
    setDialogue((prev) =>
      prev.map((line) => (line.id === id ? { ...line, text } : line))
    );
  };

  const removeLine = (id: string) => {
    if (dialogue.length <= 1) return;
    setDialogue((prev) => prev.filter((line) => line.id !== id));
  };

  const handleGenerateMultiSpeaker = async () => {
    setErrorMessage(null);

    // Validate dialogue lines
    const validLines = dialogue.filter((line) => line.text.trim().length > 0);
    if (validLines.length === 0) {
      setErrorMessage('Please enter at least one dialogue line with text.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/tts/multi-speaker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dialogue: validLines,
          speakers: [
            { name: speaker1Name, voiceName: speaker1Voice },
            { name: speaker2Name, voiceName: speaker2Voice },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate multi-speaker audio.');
      }

      const scriptSummary = validLines
        .map((l) => `${l.speaker}: ${l.text}`)
        .join(' | ');

      const newItem: AudioItem = {
        id: Date.now().toString(),
        text: scriptSummary,
        voice: `${speaker1Name} (${speaker1Voice}) & ${speaker2Name} (${speaker2Voice})`,
        style: 'Multi-Speaker Dialogue',
        audioUrl: data.audioUrl,
        durationSec: data.durationSec,
        createdAt: Date.now(),
        mode: 'gemini-dialogue',
      };

      onAudioGenerated(newItem);
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during multi-speaker generation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Multi-Speaker Podcast & Dialogue Studio
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Synthesize natural multi-person conversation scripts using two distinct AI voices.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
          Dual Voice Engine
        </span>
      </div>

      {/* Speaker Configuration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Speaker 1 */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
              Speaker 1
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Speaker Name</label>
            <input
              type="text"
              value={speaker1Name}
              onChange={(e) => setSpeaker1Name(e.target.value)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Voice Persona</label>
            <select
              value={speaker1Voice}
              onChange={(e) => setSpeaker1Voice(e.target.value as VoiceName)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-medium"
            >
              {AI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.tone})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Speaker 2 */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Speaker 2
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Speaker Name</label>
            <input
              type="text"
              value={speaker2Name}
              onChange={(e) => setSpeaker2Name(e.target.value)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Voice Persona</label>
            <select
              value={speaker2Voice}
              onChange={(e) => setSpeaker2Voice(e.target.value as VoiceName)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-medium"
            >
              {AI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.tone})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Dialogue Lines Builder */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Script Dialogue Sequence
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => addLine(speaker1Name)}
              className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add {speaker1Name} Line
            </button>
            <button
              onClick={() => addLine(speaker2Name)}
              className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add {speaker2Name} Line
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {dialogue.map((line) => {
            const isSpeaker1 = line.speaker === speaker1Name;
            return (
              <div
                key={line.id}
                className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              >
                <select
                  value={line.speaker}
                  onChange={(e) => {
                    const newSpeaker = e.target.value;
                    setDialogue((prev) =>
                      prev.map((l) => (l.id === line.id ? { ...l, speaker: newSpeaker } : l))
                    );
                  }}
                  className={`shrink-0 text-xs font-bold rounded-lg px-2.5 py-1.5 border ${
                    isSpeaker1
                      ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}
                >
                  <option value={speaker1Name}>{speaker1Name}</option>
                  <option value={speaker2Name}>{speaker2Name}</option>
                </select>

                <input
                  type="text"
                  value={line.text}
                  onChange={(e) => updateLineText(line.id, e.target.value)}
                  placeholder={`Type dialogue line for ${line.speaker}...`}
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                <button
                  onClick={() => removeLine(line.id)}
                  disabled={dialogue.length <= 1}
                  className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {errorMessage}
        </div>
      )}

      {/* Generate Action */}
      <button
        onClick={handleGenerateMultiSpeaker}
        disabled={isLoading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Synthesizing Multi-Speaker Conversation...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate Dual-Voice Audio Track
          </>
        )}
      </button>
    </div>
  );
};

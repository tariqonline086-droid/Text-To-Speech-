export type VoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface VoiceOption {
  id: VoiceName;
  name: string;
  gender: 'female' | 'male' | 'neutral';
  tone: string;
  description: string;
  recommendedFor: string;
  badge: string;
}

export interface EmotionStyle {
  id: string;
  label: string;
  promptPrefix: string;
  description: string;
  category: 'emotional' | 'professional' | 'narrative' | 'creative';
}

export interface PresetScript {
  id: string;
  title: string;
  category: string;
  text: string;
  voice: VoiceName;
  style: string;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  text: string;
}

export interface DialogueSpeakerConfig {
  name: string;
  voiceName: VoiceName;
  color: string;
}

export interface AudioItem {
  id: string;
  text: string;
  voice: string;
  style?: string;
  audioUrl: string;
  durationSec: number;
  createdAt: number;
  mode: 'gemini-single' | 'gemini-dialogue' | 'browser-speech';
  speakerDetails?: string;
}

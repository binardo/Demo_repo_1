export interface Persona {
  id: string;
  name: string;
  profile: string;
  color: string;
}

export interface Message {
  id: string;
  speakerType: 'persona' | 'user';
  personaId: string | null;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export type AppMode = 'setup' | 'conversation';

export interface AppState {
  mode: AppMode;
  personas: Persona[];
  prompt: string;
  messages: Message[];
  remainingPersonaTurns: number;
  isGenerating: boolean;
  currentStreamingMessageId: string | null;
}

export interface PresetPersona {
  name: string;
  profile: string;
}

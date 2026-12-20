/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback } from 'react';
import {
  getAvailableSystemVoices,
  getMathSpeechPreferences,
  isWebSpeechSupported,
  MathSpeechPreferences,
  normalizeMathToSpeechSync,
  pickSystemVoice,
  playMathSpeech,
  saveMathSpeechPreferences,
  stopAllMathSpeech,
  updateMathSpeechPreferences,
  useMathSpeechPlayer,
  VoiceChoice,
} from '../services/mathSpeechService';

export type VoiceGenderPreference = 'auto' | 'female' | 'male';

export interface VoicePreferences {
  gender: VoiceGenderPreference;
}

export function getVoicePreferences(): VoicePreferences {
  const prefs = getMathSpeechPreferences();
  return {
    gender: prefs.voice === 'system' ? 'auto' : prefs.voice,
  };
}

export function saveVoicePreferences(prefs: VoicePreferences): void {
  const current = getMathSpeechPreferences();
  const next: MathSpeechPreferences = {
    voice: (prefs.gender === 'auto' ? 'system' : prefs.gender) as VoiceChoice,
    speed: current.speed,
  };
  saveMathSpeechPreferences(next);
  updateMathSpeechPreferences(next);
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  return getAvailableSystemVoices();
}

export function pickPreferredVoice(prefs: VoicePreferences): SpeechSynthesisVoice | null {
  return pickSystemVoice(prefs.gender === 'auto' ? 'system' : prefs.gender);
}

export function mathToSpeechText(rawText: string): string {
  return normalizeMathToSpeechSync(rawText);
}

export function isSpeechSupported(): boolean {
  return isWebSpeechSupported();
}

export function stopSpeech(): void {
  stopAllMathSpeech();
}

export function speakText(
  rawText: string,
  callbacks?: {
    clipId?: string;
    onEnd?: () => void;
    onError?: () => void;
    rate?: number;
    pitch?: number;
    prefs?: VoicePreferences;
  }
): boolean {
  const current = getMathSpeechPreferences();
  const voice: VoiceChoice = callbacks?.prefs
    ? callbacks.prefs.gender === 'auto'
      ? 'system'
      : callbacks.prefs.gender
    : current.voice;

  void playMathSpeech(callbacks?.clipId ?? `direct-${Date.now()}`, rawText, {
    onEnd: callbacks?.onEnd,
    onError: callbacks?.onError,
    prefsOverride: { voice, speed: current.speed },
  });
  return true;
}

export function useSpeechNarration(resetKey?: string) {
  const player = useMathSpeechPlayer(resetKey);

  const toggleSpeech = useCallback(
    (clipId: string, rawText: string) => {
      if (player.activeClipId === clipId) {
        player.stop();
        return;
      }
      void player.play(clipId, rawText);
    },
    [player]
  );

  const stopActiveSpeech = useCallback(() => {
    player.stop();
  }, [player]);

  return {
    activeClipId: player.activeClipId,
    isSupported: player.isSupported,
    toggleSpeech,
    stopActiveSpeech,
  };
}

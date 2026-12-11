import "server-only";

const API = "https://api.elevenlabs.io/v1";

// Voz por defecto: una voz predefinida de ElevenLabs. Se puede cambiar con ELEVENLABS_VOICE_ID.
export const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
export const TTS_MODEL = "eleven_flash_v2_5";
export const STT_MODEL = "scribe_v1";
export const MAX_TTS_CHARS = 600;
export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

export function vozDisponible() {
  return !!process.env.ELEVENLABS_API_KEY;
}

export function elevenHeaders() {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("Falta ELEVENLABS_API_KEY");
  return { "xi-api-key": key };
}

export function ttsUrl() {
  const voice = process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  return `${API}/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`;
}

export const sttUrl = `${API}/speech-to-text`;

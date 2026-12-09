// Humörskalan som används i hela appen (1 = tungt, 5 = toppen).
export const MOODS = [
  { value: 1, emoji: '😞', label: 'Tungt', color: '#8E7CC3' },
  { value: 2, emoji: '😕', label: 'Sådär', color: '#A39BD6' },
  { value: 3, emoji: '😐', label: 'Okej', color: '#B8C4D6' },
  { value: 4, emoji: '🙂', label: 'Bra', color: '#7CC7A4' },
  { value: 5, emoji: '😄', label: 'Toppen', color: '#3FB37F' },
] as const;

export const moodFor = (value: number | null | undefined) =>
  value == null ? undefined : MOODS.find((m) => m.value === Math.round(value));

// Känslor att välja mellan (sparas som nyckeln, t.ex. "happy").
export const EMOTIONS = [
  { key: 'happy', label: 'Glad', emoji: '😊' },
  { key: 'sad', label: 'Ledsen', emoji: '😢' },
  { key: 'angry', label: 'Arg', emoji: '😠' },
  { key: 'calm', label: 'Lugn', emoji: '😌' },
] as const;

export type EmotionKey = (typeof EMOTIONS)[number]['key'];

export const emotionFor = (key: string | null | undefined) => EMOTIONS.find((e) => e.key === key);

export const MOOD_TAGS = ['Sömn', 'Stress', 'Jobb/skola', 'Relationer', 'Familj', 'Träning', 'Ensamhet', 'Hälsa'];

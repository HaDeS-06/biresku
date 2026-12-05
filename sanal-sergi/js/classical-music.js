/**
 * Biresku Sanal Sergi — Telifsiz Klasik Müzik Çalar (Public Domain / Web Audio API)
 * Beethoven, Bach, Erik Satie ve Debussy bestelerini piyano ve yaylı (keman/çello)
 * tınılarıyla gerçek zamanlı salon reverb'ü eşliğinde çalar.
 */

const NOTE_FREQ = {
  C2: 65.41, Cs2: 69.30, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
};

export const CLASSICAL_TRACKS = [
  {
    id: 'beethoven-moonlight',
    title: 'Beethoven — Ay Işığı Sonatı (1. Böl.)',
    instrument: 'Piyano',
    stepSec: 0.42,
    events: [
      // Bar 1: C#m
      { t: 0, n: 'Cs2', d: 12, v: 0.45, inst: 'piano' }, { t: 0, n: 'Cs3', d: 12, v: 0.4, inst: 'piano' },
      { t: 0, n: 'Gs3', d: 2.2, v: 0.35, inst: 'piano' }, { t: 1, n: 'Cs4', d: 2.2, v: 0.38, inst: 'piano' }, { t: 2, n: 'E4', d: 2.2, v: 0.4, inst: 'piano' },
      { t: 3, n: 'Gs3', d: 2.2, v: 0.33, inst: 'piano' }, { t: 4, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 5, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 6, n: 'Gs3', d: 2.2, v: 0.33, inst: 'piano' }, { t: 7, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 8, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 9, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 10, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 11, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      // Bar 2: B bass
      { t: 12, n: 'B2', d: 12, v: 0.44, inst: 'piano' },
      { t: 12, n: 'Gs3', d: 2.2, v: 0.34, inst: 'piano' }, { t: 13, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 14, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 15, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 16, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 17, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      { t: 18, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 19, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 20, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      { t: 21, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 22, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 23, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      // Bar 3: A major -> F#m7
      { t: 24, n: 'A2', d: 6, v: 0.45, inst: 'piano' },
      { t: 24, n: 'A3', d: 2.2, v: 0.35, inst: 'piano' }, { t: 25, n: 'Cs4', d: 2.2, v: 0.37, inst: 'piano' }, { t: 26, n: 'E4', d: 2.2, v: 0.39, inst: 'piano' },
      { t: 27, n: 'A3', d: 2.2, v: 0.33, inst: 'piano' }, { t: 28, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 29, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 30, n: 'Fs2', d: 6, v: 0.45, inst: 'piano' },
      { t: 30, n: 'A3', d: 2.2, v: 0.34, inst: 'piano' }, { t: 31, n: 'D4', d: 2.2, v: 0.37, inst: 'piano' }, { t: 32, n: 'Fs4', d: 2.2, v: 0.4, inst: 'piano' },
      { t: 33, n: 'A3', d: 2.2, v: 0.33, inst: 'piano' }, { t: 34, n: 'D4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 35, n: 'Fs4', d: 2.2, v: 0.38, inst: 'piano' },
      // Bar 4: G#7 -> C#m with melody G#4
      { t: 36, n: 'Gs2', d: 12, v: 0.46, inst: 'piano' },
      { t: 36, n: 'Gs3', d: 2.2, v: 0.34, inst: 'piano' }, { t: 37, n: 'C4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 38, n: 'Fs4', d: 2.2, v: 0.39, inst: 'piano' },
      { t: 39, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 40, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 41, n: 'E4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 42, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 43, n: 'Cs4', d: 2.2, v: 0.36, inst: 'piano' }, { t: 44, n: 'Ds4', d: 2.2, v: 0.38, inst: 'piano' },
      { t: 45, n: 'Gs4', d: 3.0, v: 0.56, inst: 'piano' },
      { t: 45, n: 'Gs3', d: 2.2, v: 0.3, inst: 'piano' }, { t: 46, n: 'C4', d: 2.2, v: 0.34, inst: 'piano' }, { t: 47, n: 'Gs4', d: 1.5, v: 0.52, inst: 'piano' },
      // Bar 5: C#m melody G#4 -> A4
      { t: 48, n: 'Cs3', d: 12, v: 0.44, inst: 'piano' }, { t: 48, n: 'Gs4', d: 8.5, v: 0.62, inst: 'piano' },
      { t: 48, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 49, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 50, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      { t: 51, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 52, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 53, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      { t: 54, n: 'Gs3', d: 2.2, v: 0.32, inst: 'piano' }, { t: 55, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 56, n: 'E4', d: 2.2, v: 0.37, inst: 'piano' },
      { t: 57, n: 'Gs4', d: 2.5, v: 0.56, inst: 'piano' }, { t: 58, n: 'Cs4', d: 2.2, v: 0.35, inst: 'piano' }, { t: 59, n: 'Gs4', d: 1.5, v: 0.52, inst: 'piano' },
    ],
    totalSteps: 60,
  },
  {
    id: 'bach-air',
    title: 'J. S. Bach — Air on the G String (BWV 1068)',
    instrument: 'Keman & Çello',
    stepSec: 0.52,
    events: [
      // Strings: Cello bass + Violin melody
      { t: 0, n: 'C3', d: 8, v: 0.42, inst: 'strings' }, { t: 0, n: 'E4', d: 2.2, v: 0.32, inst: 'strings' }, { t: 0, n: 'G4', d: 2.2, v: 0.32, inst: 'strings' },
      { t: 0, n: 'E5', d: 7.5, v: 0.58, inst: 'strings' },
      { t: 8, n: 'B2', d: 8, v: 0.4, inst: 'strings' }, { t: 8, n: 'D5', d: 4.0, v: 0.54, inst: 'strings' },
      { t: 12, n: 'C5', d: 2.0, v: 0.5, inst: 'strings' }, { t: 14, n: 'B4', d: 2.0, v: 0.48, inst: 'strings' },
      { t: 16, n: 'A2', d: 8, v: 0.42, inst: 'strings' }, { t: 16, n: 'A4', d: 5.5, v: 0.56, inst: 'strings' },
      { t: 22, n: 'B4', d: 2.0, v: 0.5, inst: 'strings' },
      { t: 24, n: 'G2', d: 8, v: 0.42, inst: 'strings' }, { t: 24, n: 'C5', d: 3.5, v: 0.55, inst: 'strings' },
      { t: 28, n: 'B4', d: 2.0, v: 0.5, inst: 'strings' }, { t: 30, n: 'A4', d: 2.0, v: 0.48, inst: 'strings' },
      { t: 32, n: 'F2', d: 8, v: 0.42, inst: 'strings' }, { t: 32, n: 'D5', d: 6.0, v: 0.58, inst: 'strings' },
      { t: 38, n: 'C5', d: 2.0, v: 0.52, inst: 'strings' },
      { t: 40, n: 'G2', d: 8, v: 0.44, inst: 'strings' }, { t: 40, n: 'B4', d: 4.0, v: 0.54, inst: 'strings' },
      { t: 44, n: 'G4', d: 4.0, v: 0.5, inst: 'strings' },
      { t: 48, n: 'C3', d: 8, v: 0.42, inst: 'strings' }, { t: 48, n: 'E4', d: 3.5, v: 0.34, inst: 'strings' }, { t: 48, n: 'C5', d: 7.5, v: 0.56, inst: 'strings' },
    ],
    totalSteps: 56,
  },
  {
    id: 'satie-gymnopedie',
    title: 'Erik Satie — Gymnopédie No. 1',
    instrument: 'Piyano',
    stepSec: 0.58,
    events: [
      // Bar 1: Gmaj7
      { t: 0, n: 'G2', d: 5.5, v: 0.44, inst: 'piano' },
      { t: 2, n: 'B3', d: 3.5, v: 0.34, inst: 'piano' }, { t: 2, n: 'D4', d: 3.5, v: 0.34, inst: 'piano' }, { t: 2, n: 'Fs4', d: 3.5, v: 0.36, inst: 'piano' },
      // Bar 2: Dmaj7
      { t: 6, n: 'D2', d: 5.5, v: 0.44, inst: 'piano' },
      { t: 8, n: 'A3', d: 3.5, v: 0.34, inst: 'piano' }, { t: 8, n: 'Cs4', d: 3.5, v: 0.34, inst: 'piano' }, { t: 8, n: 'Fs4', d: 3.5, v: 0.36, inst: 'piano' },
      // Bar 3: Gmaj7 + melody
      { t: 12, n: 'G2', d: 5.5, v: 0.44, inst: 'piano' },
      { t: 14, n: 'B3', d: 3.5, v: 0.32, inst: 'piano' }, { t: 14, n: 'D4', d: 3.5, v: 0.32, inst: 'piano' }, { t: 14, n: 'Fs5', d: 2.0, v: 0.56, inst: 'piano' },
      { t: 16, n: 'A5', d: 2.0, v: 0.58, inst: 'piano' },
      // Bar 4: Dmaj7 + melody
      { t: 18, n: 'D2', d: 5.5, v: 0.44, inst: 'piano' }, { t: 18, n: 'G5', d: 2.0, v: 0.56, inst: 'piano' },
      { t: 20, n: 'A3', d: 3.5, v: 0.32, inst: 'piano' }, { t: 20, n: 'Fs5', d: 2.0, v: 0.55, inst: 'piano' },
      { t: 22, n: 'Cs5', d: 2.0, v: 0.54, inst: 'piano' },
      // Bar 5: Gmaj7 + melody
      { t: 24, n: 'G2', d: 5.5, v: 0.44, inst: 'piano' }, { t: 24, n: 'B4', d: 2.0, v: 0.54, inst: 'piano' },
      { t: 26, n: 'B3', d: 3.5, v: 0.32, inst: 'piano' }, { t: 26, n: 'Cs5', d: 2.0, v: 0.54, inst: 'piano' },
      { t: 28, n: 'D5', d: 2.0, v: 0.56, inst: 'piano' },
      // Bar 6: Dmaj7 + melody
      { t: 30, n: 'D2', d: 5.5, v: 0.44, inst: 'piano' }, { t: 30, n: 'A4', d: 5.5, v: 0.56, inst: 'piano' },
      { t: 32, n: 'A3', d: 3.5, v: 0.32, inst: 'piano' }, { t: 32, n: 'Cs4', d: 3.5, v: 0.32, inst: 'piano' }, { t: 32, n: 'Fs4', d: 3.5, v: 0.34, inst: 'piano' },
    ],
    totalSteps: 36,
  },
  {
    id: 'debussy-clair',
    title: 'C. Debussy — Clair de Lune (Bölüm)',
    instrument: 'Piyano & Yaylı',
    stepSec: 0.46,
    events: [
      { t: 0, n: 'F4', d: 6, v: 0.42, inst: 'strings' }, { t: 0, n: 'A4', d: 6, v: 0.42, inst: 'strings' },
      { t: 2, n: 'F5', d: 4.5, v: 0.55, inst: 'piano' }, { t: 4, n: 'D5', d: 4.5, v: 0.52, inst: 'piano' },
      { t: 8, n: 'Eb4', d: 6, v: 0.38, inst: 'strings' }, { t: 8, n: 'G4', d: 6, v: 0.38, inst: 'strings' },
      { t: 8, n: 'C5', d: 3.0, v: 0.52, inst: 'piano' }, { t: 10, n: 'D5', d: 2.0, v: 0.5, inst: 'piano' }, { t: 12, n: 'C5', d: 4.0, v: 0.52, inst: 'piano' },
      { t: 16, n: 'D4', d: 6, v: 0.38, inst: 'strings' }, { t: 16, n: 'F4', d: 6, v: 0.38, inst: 'strings' },
      { t: 16, n: 'Bb4', d: 3.0, v: 0.52, inst: 'piano' }, { t: 18, n: 'C5', d: 2.0, v: 0.5, inst: 'piano' }, { t: 20, n: 'Bb4', d: 4.0, v: 0.5, inst: 'piano' },
      { t: 24, n: 'C4', d: 8, v: 0.4, inst: 'strings' }, { t: 24, n: 'E4', d: 8, v: 0.4, inst: 'strings' },
      { t: 24, n: 'A4', d: 7.5, v: 0.54, inst: 'piano' },
    ],
    totalSteps: 32,
  },
  {
    id: 'chopin-nocturne',
    title: 'F. Chopin — Nocturne Op. 9 No. 2',
    instrument: 'Piyano',
    stepSec: 0.44,
    events: [
      { t: 0, n: 'Eb2', d: 6, v: 0.44, inst: 'piano' }, { t: 1, n: 'G3', d: 2, v: 0.32, inst: 'piano' }, { t: 2, n: 'Bb3', d: 2, v: 0.34, inst: 'piano' },
      { t: 0, n: 'Bb4', d: 1.8, v: 0.52, inst: 'piano' }, { t: 2, n: 'G5', d: 5.5, v: 0.62, inst: 'piano' },
      { t: 6, n: 'Eb3', d: 4, v: 0.38, inst: 'piano' }, { t: 7, n: 'F5', d: 1.5, v: 0.54, inst: 'piano' }, { t: 8, n: 'G5', d: 1.5, v: 0.56, inst: 'piano' },
      { t: 9, n: 'F5', d: 2.5, v: 0.54, inst: 'piano' }, { t: 11, n: 'Eb5', d: 2.5, v: 0.52, inst: 'piano' },
      { t: 12, n: 'G2', d: 6, v: 0.44, inst: 'piano' }, { t: 13, n: 'Bb3', d: 2, v: 0.34, inst: 'piano' }, { t: 14, n: 'Eb4', d: 2, v: 0.36, inst: 'piano' },
      { t: 14, n: 'D5', d: 4.0, v: 0.58, inst: 'piano' }, { t: 18, n: 'C5', d: 4.5, v: 0.54, inst: 'piano' },
      { t: 24, n: 'Ab2', d: 6, v: 0.44, inst: 'piano' }, { t: 25, n: 'C4', d: 2, v: 0.34, inst: 'piano' }, { t: 26, n: 'Eb4', d: 2, v: 0.36, inst: 'piano' },
      { t: 24, n: 'C5', d: 2.5, v: 0.56, inst: 'piano' }, { t: 27, n: 'Bb4', d: 2.5, v: 0.54, inst: 'piano' }, { t: 30, n: 'G4', d: 5.5, v: 0.56, inst: 'piano' },
    ],
    totalSteps: 36,
  },
  {
    id: 'vivaldi-winter',
    title: 'A. Vivaldi — Dört Mevsim: Kış (Largo)',
    instrument: 'Keman & Yaylılar',
    stepSec: 0.48,
    events: [
      { t: 0, n: 'Eb3', d: 4, v: 0.36, inst: 'strings' }, { t: 0, n: 'G4', d: 3.5, v: 0.54, inst: 'strings' },
      { t: 4, n: 'Bb3', d: 4, v: 0.34, inst: 'strings' }, { t: 4, n: 'Eb5', d: 3.5, v: 0.58, inst: 'strings' },
      { t: 8, n: 'Eb3', d: 4, v: 0.36, inst: 'strings' }, { t: 8, n: 'D5', d: 2.0, v: 0.56, inst: 'strings' }, { t: 10, n: 'C5', d: 2.0, v: 0.54, inst: 'strings' },
      { t: 12, n: 'Bb2', d: 4, v: 0.38, inst: 'strings' }, { t: 12, n: 'Bb4', d: 4.0, v: 0.55, inst: 'strings' },
      { t: 16, n: 'Ab2', d: 4, v: 0.38, inst: 'strings' }, { t: 16, n: 'C5', d: 2.0, v: 0.56, inst: 'strings' }, { t: 18, n: 'Bb4', d: 2.0, v: 0.54, inst: 'strings' },
      { t: 20, n: 'G2', d: 4, v: 0.38, inst: 'strings' }, { t: 20, n: 'Ab4', d: 2.0, v: 0.52, inst: 'strings' }, { t: 22, n: 'G4', d: 2.0, v: 0.5, inst: 'strings' },
      { t: 24, n: 'Bb2', d: 8, v: 0.4, inst: 'strings' }, { t: 24, n: 'F4', d: 7.5, v: 0.54, inst: 'strings' },
    ],
    totalSteps: 32,
  },
  {
    id: 'mozart-nachtmusik',
    title: 'W. A. Mozart — Küçük Bir Gece Müziği (Romanze)',
    instrument: 'Keman & Çello',
    stepSec: 0.46,
    events: [
      { t: 0, n: 'C3', d: 4, v: 0.38, inst: 'strings' }, { t: 0, n: 'E4', d: 2.0, v: 0.54, inst: 'strings' }, { t: 2, n: 'C4', d: 2.0, v: 0.5, inst: 'strings' },
      { t: 4, n: 'G2', d: 4, v: 0.38, inst: 'strings' }, { t: 4, n: 'D4', d: 2.0, v: 0.52, inst: 'strings' }, { t: 6, n: 'B3', d: 2.0, v: 0.48, inst: 'strings' },
      { t: 8, n: 'C3', d: 4, v: 0.38, inst: 'strings' }, { t: 8, n: 'C4', d: 1.5, v: 0.52, inst: 'strings' }, { t: 10, n: 'E4', d: 1.5, v: 0.54, inst: 'strings' },
      { t: 12, n: 'G3', d: 4, v: 0.38, inst: 'strings' }, { t: 12, n: 'G4', d: 3.5, v: 0.58, inst: 'strings' },
      { t: 16, n: 'F3', d: 4, v: 0.38, inst: 'strings' }, { t: 16, n: 'A4', d: 2.0, v: 0.56, inst: 'strings' }, { t: 18, n: 'F4', d: 2.0, v: 0.52, inst: 'strings' },
      { t: 20, n: 'C3', d: 4, v: 0.38, inst: 'strings' }, { t: 20, n: 'E4', d: 2.0, v: 0.54, inst: 'strings' }, { t: 22, n: 'C4', d: 2.0, v: 0.5, inst: 'strings' },
      { t: 24, n: 'G2', d: 8, v: 0.4, inst: 'strings' }, { t: 24, n: 'D4', d: 7.0, v: 0.52, inst: 'strings' },
    ],
    totalSteps: 32,
  },
  {
    id: 'pachelbel-canon',
    title: 'J. Pachelbel — Canon in D',
    instrument: 'Piyano & Keman',
    stepSec: 0.45,
    events: [
      { t: 0, n: 'D3', d: 4, v: 0.42, inst: 'piano' }, { t: 0, n: 'Fs5', d: 4, v: 0.55, inst: 'strings' },
      { t: 4, n: 'A2', d: 4, v: 0.42, inst: 'piano' }, { t: 4, n: 'E5', d: 4, v: 0.54, inst: 'strings' },
      { t: 8, n: 'B2', d: 4, v: 0.42, inst: 'piano' }, { t: 8, n: 'D5', d: 4, v: 0.54, inst: 'strings' },
      { t: 12, n: 'Fs2', d: 4, v: 0.42, inst: 'piano' }, { t: 12, n: 'Cs5', d: 4, v: 0.52, inst: 'strings' },
      { t: 16, n: 'G2', d: 4, v: 0.42, inst: 'piano' }, { t: 16, n: 'B4', d: 4, v: 0.52, inst: 'strings' },
      { t: 20, n: 'D2', d: 4, v: 0.42, inst: 'piano' }, { t: 20, n: 'A4', d: 4, v: 0.52, inst: 'strings' },
      { t: 24, n: 'G2', d: 4, v: 0.42, inst: 'piano' }, { t: 24, n: 'B4', d: 4, v: 0.54, inst: 'strings' },
      { t: 28, n: 'A2', d: 4, v: 0.42, inst: 'piano' }, { t: 28, n: 'Cs5', d: 4, v: 0.54, inst: 'strings' },
    ],
    totalSteps: 32,
  },
];

export class ClassicalMusicPlayer {
  constructor(options = {}) {
    this.tracks = CLASSICAL_TRACKS;
    this.currentTrackIndex = 0;
    this.isPlaying = false;
    this.volume = typeof options.initialVolume === 'number' ? options.initialVolume : 0.42;
    this.onStateChange = options.onStateChange || (() => {});

    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this._timerId = null;
    this._currentStep = 0;
    this._nextStepTime = 0;
  }

  _ensureAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx({ latencyHint: 'playback' });

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    // Ultra-lightweight dual-tap delay reverb (zero convolution CPU overhead on mobile)
    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.82;

    const delayA = this.ctx.createDelay(0.5);
    delayA.delayTime.value = 0.11;
    const delayB = this.ctx.createDelay(0.5);
    delayB.delayTime.value = 0.21;

    const dampFilter = this.ctx.createBiquadFilter();
    dampFilter.type = 'lowpass';
    dampFilter.frequency.value = 1800;

    const fbGain = this.ctx.createGain();
    fbGain.gain.value = 0.24;

    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.28;

    this.dryBus = dryGain;
    this.wetBus = delayA;

    dryGain.connect(this.masterGain);
    delayA.connect(dampFilter);
    dampFilter.connect(delayB);
    delayB.connect(fbGain);
    fbGain.connect(delayA);
    dampFilter.connect(wetGain);
    wetGain.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
  }

  _createHallImpulse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return impulse;
  }

  _playPianoNote(freq, startTime, durSec, velocity) {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), startTime + durSec);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    const peak = 0.22 * velocity;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.016);
    gain.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + Math.min(0.35, durSec * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec + 0.35);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durSec + 0.4);
    osc2.stop(startTime + durSec + 0.4);
  }

  _playStringsNote(freq, startTime, durSec, velocity) {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, startTime);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.detune.value = -5;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, startTime);
    osc2.detune.value = 5;

    // Gentle string vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.1;
    lfoGain.gain.value = 3.2;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.detune);
    lfoGain.connect(osc2.detune);

    const peak = 0.11 * velocity;
    const attack = Math.min(0.28, durSec * 0.35);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + attack);
    gain.gain.setValueAtTime(peak * 0.88, startTime + Math.max(attack, durSec - 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec + 0.45);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);

    lfo.start(startTime);
    osc1.start(startTime);
    osc2.start(startTime);
    lfo.stop(startTime + durSec + 0.5);
    osc1.stop(startTime + durSec + 0.5);
    osc2.stop(startTime + durSec + 0.5);
  }

  _scheduleAhead() {
    if (!this.isPlaying || !this.ctx) return;
    const track = this.tracks[this.currentTrackIndex];
    // Wide 0.9s lookahead prevents audio stutter even if main thread dips on mobile
    const lookahead = 0.9;
    if (this._nextStepTime < this.ctx.currentTime) {
      this._nextStepTime = this.ctx.currentTime + 0.04;
    }

    while (this._nextStepTime < this.ctx.currentTime + lookahead) {
      const step = this._currentStep;
      for (const ev of track.events) {
        if (ev.t === step) {
          const freq = NOTE_FREQ[ev.n];
          if (freq) {
            const durSec = ev.d * track.stepSec;
            if (ev.inst === 'strings') {
              this._playStringsNote(freq, this._nextStepTime, durSec, ev.v);
            } else {
              this._playPianoNote(freq, this._nextStepTime, durSec, ev.v);
            }
          }
        }
      }
      this._nextStepTime += track.stepSec;
      this._currentStep = (this._currentStep + 1) % track.totalSteps;
    }
  }

  async play() {
    this._ensureAudioContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._nextStepTime = this.ctx.currentTime + 0.05;
    this._timerId = window.setInterval(() => this._scheduleAhead(), 160);
    this._emitState();
  }

  pause() {
    this.isPlaying = false;
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    this._emitState();
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  setTrack(index) {
    const next = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentTrackIndex = next;
    this._currentStep = 0;
    if (this.ctx) {
      this._nextStepTime = this.ctx.currentTime + 0.06;
    }
    this._emitState();
  }

  nextTrack() {
    this.setTrack(this.currentTrackIndex + 1);
  }

  prevTrack() {
    this.setTrack(this.currentTrackIndex - 1);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
    this._emitState();
  }

  _emitState() {
    this.onStateChange({
      isPlaying: this.isPlaying,
      trackIndex: this.currentTrackIndex,
      track: this.tracks[this.currentTrackIndex],
      volume: this.volume,
    });
  }
}

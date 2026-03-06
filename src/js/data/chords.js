/**
 * Chord Data Definitions
 * 
 * Comprehensive collection of piano chord types organized by category.
 * Each chord is defined by its interval pattern (semitones from root).
 * 
 * To add new chords: simply add an entry to the appropriate category
 * with { id, name, symbol, intervals, formula }.
 * 
 * To add new categories: add a new object to CHORD_CATEGORIES with
 * { name, color, chords: [...] }.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  // ── Note names ──────────────────────────────────────────────────────
  CA.NOTES_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  CA.NOTES_FLAT  = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

  // Root note display (for the selector buttons)
  CA.ROOT_NOTES = [
    { index: 0,  name: 'C',  display: 'C',     alt: '' },
    { index: 1,  name: 'C♯', display: 'C♯',    alt: 'D♭' },
    { index: 2,  name: 'D',  display: 'D',     alt: '' },
    { index: 3,  name: 'E♭', display: 'E♭',    alt: 'D♯' },
    { index: 4,  name: 'E',  display: 'E',     alt: '' },
    { index: 5,  name: 'F',  display: 'F',     alt: '' },
    { index: 6,  name: 'F♯', display: 'F♯',    alt: 'G♭' },
    { index: 7,  name: 'G',  display: 'G',     alt: '' },
    { index: 8,  name: 'A♭', display: 'A♭',    alt: 'G♯' },
    { index: 9,  name: 'A',  display: 'A',     alt: '' },
    { index: 10, name: 'B♭', display: 'B♭',    alt: 'A♯' },
    { index: 11, name: 'B',  display: 'B',     alt: '' },
  ];

  // Per-note colors for piano markers (vibrant, distinct palette)
  CA.NOTE_COLORS = {
    0:  '#FF6B6B',   // C  - Coral Red
    1:  '#FF8E53',   // C♯ - Orange
    2:  '#FFC93C',   // D  - Gold
    3:  '#95E06C',   // D♯ - Light Green
    4:  '#4ECDC4',   // E  - Teal
    5:  '#45B7D1',   // F  - Sky Blue
    6:  '#5B86E5',   // F♯ - Blue
    7:  '#6C5CE7',   // G  - Indigo
    8:  '#A66DE0',   // G♯ - Purple
    9:  '#E056A0',   // A  - Pink
    10: '#FF6B8A',   // A♯ - Rose
    11: '#FF8A65',   // B  - Peach
  };

  // Whether to prefer flats for a given root note
  CA.USE_FLATS = {
    0: false,   // C  → sharps
    1: false,   // C♯ → sharps
    2: false,   // D  → sharps
    3: true,    // E♭ → flats
    4: false,   // E  → sharps
    5: true,    // F  → flats
    6: false,   // F♯ → sharps
    7: false,   // G  → sharps
    8: true,    // A♭ → flats
    9: false,   // A  → sharps
    10: true,   // B♭ → flats
    11: false,  // B  → sharps
  };

  // Category accent colors (for UI section headers)
  CA.CATEGORY_COLORS = {
    'Triads':            '#58a6ff',
    'Seventh Chords':    '#bc8cff',
    'Sixth Chords':      '#56d364',
    'Ninth Chords':      '#f0883e',
    'Eleventh Chords':   '#39d2c0',
    'Thirteenth Chords': '#f778ba',
    'Altered & Other':   '#ff7b72',
  };

  // ── Chord Definitions ──────────────────────────────────────────────
  // intervals: semitones from root
  // formula:   scale degree representation
  CA.CHORD_CATEGORIES = [
    {
      name: 'Triads',
      chords: [
        { id: 'maj',  name: 'Major',          symbol: '',     intervals: [0, 4, 7],     formula: 'R  3  5' },
        { id: 'min',  name: 'Minor',          symbol: 'm',    intervals: [0, 3, 7],     formula: 'R  ♭3  5' },
        { id: 'dim',  name: 'Diminished',     symbol: 'dim',  intervals: [0, 3, 6],     formula: 'R  ♭3  ♭5' },
        { id: 'aug',  name: 'Augmented',      symbol: 'aug',  intervals: [0, 4, 8],     formula: 'R  3  ♯5' },
        { id: 'sus2', name: 'Suspended 2nd',  symbol: 'sus2', intervals: [0, 2, 7],     formula: 'R  2  5' },
        { id: 'sus4', name: 'Suspended 4th',  symbol: 'sus4', intervals: [0, 5, 7],     formula: 'R  4  5' },
      ]
    },
    {
      name: 'Seventh Chords',
      chords: [
        { id: 'dom7',     name: 'Dominant 7th',         symbol: '7',       intervals: [0, 4, 7, 10],  formula: 'R  3  5  ♭7' },
        { id: 'maj7',     name: 'Major 7th',            symbol: 'maj7',    intervals: [0, 4, 7, 11],  formula: 'R  3  5  7' },
        { id: 'min7',     name: 'Minor 7th',            symbol: 'm7',      intervals: [0, 3, 7, 10],  formula: 'R  ♭3  5  ♭7' },
        { id: 'minmaj7',  name: 'Minor Major 7th',      symbol: 'mMaj7',   intervals: [0, 3, 7, 11],  formula: 'R  ♭3  5  7' },
        { id: 'dim7',     name: 'Diminished 7th',       symbol: 'dim7',    intervals: [0, 3, 6, 9],   formula: 'R  ♭3  ♭5  𝄫7' },
        { id: 'halfdim7', name: 'Half-Diminished 7th',  symbol: 'm7♭5',    intervals: [0, 3, 6, 10],  formula: 'R  ♭3  ♭5  ♭7' },
        { id: 'aug7',     name: 'Augmented 7th',        symbol: '7♯5',     intervals: [0, 4, 8, 10],  formula: 'R  3  ♯5  ♭7' },
        { id: 'augmaj7',  name: 'Augmented Major 7th',  symbol: 'maj7♯5',  intervals: [0, 4, 8, 11],  formula: 'R  3  ♯5  7' },
        { id: 'dom7sus4', name: '7th Suspended 4th',    symbol: '7sus4',   intervals: [0, 5, 7, 10],  formula: 'R  4  5  ♭7' },
        { id: 'dom7sus2', name: '7th Suspended 2nd',    symbol: '7sus2',   intervals: [0, 2, 7, 10],  formula: 'R  2  5  ♭7' },
      ]
    },
    {
      name: 'Sixth Chords',
      chords: [
        { id: 'maj6',  name: 'Major 6th',   symbol: '6',    intervals: [0, 4, 7, 9],     formula: 'R  3  5  6' },
        { id: 'min6',  name: 'Minor 6th',   symbol: 'm6',   intervals: [0, 3, 7, 9],     formula: 'R  ♭3  5  6' },
        { id: 'six9',  name: 'Six-Nine',    symbol: '6/9',  intervals: [0, 4, 7, 9, 14], formula: 'R  3  5  6  9' },
        { id: 'min69', name: 'Minor 6/9',   symbol: 'm6/9', intervals: [0, 3, 7, 9, 14], formula: 'R  ♭3  5  6  9' },
      ]
    },
    {
      name: 'Ninth Chords',
      chords: [
        { id: 'dom9',    name: 'Dominant 9th',       symbol: '9',      intervals: [0, 4, 7, 10, 14],  formula: 'R  3  5  ♭7  9' },
        { id: 'maj9',    name: 'Major 9th',          symbol: 'maj9',   intervals: [0, 4, 7, 11, 14],  formula: 'R  3  5  7  9' },
        { id: 'min9',    name: 'Minor 9th',          symbol: 'm9',     intervals: [0, 3, 7, 10, 14],  formula: 'R  ♭3  5  ♭7  9' },
        { id: 'minmaj9', name: 'Minor Major 9th',    symbol: 'mMaj9',  intervals: [0, 3, 7, 11, 14],  formula: 'R  ♭3  5  7  9' },
        { id: 'add9',    name: 'Add 9',              symbol: 'add9',   intervals: [0, 4, 7, 14],      formula: 'R  3  5  9' },
        { id: 'minadd9', name: 'Minor Add 9',        symbol: 'madd9',  intervals: [0, 3, 7, 14],      formula: 'R  ♭3  5  9' },
        { id: 'dom7b9',  name: '7th Flat 9',         symbol: '7♭9',    intervals: [0, 4, 7, 10, 13],  formula: 'R  3  5  ♭7  ♭9' },
        { id: 'dom7s9',  name: '7th Sharp 9',        symbol: '7♯9',    intervals: [0, 4, 7, 10, 15],  formula: 'R  3  5  ♭7  ♯9' },
        { id: 'dom9sus4',name: '9th Suspended 4th',  symbol: '9sus4',  intervals: [0, 5, 7, 10, 14],  formula: 'R  4  5  ♭7  9' },
      ]
    },
    {
      name: 'Eleventh Chords',
      chords: [
        { id: 'dom11',   name: 'Dominant 11th',   symbol: '11',     intervals: [0, 4, 7, 10, 14, 17],  formula: 'R  3  5  ♭7  9  11' },
        { id: 'maj11',   name: 'Major 11th',      symbol: 'maj11',  intervals: [0, 4, 7, 11, 14, 17],  formula: 'R  3  5  7  9  11' },
        { id: 'min11',   name: 'Minor 11th',      symbol: 'm11',    intervals: [0, 3, 7, 10, 14, 17],  formula: 'R  ♭3  5  ♭7  9  11' },
        { id: 'dom7s11', name: '7th Sharp 11',    symbol: '7♯11',   intervals: [0, 4, 7, 10, 14, 18],  formula: 'R  3  5  ♭7  9  ♯11' },
      ]
    },
    {
      name: 'Thirteenth Chords',
      chords: [
        { id: 'dom13', name: 'Dominant 13th',  symbol: '13',     intervals: [0, 4, 7, 10, 14, 17, 21],  formula: 'R  3  5  ♭7  9  11  13' },
        { id: 'maj13', name: 'Major 13th',     symbol: 'maj13',  intervals: [0, 4, 7, 11, 14, 17, 21],  formula: 'R  3  5  7  9  11  13' },
        { id: 'min13', name: 'Minor 13th',     symbol: 'm13',    intervals: [0, 3, 7, 10, 14, 17, 21],  formula: 'R  ♭3  5  ♭7  9  11  13' },
      ]
    },
    {
      name: 'Altered & Other',
      chords: [
        { id: 'dom7b5',   name: '7th Flat 5',        symbol: '7♭5',     intervals: [0, 4, 6, 10],      formula: 'R  3  ♭5  ♭7' },
        { id: 'dom7b5b9', name: '7♭5 Flat 9',        symbol: '7♭5♭9',   intervals: [0, 4, 6, 10, 13],  formula: 'R  3  ♭5  ♭7  ♭9' },
        { id: 'dom7s5s9', name: '7♯5 Sharp 9',       symbol: '7♯5♯9',   intervals: [0, 4, 8, 10, 15],  formula: 'R  3  ♯5  ♭7  ♯9' },
        { id: 'power',    name: 'Power Chord',        symbol: '5',       intervals: [0, 7],              formula: 'R  5' },
        { id: 'majb5',    name: 'Major Flat 5',       symbol: '(♭5)',    intervals: [0, 4, 6],           formula: 'R  3  ♭5' },
      ]
    }
  ];

})();

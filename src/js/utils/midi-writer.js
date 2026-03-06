/**
 * MIDI File Writer
 * 
 * Generates Standard MIDI File (SMF) format 0 files from chord
 * progression data. Produces binary .mid files compatible with
 * Ableton Live, Logic Pro, FL Studio, and other DAWs.
 * 
 * Each chord is placed on a quarter note boundary by default,
 * making it easy to edit timing/voicing inside a DAW.
 * 
 * No external dependencies — pure binary generation.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  // ── Defaults ───────────────────────────────────────────────────
  var TICKS_PER_QUARTER = 480;  // Standard high-resolution PPQ
  var DEFAULT_TEMPO     = 120;  // BPM
  var DEFAULT_VELOCITY  = 100;  // Note velocity (0-127)
  var DEFAULT_BASE_NOTE = 48;   // C3 (MIDI note number)
  var MIDI_CHANNEL      = 0;    // Channel 1

  // ── Binary Encoding Helpers ────────────────────────────────────

  /**
   * Encode a value as MIDI Variable-Length Quantity (VLQ)
   * Used for delta times and some meta event lengths
   */
  function encodeVLQ(value) {
    if (value < 0) value = 0;
    var bytes = [];
    bytes.push(value & 0x7F);
    value >>>= 7;
    while (value > 0) {
      bytes.push((value & 0x7F) | 0x80);
      value >>>= 7;
    }
    bytes.reverse();
    return bytes;
  }

  /** Write a 16-bit big-endian unsigned integer */
  function uint16BE(value) {
    return [(value >> 8) & 0xFF, value & 0xFF];
  }

  /** Write a 32-bit big-endian unsigned integer */
  function uint32BE(value) {
    return [
      (value >> 24) & 0xFF,
      (value >> 16) & 0xFF,
      (value >> 8) & 0xFF,
      value & 0xFF
    ];
  }

  /** Convert a string to ASCII bytes (non-ASCII replaced with '?') */
  function toAscii(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      bytes.push(c > 127 ? 63 : c); // 63 = '?'
    }
    return bytes;
  }

  /** Push all elements from source array into target array */
  function pushAll(target, source) {
    for (var i = 0; i < source.length; i++) {
      target.push(source[i]);
    }
  }

  // ── MIDI Event Builders ────────────────────────────────────────

  /** Create tempo meta event bytes (FF 51 03 tt tt tt) */
  function tempoEvent(bpm) {
    var uspq = Math.round(60000000 / bpm); // microseconds per quarter note
    return [
      0xFF, 0x51, 0x03,
      (uspq >> 16) & 0xFF,
      (uspq >> 8) & 0xFF,
      uspq & 0xFF
    ];
  }

  /** Create time signature meta event bytes (FF 58 04 nn dd cc bb) */
  function timeSignatureEvent(numerator, denomPower) {
    return [
      0xFF, 0x58, 0x04,
      numerator || 4,   // Numerator (4 = 4 beats)
      denomPower || 2,   // Denominator power of 2 (2 = quarter note)
      0x18,              // MIDI clocks per metronome click (24)
      0x08               // 32nd notes per quarter note (8)
    ];
  }

  /** Create track name meta event bytes (FF 03 len text) */
  function trackNameEvent(name) {
    var nameBytes = toAscii(name);
    var result = [0xFF, 0x03];
    pushAll(result, encodeVLQ(nameBytes.length));
    pushAll(result, nameBytes);
    return result;
  }

  /** Create end-of-track meta event bytes (FF 2F 00) */
  function endOfTrackEvent() {
    return [0xFF, 0x2F, 0x00];
  }

  // ── Core Generation ────────────────────────────────────────────

  /**
   * Calculate MIDI note numbers for a chord
   * @param {number} rootIndex - Root pitch class (0-11)
   * @param {number[]} intervals - Semitone intervals from root
   * @param {number} baseNote - MIDI note for C of the base octave
   * @returns {number[]} Array of MIDI note numbers (0-127)
   */
  function chordToMidiNotes(rootIndex, intervals, baseNote) {
    return intervals.map(function(interval) {
      var note = baseNote + rootIndex + interval;
      return Math.max(0, Math.min(127, note)); // Clamp to valid range
    });
  }

  /**
   * Generate a complete MIDI file from chord progression data
   * 
   * @param {Array} chords - Array of { rootIndex: number, intervals: number[] }
   * @param {object} [options] - Configuration options
   * @param {string} [options.name='Chord Progression'] - Track name
   * @param {number} [options.tempo=120] - Tempo in BPM
   * @param {number} [options.velocity=100] - Note velocity (0-127)
   * @param {number} [options.baseNote=48] - MIDI note number for the root C
   * @param {number} [options.noteDuration=1] - Duration per chord in quarter notes
   * @returns {Uint8Array} Complete MIDI file as binary data
   */
  function generate(chords, options) {
    options = options || {};
    var tpq      = TICKS_PER_QUARTER;
    var tempo     = options.tempo || DEFAULT_TEMPO;
    var velocity  = options.velocity || DEFAULT_VELOCITY;
    var baseNote  = options.baseNote !== undefined ? options.baseNote : DEFAULT_BASE_NOTE;
    var duration  = options.noteDuration || 1; // quarter notes per chord
    var ticksPerChord = Math.round(tpq * duration);

    // ── 1. Collect all note events ─────────────────────────────
    var noteEvents = [];

    chords.forEach(function(chord, chordIndex) {
      var startTick = chordIndex * ticksPerChord;
      var endTick   = startTick + ticksPerChord;
      var midiNotes = chordToMidiNotes(chord.rootIndex, chord.intervals, baseNote);

      midiNotes.forEach(function(note) {
        noteEvents.push({
          tick: startTick,
          status: 0x90 | MIDI_CHANNEL, // Note On
          note: note,
          vel: velocity
        });
        noteEvents.push({
          tick: endTick,
          status: 0x80 | MIDI_CHANNEL, // Note Off
          note: note,
          vel: 0
        });
      });
    });

    // Sort by tick, then Note Off (0x8n) before Note On (0x9n) at same tick
    noteEvents.sort(function(a, b) {
      if (a.tick !== b.tick) return a.tick - b.tick;
      if (a.status !== b.status) return a.status - b.status;
      return a.note - b.note;
    });

    // ── 2. Build track data ────────────────────────────────────
    var trackData = [];

    // Meta: Track name
    pushAll(trackData, encodeVLQ(0));
    pushAll(trackData, trackNameEvent(
      (options.name || 'Chord Progression').replace(/[^\x20-\x7E]/g, '')
    ));

    // Meta: Tempo
    pushAll(trackData, encodeVLQ(0));
    pushAll(trackData, tempoEvent(tempo));

    // Meta: Time signature (4/4)
    pushAll(trackData, encodeVLQ(0));
    pushAll(trackData, timeSignatureEvent(4, 2));

    // Note events with delta-time encoding
    var lastTick = 0;
    noteEvents.forEach(function(evt) {
      var delta = evt.tick - lastTick;
      pushAll(trackData, encodeVLQ(delta));
      trackData.push(evt.status, evt.note, evt.vel);
      lastTick = evt.tick;
    });

    // Meta: End of track
    pushAll(trackData, encodeVLQ(0));
    pushAll(trackData, endOfTrackEvent());

    // ── 3. Assemble complete MIDI file ─────────────────────────
    var fileBytes = [];

    // Header chunk: MThd
    pushAll(fileBytes, toAscii('MThd'));
    pushAll(fileBytes, uint32BE(6));       // Header data length (always 6)
    pushAll(fileBytes, uint16BE(0));       // Format 0 (single track)
    pushAll(fileBytes, uint16BE(1));       // 1 track
    pushAll(fileBytes, uint16BE(tpq));     // Ticks per quarter note

    // Track chunk: MTrk
    pushAll(fileBytes, toAscii('MTrk'));
    pushAll(fileBytes, uint32BE(trackData.length));
    pushAll(fileBytes, trackData);

    return new Uint8Array(fileBytes);
  }

  // ── Public API ─────────────────────────────────────────────────
  CA.MidiWriter = {
    generate: generate,
    // Exposed for testing/advanced use
    TICKS_PER_QUARTER: TICKS_PER_QUARTER,
    DEFAULT_TEMPO: DEFAULT_TEMPO
  };

})();

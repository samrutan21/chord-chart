/**
 * Music Theory Utilities
 * 
 * Provides functions for chord note calculation, note naming,
 * and pitch class operations. Pure functions with no side effects.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  CA.MusicTheory = {

    /**
     * Get the display name for a note index (0-11)
     * @param {number} noteIndex - Pitch class (0=C, 1=C#, ... 11=B)
     * @param {boolean} useFlats - Whether to use flat notation
     * @returns {string} Note name (e.g., "C♯" or "D♭")
     */
    getNoteName: function(noteIndex, useFlats) {
      var idx = ((noteIndex % 12) + 12) % 12; // Normalize to 0-11
      return useFlats ? CA.NOTES_FLAT[idx] : CA.NOTES_SHARP[idx];
    },

    /**
     * Determine whether to use flats for a given root note
     * @param {number} rootIndex - Root note pitch class (0-11)
     * @returns {boolean}
     */
    shouldUseFlats: function(rootIndex) {
      return CA.USE_FLATS[rootIndex] || false;
    },

    /**
     * Get the pitch classes (0-11) for a chord
     * @param {number} rootIndex - Root note pitch class (0-11)
     * @param {number[]} intervals - Array of semitone intervals from root
     * @returns {number[]} Array of pitch classes in the chord
     */
    getChordPitchClasses: function(rootIndex, intervals) {
      return intervals.map(function(interval) {
        return (rootIndex + interval) % 12;
      });
    },

    /**
     * Get the note names for a chord
     * @param {number} rootIndex - Root note pitch class (0-11)
     * @param {number[]} intervals - Array of semitone intervals
     * @returns {string[]} Array of note names
     */
    getChordNoteNames: function(rootIndex, intervals) {
      var useFlats = this.shouldUseFlats(rootIndex);
      var self = this;
      return intervals.map(function(interval) {
        var pitchClass = (rootIndex + interval) % 12;
        return self.getNoteName(pitchClass, useFlats);
      });
    },

    /**
     * Build the full chord display name (e.g., "C Major 7th")
     * @param {number} rootIndex - Root note pitch class
     * @param {object} chord - Chord definition object
     * @returns {string}
     */
    getChordDisplayName: function(rootIndex, chord) {
      var useFlats = this.shouldUseFlats(rootIndex);
      var rootName = this.getNoteName(rootIndex, useFlats);
      return rootName + ' ' + chord.name;
    },

    /**
     * Build the chord symbol (e.g., "Cmaj7")
     * @param {number} rootIndex - Root note pitch class
     * @param {object} chord - Chord definition object
     * @returns {string}
     */
    getChordSymbol: function(rootIndex, chord) {
      var useFlats = this.shouldUseFlats(rootIndex);
      var rootName = this.getNoteName(rootIndex, useFlats);
      return rootName + chord.symbol;
    },

    /**
     * Get unique pitch classes (removes octave duplicates for display)
     * @param {number} rootIndex - Root note pitch class
     * @param {number[]} intervals - Chord intervals
     * @returns {number[]} Unique pitch classes (0-11)
     */
    getUniquePitchClasses: function(rootIndex, intervals) {
      var seen = {};
      var result = [];
      intervals.forEach(function(interval) {
        var pc = (rootIndex + interval) % 12;
        if (!seen[pc]) {
          seen[pc] = true;
          result.push(pc);
        }
      });
      return result;
    },

    /**
     * Get the interval name for a semitone distance
     * @param {number} semitones - Distance in semitones
     * @returns {string} Interval name
     */
    getIntervalName: function(semitones) {
      var names = {
        0: 'Unison', 1: 'Minor 2nd', 2: 'Major 2nd', 3: 'Minor 3rd',
        4: 'Major 3rd', 5: 'Perfect 4th', 6: 'Tritone', 7: 'Perfect 5th',
        8: 'Minor 6th', 9: 'Major 6th', 10: 'Minor 7th', 11: 'Major 7th',
        12: 'Octave', 13: 'Minor 9th', 14: 'Major 9th', 15: 'Augmented 9th',
        16: 'Minor 10th', 17: 'Perfect 11th', 18: 'Augmented 11th',
        19: 'Perfect 12th', 20: 'Minor 13th', 21: 'Major 13th'
      };
      return names[semitones] || (semitones + ' semitones');
    },

    /**
     * Look up a chord definition by its ID across all categories
     * @param {string} chordId - The chord ID (e.g., 'maj7', 'min', 'dom9')
     * @returns {object|null} The chord definition object, or null
     */
    findChordById: function(chordId) {
      for (var i = 0; i < CA.CHORD_CATEGORIES.length; i++) {
        var chords = CA.CHORD_CATEGORIES[i].chords;
        for (var j = 0; j < chords.length; j++) {
          if (chords[j].id === chordId) {
            return chords[j];
          }
        }
      }
      return null;
    }
  };

})();

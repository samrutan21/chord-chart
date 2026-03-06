/**
 * Piano Display Component
 * 
 * Renders an interactive piano keyboard visualization with
 * highlighted chord tones. Supports 2 octaves (C to B) and
 * marks chord notes with colored circles showing note names.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  // ── Piano dimensions ───────────────────────────────────────────────
  var WHITE_KEY_WIDTH  = 48;
  var BLACK_KEY_WIDTH  = 30;
  var WHITE_KEY_HEIGHT = 190;
  var BLACK_KEY_HEIGHT = 120;
  var NUM_OCTAVES      = 2;

  // Note indices that correspond to white keys (within one octave)
  var WHITE_NOTES = [0, 2, 4, 5, 7, 9, 11]; // C D E F G A B

  // Note indices that correspond to black keys (within one octave)
  var BLACK_NOTES = [1, 3, 6, 8, 10]; // C# D# F# G# A#

  // Maps black note index → the white key position it sits after
  var BLACK_AFTER_WHITE = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };

  // ── Mini piano dimensions (1 octave, compact) ────────────────────
  var MINI_WHITE_KEY_WIDTH  = 18;
  var MINI_BLACK_KEY_WIDTH  = 12;
  var MINI_WHITE_KEY_HEIGHT = 56;
  var MINI_BLACK_KEY_HEIGHT = 35;
  var MINI_NUM_OCTAVES      = 1;

  /**
   * Create a note marker element (colored circle with note name)
   */
  function createMarker(noteIndex, isRoot, useFlats, mini) {
    var marker = document.createElement('div');
    marker.className = 'note-marker' + (isRoot ? ' root' : '') + (mini ? ' mini' : '');
    marker.style.backgroundColor = CA.NOTE_COLORS[noteIndex];
    marker.textContent = CA.MusicTheory.getNoteName(noteIndex, useFlats);
    return marker;
  }

  /**
   * Render a piano keyboard into a container with highlighted notes
   * 
   * @param {HTMLElement} container - DOM element to render into
   * @param {number[]} pitchClasses - Array of pitch classes to highlight (0-11)
   * @param {number} rootIndex - The root note pitch class (gets special styling)
   * @param {boolean} useFlats - Whether to display flat note names
   */
  function renderPiano(container, pitchClasses, rootIndex, useFlats) {
    container.innerHTML = '';

    var totalWhiteKeys = WHITE_NOTES.length * NUM_OCTAVES;
    var pianoWidth = totalWhiteKeys * WHITE_KEY_WIDTH;

    // Piano container
    var piano = document.createElement('div');
    piano.className = 'piano-keyboard';
    piano.style.width = pianoWidth + 'px';
    piano.style.height = WHITE_KEY_HEIGHT + 'px';

    // ── White keys ─────────────────────────────────────────────────
    for (var oct = 0; oct < NUM_OCTAVES; oct++) {
      for (var i = 0; i < WHITE_NOTES.length; i++) {
        var noteIdx = WHITE_NOTES[i];
        var isHighlighted = pitchClasses.indexOf(noteIdx) !== -1;
        var isRoot = noteIdx === rootIndex;

        var key = document.createElement('div');
        key.className = 'piano-key white' + (isHighlighted ? ' highlighted' : '');
        key.style.left = ((oct * 7 + i) * WHITE_KEY_WIDTH) + 'px';
        key.style.width = WHITE_KEY_WIDTH + 'px';
        key.style.height = WHITE_KEY_HEIGHT + 'px';

        if (isHighlighted) {
          key.appendChild(createMarker(noteIdx, isRoot, useFlats));
        }

        piano.appendChild(key);
      }
    }

    // ── Black keys ─────────────────────────────────────────────────
    for (var oct2 = 0; oct2 < NUM_OCTAVES; oct2++) {
      for (var j = 0; j < BLACK_NOTES.length; j++) {
        var bNoteIdx = BLACK_NOTES[j];
        var whitePos = BLACK_AFTER_WHITE[bNoteIdx];
        var leftPos = (oct2 * 7 + whitePos + 1) * WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2;
        var bIsHighlighted = pitchClasses.indexOf(bNoteIdx) !== -1;
        var bIsRoot = bNoteIdx === rootIndex;

        var bKey = document.createElement('div');
        bKey.className = 'piano-key black' + (bIsHighlighted ? ' highlighted' : '');
        bKey.style.left = leftPos + 'px';
        bKey.style.width = BLACK_KEY_WIDTH + 'px';
        bKey.style.height = BLACK_KEY_HEIGHT + 'px';

        if (bIsHighlighted) {
          bKey.appendChild(createMarker(bNoteIdx, bIsRoot, useFlats));
        }

        piano.appendChild(bKey);
      }
    }

    container.appendChild(piano);
  }

  /**
   * Render a compact 1-octave piano for progression chord cards
   */
  function renderMiniPiano(container, pitchClasses, rootIndex, useFlats) {
    container.innerHTML = '';

    var wkW = MINI_WHITE_KEY_WIDTH;
    var bkW = MINI_BLACK_KEY_WIDTH;
    var wkH = MINI_WHITE_KEY_HEIGHT;
    var bkH = MINI_BLACK_KEY_HEIGHT;
    var octaves = MINI_NUM_OCTAVES;

    var totalWhiteKeys = WHITE_NOTES.length * octaves;
    var pianoWidth = totalWhiteKeys * wkW;

    var piano = document.createElement('div');
    piano.className = 'piano-keyboard mini';
    piano.style.width = pianoWidth + 'px';
    piano.style.height = wkH + 'px';

    // White keys
    for (var oct = 0; oct < octaves; oct++) {
      for (var i = 0; i < WHITE_NOTES.length; i++) {
        var noteIdx = WHITE_NOTES[i];
        var isHighlighted = pitchClasses.indexOf(noteIdx) !== -1;
        var isRoot = noteIdx === rootIndex;

        var key = document.createElement('div');
        key.className = 'piano-key white' + (isHighlighted ? ' highlighted' : '');
        key.style.left = ((oct * 7 + i) * wkW) + 'px';
        key.style.width = wkW + 'px';
        key.style.height = wkH + 'px';

        if (isHighlighted) {
          key.appendChild(createMarker(noteIdx, isRoot, useFlats, true));
        }
        piano.appendChild(key);
      }
    }

    // Black keys
    for (var oct2 = 0; oct2 < octaves; oct2++) {
      for (var j = 0; j < BLACK_NOTES.length; j++) {
        var bNoteIdx = BLACK_NOTES[j];
        var whitePos = BLACK_AFTER_WHITE[bNoteIdx];
        var leftPos = (oct2 * 7 + whitePos + 1) * wkW - bkW / 2;
        var bIsHighlighted = pitchClasses.indexOf(bNoteIdx) !== -1;
        var bIsRoot = bNoteIdx === rootIndex;

        var bKey = document.createElement('div');
        bKey.className = 'piano-key black' + (bIsHighlighted ? ' highlighted' : '');
        bKey.style.left = leftPos + 'px';
        bKey.style.width = bkW + 'px';
        bKey.style.height = bkH + 'px';

        if (bIsHighlighted) {
          bKey.appendChild(createMarker(bNoteIdx, bIsRoot, useFlats, true));
        }
        piano.appendChild(bKey);
      }
    }

    container.appendChild(piano);
  }

  // ── Public API ───────────────────────────────────────────────────
  CA.PianoDisplay = {
    render: renderPiano,
    renderMini: renderMiniPiano
  };

})();

/**
 * Modal Component
 * 
 * Manages the chord detail popup that displays the piano keyboard
 * visualization along with chord information (name, notes, formula).
 * Includes "Add to Progression" functionality.
 * Supports keyboard navigation (Escape to close).
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  var overlayEl, contentEl, titleEl, subtitleEl, notesEl, formulaEl, pianoContainerEl;
  var addToProgBtn;
  var isOpen = false;

  // Track the currently displayed chord for the progression picker
  var currentRootIndex = null;
  var currentChord = null;

  /**
   * Cache DOM references (called once on init)
   */
  function cacheDom() {
    overlayEl        = document.getElementById('modal-overlay');
    contentEl        = document.getElementById('modal-content');
    titleEl          = document.getElementById('modal-title');
    subtitleEl       = document.getElementById('modal-subtitle');
    notesEl          = document.getElementById('modal-notes');
    formulaEl        = document.getElementById('modal-formula');
    pianoContainerEl = document.getElementById('piano-container');
    addToProgBtn     = document.getElementById('add-to-progression-btn');
  }

  /**
   * Open the modal with chord details
   * @param {number} rootIndex - Root note pitch class (0-11)
   * @param {object} chord - Chord definition from chords.js
   */
  function open(rootIndex, chord) {
    if (!overlayEl) cacheDom();

    // Store current chord info for the progression picker
    currentRootIndex = rootIndex;
    currentChord = chord;

    var MT = CA.MusicTheory;
    var useFlats = MT.shouldUseFlats(rootIndex);

    // Set chord display name and symbol
    var displayName = MT.getChordDisplayName(rootIndex, chord);
    var symbol = MT.getChordSymbol(rootIndex, chord);
    titleEl.textContent = displayName;
    subtitleEl.textContent = symbol;

    // Set notes list
    var noteNames = MT.getChordNoteNames(rootIndex, chord.intervals);
    notesEl.textContent = noteNames.join('  –  ');

    // Set formula
    formulaEl.textContent = chord.formula;

    // Render piano with highlighted notes
    var pitchClasses = MT.getUniquePitchClasses(rootIndex, chord.intervals);
    CA.PianoDisplay.render(pianoContainerEl, pitchClasses, rootIndex, useFlats);

    // Show modal with animation
    overlayEl.classList.add('active');
    isOpen = true;

    // Trap focus in modal
    document.body.style.overflow = 'hidden';
  }

  /**
   * Close the modal
   */
  function close() {
    if (!overlayEl) return;
    overlayEl.classList.remove('active');
    isOpen = false;
    document.body.style.overflow = '';
  }

  /**
   * Initialize modal event listeners
   */
  function init() {
    cacheDom();

    // Close button
    var closeBtn = document.getElementById('modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }

    // "Add to Progression" button
    if (addToProgBtn) {
      addToProgBtn.addEventListener('click', function() {
        if (currentRootIndex !== null && currentChord) {
          CA.ProgressionPicker.open(currentRootIndex, currentChord);
        }
      });
    }

    // Click overlay to close
    overlayEl.addEventListener('click', function(e) {
      if (e.target === overlayEl) {
        close();
      }
    });

    // Escape key to close (only if picker is not open)
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen && !CA.ProgressionPicker.isOpen()) {
        close();
      }
    });
  }

  // ── Public API ───────────────────────────────────────────────────
  CA.Modal = {
    init: init,
    open: open,
    close: close,
    isOpen: function() { return isOpen; }
  };

})();

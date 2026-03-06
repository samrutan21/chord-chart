/**
 * Progression Picker Component
 * 
 * An overlay that lets users add the currently viewed chord to
 * an existing progression or create a new one. Appears on top
 * of the chord detail modal.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  var overlayEl, contentEl, listEl, nameInput, createBtn, cancelBtn, addingLabel;
  var currentRootIndex = null;
  var currentChord = null;
  var isOpen = false;

  /**
   * Cache DOM references
   */
  function cacheDom() {
    overlayEl   = document.getElementById('picker-overlay');
    contentEl   = document.getElementById('picker-content');
    listEl      = document.getElementById('picker-list');
    nameInput   = document.getElementById('picker-new-name');
    createBtn   = document.getElementById('picker-create-btn');
    cancelBtn   = document.getElementById('picker-cancel-btn');
    addingLabel = document.getElementById('picker-adding-label');
  }

  /**
   * Render the list of existing progressions
   */
  function renderList() {
    var progressions = CA.ProgressionsStore.getAll();
    listEl.innerHTML = '';

    if (progressions.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'picker-empty';
      empty.textContent = 'No progressions yet — create your first one above!';
      listEl.appendChild(empty);
      return;
    }

    progressions.forEach(function(prog) {
      var item = document.createElement('button');
      item.className = 'picker-item';

      var nameEl = document.createElement('span');
      nameEl.className = 'picker-item-name';
      nameEl.textContent = prog.name;
      item.appendChild(nameEl);

      var countEl = document.createElement('span');
      countEl.className = 'picker-item-count';
      countEl.textContent = prog.chords.length + (prog.chords.length === 1 ? ' chord' : ' chords');
      item.appendChild(countEl);

      var addIcon = document.createElement('span');
      addIcon.className = 'picker-item-add';
      addIcon.textContent = '+';
      item.appendChild(addIcon);

      item.addEventListener('click', function() {
        addToProgression(prog.id, prog.name);
      });

      listEl.appendChild(item);
    });
  }

  /**
   * Add the current chord to a progression and close
   */
  function addToProgression(progressionId, progressionName) {
    CA.ProgressionsStore.addChord(progressionId, currentRootIndex, currentChord.id);

    var MT = CA.MusicTheory;
    var chordSymbol = MT.getChordSymbol(currentRootIndex, currentChord);
    CA.Toast.show('Added ' + chordSymbol + ' to "' + progressionName + '"');

    close();

    // Refresh progressions view if visible
    if (CA.ProgressionsView && CA.ProgressionsView.refresh) {
      CA.ProgressionsView.refresh();
    }
  }

  /**
   * Create a new progression with the current chord
   */
  function createAndAdd() {
    var name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      nameInput.classList.add('input-error');
      setTimeout(function() { nameInput.classList.remove('input-error'); }, 600);
      return;
    }

    CA.ProgressionsStore.createWithChord(name, currentRootIndex, currentChord.id);

    var MT = CA.MusicTheory;
    var chordSymbol = MT.getChordSymbol(currentRootIndex, currentChord);
    CA.Toast.show('Created "' + name + '" with ' + chordSymbol);

    nameInput.value = '';
    close();

    // Refresh progressions view if visible
    if (CA.ProgressionsView && CA.ProgressionsView.refresh) {
      CA.ProgressionsView.refresh();
    }
  }

  /**
   * Open the picker
   */
  function open(rootIndex, chord) {
    if (!overlayEl) cacheDom();

    currentRootIndex = rootIndex;
    currentChord = chord;
    isOpen = true;

    // Show what chord is being added
    var MT = CA.MusicTheory;
    var chordSymbol = MT.getChordSymbol(rootIndex, chord);
    addingLabel.textContent = 'Adding ' + chordSymbol;

    // Render the existing progressions list
    renderList();

    // Show overlay
    overlayEl.classList.add('active');
    nameInput.value = '';
    nameInput.focus();
  }

  /**
   * Close the picker
   */
  function close() {
    if (!overlayEl) return;
    overlayEl.classList.remove('active');
    isOpen = false;
    currentRootIndex = null;
    currentChord = null;
  }

  /**
   * Initialize event listeners
   */
  function init() {
    cacheDom();

    // Create & Add button
    createBtn.addEventListener('click', createAndAdd);

    // Enter key in the name input
    nameInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        createAndAdd();
      }
      if (e.key === 'Escape') {
        close();
      }
    });

    // Cancel button
    cancelBtn.addEventListener('click', close);

    // Click overlay to close
    overlayEl.addEventListener('click', function(e) {
      if (e.target === overlayEl) {
        close();
      }
    });

    // Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        e.stopPropagation();
        close();
      }
    });
  }

  CA.ProgressionPicker = {
    init: init,
    open: open,
    close: close,
    isOpen: function() { return isOpen; }
  };

})();

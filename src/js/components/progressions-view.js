/**
 * Progressions View Component
 * 
 * Renders the Progressions tab content. Shows all saved chord
 * progressions with mini piano visualizations. Supports renaming,
 * deleting, reordering, and removing chords from progressions.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  var listContainer, emptyState, createBtn;

  /**
   * Cache DOM references
   */
  function cacheDom() {
    listContainer = document.getElementById('progressions-list');
    emptyState    = document.getElementById('no-progressions');
    createBtn     = document.getElementById('create-progression-btn');
  }

  /**
   * Render all progressions
   */
  function render() {
    if (!listContainer) cacheDom();

    var progressions = CA.ProgressionsStore.getAll();
    listContainer.innerHTML = '';

    if (progressions.length === 0) {
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';

    progressions.forEach(function(prog) {
      listContainer.appendChild(createProgressionCard(prog));
    });
  }

  /**
   * Create a full progression card element
   */
  function createProgressionCard(prog) {
    var card = document.createElement('div');
    card.className = 'progression-card';
    card.setAttribute('data-progression-id', prog.id);

    // ── Header ──────────────────────────────────────────────
    var header = document.createElement('div');
    header.className = 'progression-card-header';

    var titleArea = document.createElement('div');
    titleArea.className = 'progression-title-area';

    var title = document.createElement('h3');
    title.className = 'progression-name';
    title.textContent = prog.name;
    titleArea.appendChild(title);

    var meta = document.createElement('span');
    meta.className = 'progression-meta';
    meta.textContent = prog.chords.length + (prog.chords.length === 1 ? ' chord' : ' chords');
    titleArea.appendChild(meta);

    header.appendChild(titleArea);

    var controls = document.createElement('div');
    controls.className = 'progression-controls';

    var renameBtn = document.createElement('button');
    renameBtn.className = 'prog-control-btn';
    renameBtn.title = 'Rename';
    renameBtn.textContent = '✏️';
    renameBtn.addEventListener('click', function() {
      var newName = prompt('Rename progression:', prog.name);
      if (newName && newName.trim()) {
        CA.ProgressionsStore.rename(prog.id, newName.trim());
        render();
      }
    });
    controls.appendChild(renameBtn);

    // Export MIDI button (only if progression has chords)
    if (prog.chords.length > 0) {
      var exportBtn = document.createElement('button');
      exportBtn.className = 'prog-control-btn prog-control-export';
      exportBtn.title = 'Export as MIDI file';
      exportBtn.innerHTML = '<span class="export-icon">⬇</span>';
      exportBtn.addEventListener('click', function() {
        exportProgressionMidi(prog);
      });
      controls.appendChild(exportBtn);
    }

    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'prog-control-btn prog-control-delete';
    deleteBtn.title = 'Delete progression';
    deleteBtn.textContent = '🗑️';
    deleteBtn.addEventListener('click', function() {
      if (confirm('Delete "' + prog.name + '"? This cannot be undone.')) {
        CA.ProgressionsStore.delete(prog.id);
        render();
        CA.Toast.show('Deleted "' + prog.name + '"');
      }
    });
    controls.appendChild(deleteBtn);

    header.appendChild(controls);
    card.appendChild(header);

    // ── Chord sequence ──────────────────────────────────────
    if (prog.chords.length === 0) {
      var emptyMsg = document.createElement('div');
      emptyMsg.className = 'progression-empty';
      emptyMsg.textContent = 'No chords yet. Browse the Chords tab to add some!';
      card.appendChild(emptyMsg);
      return card;
    }

    var sequence = document.createElement('div');
    sequence.className = 'chord-sequence';

    prog.chords.forEach(function(entry, index) {
      // Arrow separator between chords
      if (index > 0) {
        var arrow = document.createElement('div');
        arrow.className = 'chord-arrow';
        arrow.textContent = '→';
        sequence.appendChild(arrow);
      }

      var chordCard = createChordMiniCard(prog, entry, index);
      sequence.appendChild(chordCard);
    });

    card.appendChild(sequence);
    return card;
  }

  /**
   * Create a mini chord card for the progression display
   */
  function createChordMiniCard(prog, entry, index) {
    var MT = CA.MusicTheory;
    var chord = MT.findChordById(entry.chordId);

    if (!chord) {
      var errorCard = document.createElement('div');
      errorCard.className = 'chord-mini-card error';
      errorCard.textContent = 'Unknown chord';
      return errorCard;
    }

    var useFlats = MT.shouldUseFlats(entry.rootIndex);
    var symbol = MT.getChordSymbol(entry.rootIndex, chord);

    var card = document.createElement('div');
    card.className = 'chord-mini-card';

    // Chord symbol
    var symbolEl = document.createElement('div');
    symbolEl.className = 'mini-card-symbol';
    symbolEl.textContent = symbol;
    card.appendChild(symbolEl);

    // Mini piano
    var pianoEl = document.createElement('div');
    pianoEl.className = 'mini-piano-container';
    var pitchClasses = MT.getUniquePitchClasses(entry.rootIndex, chord.intervals);
    CA.PianoDisplay.renderMini(pianoEl, pitchClasses, entry.rootIndex, useFlats);
    card.appendChild(pianoEl);

    // Controls row
    var controlsRow = document.createElement('div');
    controlsRow.className = 'mini-card-controls';

    // Move left
    var leftBtn = document.createElement('button');
    leftBtn.className = 'mini-control-btn';
    leftBtn.textContent = '←';
    leftBtn.title = 'Move left';
    leftBtn.disabled = index === 0;
    leftBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      CA.ProgressionsStore.moveChord(prog.id, index, index - 1);
      render();
    });
    controlsRow.appendChild(leftBtn);

    // Remove
    var removeBtn = document.createElement('button');
    removeBtn.className = 'mini-control-btn mini-control-remove';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove from progression';
    removeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      CA.ProgressionsStore.removeChord(prog.id, index);
      render();
    });
    controlsRow.appendChild(removeBtn);

    // Move right
    var rightBtn = document.createElement('button');
    rightBtn.className = 'mini-control-btn';
    rightBtn.textContent = '→';
    rightBtn.title = 'Move right';
    rightBtn.disabled = index === prog.chords.length - 1;
    rightBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      CA.ProgressionsStore.moveChord(prog.id, index, index + 1);
      render();
    });
    controlsRow.appendChild(rightBtn);

    card.appendChild(controlsRow);

    // Click card to view full chord detail
    card.addEventListener('click', function(e) {
      if (e.target.closest('.mini-control-btn')) return;
      CA.Modal.open(entry.rootIndex, chord);
    });

    return card;
  }

  /**
   * Export a progression as a MIDI file
   * Each chord occupies one quarter note at 120 BPM, starting at C3.
   */
  function exportProgressionMidi(prog) {
    if (prog.chords.length === 0) {
      CA.Toast.show('No chords to export', 'error');
      return;
    }

    var MT = CA.MusicTheory;

    // Build chord data with intervals for the MIDI writer
    var chordData = prog.chords.map(function(entry) {
      var chord = MT.findChordById(entry.chordId);
      return {
        rootIndex: entry.rootIndex,
        intervals: chord ? chord.intervals : [0]
      };
    });

    // Generate MIDI binary
    var midiBytes = CA.MidiWriter.generate(chordData, {
      name: prog.name,
      tempo: 120,
      velocity: 100,
      baseNote: 48  // C3 — a natural voicing range for chords
    });

    // Sanitize filename
    var filename = prog.name.replace(/[^a-zA-Z0-9\s\-_]/g, '').trim() || 'progression';

    // Export via Electron's save dialog
    if (window.appBridge && window.appBridge.exportMidi) {
      window.appBridge.exportMidi(midiBytes, filename + '.mid').then(function(result) {
        if (result.success) {
          CA.Toast.show('Exported "' + filename + '.mid" successfully!');
        } else if (!result.canceled) {
          CA.Toast.show('Export failed: ' + (result.error || 'Unknown error'), 'error');
        }
      }).catch(function(err) {
        CA.Toast.show('Export failed: ' + err.message, 'error');
      });
    } else {
      CA.Toast.show('MIDI export is not available in this environment', 'error');
    }
  }

  /**
   * Initialize the progressions view
   */
  function init() {
    cacheDom();

    // "New Progression" button in the progressions tab
    if (createBtn) {
      createBtn.addEventListener('click', function() {
        var name = prompt('Name your new progression:');
        if (name && name.trim()) {
          CA.ProgressionsStore.create(name.trim());
          render();
          CA.Toast.show('Created "' + name.trim() + '"');
        }
      });
    }
  }

  CA.ProgressionsView = {
    init: init,
    render: render,
    refresh: render // Alias for external callers
  };

})();

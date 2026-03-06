/**
 * Chord Browser Component
 * 
 * Renders the root note selector and chord type grid.
 * Handles user interaction for selecting root notes and chord types.
 * Supports real-time search filtering across all chord categories.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  var noteButtonsContainer, chordCategoriesContainer, searchInput;
  var selectedRoot = 0; // Default: C
  var allChordButtons = []; // For search filtering

  // ── Note Selector ────────────────────────────────────────────────

  /**
   * Render the root note selector buttons
   */
  function renderNoteSelector() {
    noteButtonsContainer = document.getElementById('note-buttons');
    noteButtonsContainer.innerHTML = '';

    CA.ROOT_NOTES.forEach(function(note) {
      var btn = document.createElement('button');
      btn.className = 'note-btn' + (note.index === selectedRoot ? ' active' : '');
      btn.setAttribute('data-note-index', note.index);
      btn.setAttribute('aria-label', 'Select root note ' + note.display);
      btn.setAttribute('title', note.alt ? note.display + ' / ' + note.alt : note.display);

      var mainName = document.createElement('span');
      mainName.className = 'note-main';
      mainName.textContent = note.display;
      btn.appendChild(mainName);

      if (note.alt) {
        var altName = document.createElement('span');
        altName.className = 'note-alt';
        altName.textContent = note.alt;
        btn.appendChild(altName);
      }

      // Color indicator
      btn.style.setProperty('--note-color', CA.NOTE_COLORS[note.index]);

      btn.addEventListener('click', function() {
        selectRoot(note.index);
      });

      noteButtonsContainer.appendChild(btn);
    });
  }

  /**
   * Select a root note and update UI
   */
  function selectRoot(noteIndex) {
    selectedRoot = noteIndex;

    // Update button active states
    var buttons = noteButtonsContainer.querySelectorAll('.note-btn');
    buttons.forEach(function(btn) {
      var idx = parseInt(btn.getAttribute('data-note-index'), 10);
      btn.classList.toggle('active', idx === selectedRoot);
    });

    // Update chord button labels to show new root
    updateChordButtonLabels();
  }

  /**
   * Update all chord button labels with the current root note
   */
  function updateChordButtonLabels() {
    var MT = CA.MusicTheory;
    var useFlats = MT.shouldUseFlats(selectedRoot);
    var rootName = MT.getNoteName(selectedRoot, useFlats);

    allChordButtons.forEach(function(item) {
      var symbolEl = item.el.querySelector('.chord-symbol');
      if (symbolEl) {
        symbolEl.textContent = rootName + item.chord.symbol;
      }
    });
  }

  // ── Chord Grid ───────────────────────────────────────────────────

  /**
   * Render all chord categories and their chord buttons
   */
  function renderChordCategories() {
    chordCategoriesContainer = document.getElementById('chord-categories');
    chordCategoriesContainer.innerHTML = '';
    allChordButtons = [];

    CA.CHORD_CATEGORIES.forEach(function(category) {
      var section = document.createElement('section');
      section.className = 'chord-category';
      section.setAttribute('data-category', category.name);

      // Category header with accent bar
      var header = document.createElement('div');
      header.className = 'category-header';

      var accent = document.createElement('div');
      accent.className = 'category-accent';
      accent.style.backgroundColor = CA.CATEGORY_COLORS[category.name] || '#58a6ff';
      header.appendChild(accent);

      var title = document.createElement('h3');
      title.textContent = category.name;
      header.appendChild(title);

      var count = document.createElement('span');
      count.className = 'category-count';
      count.textContent = category.chords.length;
      header.appendChild(count);

      section.appendChild(header);

      // Chord buttons grid
      var grid = document.createElement('div');
      grid.className = 'chord-grid';

      category.chords.forEach(function(chord) {
        var btn = createChordButton(chord, category.name);
        grid.appendChild(btn);
      });

      section.appendChild(grid);
      chordCategoriesContainer.appendChild(section);
    });

    // Set initial labels
    updateChordButtonLabels();
  }

  /**
   * Create a single chord button element
   */
  function createChordButton(chord, categoryName) {
    var MT = CA.MusicTheory;
    var useFlats = MT.shouldUseFlats(selectedRoot);
    var rootName = MT.getNoteName(selectedRoot, useFlats);

    var btn = document.createElement('button');
    btn.className = 'chord-btn';
    btn.setAttribute('data-chord-id', chord.id);
    btn.setAttribute('aria-label', chord.name + ' chord');

    var nameEl = document.createElement('div');
    nameEl.className = 'chord-name';
    nameEl.textContent = chord.name;
    btn.appendChild(nameEl);

    var symbolEl = document.createElement('div');
    symbolEl.className = 'chord-symbol';
    symbolEl.textContent = rootName + chord.symbol;
    btn.appendChild(symbolEl);

    var formulaEl = document.createElement('div');
    formulaEl.className = 'chord-formula';
    formulaEl.textContent = chord.formula;
    btn.appendChild(formulaEl);

    // Click handler: open modal
    btn.addEventListener('click', function() {
      CA.Modal.open(selectedRoot, chord);
    });

    // Store reference for search filtering
    allChordButtons.push({
      el: btn,
      chord: chord,
      category: categoryName,
      searchText: (chord.name + ' ' + chord.symbol + ' ' + chord.formula + ' ' + chord.id).toLowerCase()
    });

    return btn;
  }

  // ── Search / Filter ──────────────────────────────────────────────

  /**
   * Initialize search input with real-time filtering
   */
  function initSearch() {
    searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', function() {
      filterChords(searchInput.value.trim().toLowerCase());
    });

    // Keyboard shortcut: "/" or Ctrl+F to focus search
    document.addEventListener('keydown', function(e) {
      if (CA.Modal.isOpen()) return;

      if (e.key === '/' || (e.ctrlKey && e.key === 'f') || (e.metaKey && e.key === 'f')) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }

      // Escape to clear search
      if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        filterChords('');
        searchInput.blur();
      }
    });
  }

  /**
   * Filter chord buttons and categories based on search query
   */
  function filterChords(query) {
    var visibleCategories = {};

    allChordButtons.forEach(function(item) {
      var visible = !query || item.searchText.indexOf(query) !== -1;
      item.el.style.display = visible ? '' : 'none';
      if (visible) {
        visibleCategories[item.category] = true;
      }
    });

    // Show/hide entire category sections
    var sections = chordCategoriesContainer.querySelectorAll('.chord-category');
    sections.forEach(function(section) {
      var catName = section.getAttribute('data-category');
      section.style.display = visibleCategories[catName] ? '' : 'none';
    });

    // Show "no results" message
    var noResults = document.getElementById('no-results');
    var hasResults = Object.keys(visibleCategories).length > 0;
    if (noResults) {
      noResults.style.display = hasResults ? 'none' : 'block';
    }
  }

  // ── Public API ───────────────────────────────────────────────────

  CA.ChordBrowser = {
    init: function() {
      renderNoteSelector();
      renderChordCategories();
      initSearch();
    },
    getSelectedRoot: function() {
      return selectedRoot;
    },
    selectRoot: selectRoot,
  };

})();

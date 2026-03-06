/**
 * Progressions Store
 * 
 * Manages chord progression data with localStorage persistence.
 * Provides CRUD operations for progressions and their chords.
 * 
 * Data model:
 * {
 *   id: string,
 *   name: string,
 *   createdAt: number (timestamp),
 *   updatedAt: number (timestamp),
 *   chords: [ { rootIndex: number, chordId: string }, ... ]
 * }
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};
  var STORAGE_KEY = 'chord-chart-progressions';

  /**
   * Generate a unique ID for a new progression
   */
  function generateId() {
    return 'prog_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Read all progressions from localStorage
   */
  function readAll() {
    try {
      var data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to read progressions:', e);
      return [];
    }
  }

  /**
   * Write all progressions to localStorage
   */
  function writeAll(progressions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressions));
    } catch (e) {
      console.error('Failed to save progressions:', e);
    }
  }

  /**
   * Find a progression by ID
   */
  function findById(id) {
    var all = readAll();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  CA.ProgressionsStore = {

    /**
     * Get all saved progressions (newest first)
     */
    getAll: function() {
      return readAll();
    },

    /**
     * Create a new progression
     * @param {string} name - Progression name
     * @returns {object} The new progression
     */
    create: function(name) {
      var progressions = readAll();
      var prog = {
        id: generateId(),
        name: name.trim(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        chords: []
      };
      progressions.unshift(prog); // Add to beginning
      writeAll(progressions);
      return prog;
    },

    /**
     * Add a chord to a progression
     * @param {string} progressionId
     * @param {number} rootIndex - Root note pitch class (0-11)
     * @param {string} chordId - Chord type ID (e.g., 'maj7')
     * @returns {object|null} Updated progression
     */
    addChord: function(progressionId, rootIndex, chordId) {
      var progressions = readAll();
      for (var i = 0; i < progressions.length; i++) {
        if (progressions[i].id === progressionId) {
          progressions[i].chords.push({
            rootIndex: rootIndex,
            chordId: chordId
          });
          progressions[i].updatedAt = Date.now();
          writeAll(progressions);
          return progressions[i];
        }
      }
      return null;
    },

    /**
     * Remove a chord from a progression by index
     * @param {string} progressionId
     * @param {number} chordIndex
     */
    removeChord: function(progressionId, chordIndex) {
      var progressions = readAll();
      for (var i = 0; i < progressions.length; i++) {
        if (progressions[i].id === progressionId) {
          progressions[i].chords.splice(chordIndex, 1);
          progressions[i].updatedAt = Date.now();
          writeAll(progressions);
          return progressions[i];
        }
      }
      return null;
    },

    /**
     * Move a chord within a progression (reorder)
     * @param {string} progressionId
     * @param {number} fromIndex
     * @param {number} toIndex
     */
    moveChord: function(progressionId, fromIndex, toIndex) {
      var progressions = readAll();
      for (var i = 0; i < progressions.length; i++) {
        if (progressions[i].id === progressionId) {
          var chords = progressions[i].chords;
          if (fromIndex < 0 || fromIndex >= chords.length) return null;
          if (toIndex < 0 || toIndex >= chords.length) return null;
          var item = chords.splice(fromIndex, 1)[0];
          chords.splice(toIndex, 0, item);
          progressions[i].updatedAt = Date.now();
          writeAll(progressions);
          return progressions[i];
        }
      }
      return null;
    },

    /**
     * Rename a progression
     * @param {string} progressionId
     * @param {string} newName
     */
    rename: function(progressionId, newName) {
      var progressions = readAll();
      for (var i = 0; i < progressions.length; i++) {
        if (progressions[i].id === progressionId) {
          progressions[i].name = newName.trim();
          progressions[i].updatedAt = Date.now();
          writeAll(progressions);
          return progressions[i];
        }
      }
      return null;
    },

    /**
     * Delete a progression
     * @param {string} progressionId
     */
    delete: function(progressionId) {
      var progressions = readAll();
      var filtered = [];
      for (var i = 0; i < progressions.length; i++) {
        if (progressions[i].id !== progressionId) {
          filtered.push(progressions[i]);
        }
      }
      writeAll(filtered);
    },

    /**
     * Create a new progression and immediately add a chord to it
     * @param {string} name - Progression name
     * @param {number} rootIndex
     * @param {string} chordId
     * @returns {object} The new progression with the chord added
     */
    createWithChord: function(name, rootIndex, chordId) {
      var prog = this.create(name);
      return this.addChord(prog.id, rootIndex, chordId);
    }
  };

})();

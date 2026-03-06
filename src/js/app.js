/**
 * Chord Chart Player - Application Controller
 * 
 * Entry point that initializes all components and manages
 * the overall application lifecycle. Handles tab switching
 * between Chords and Progressions views, and provides a
 * toast notification system.
 */

(function() {
  'use strict';

  var CA = window.ChordApp = window.ChordApp || {};

  // ── Toast Notification System ──────────────────────────────────
  CA.Toast = {
    /**
     * Show a brief notification message
     * @param {string} message - Text to display
     * @param {string} [type='success'] - Toast type ('success' or 'error')
     */
    show: function(message, type) {
      var container = document.getElementById('toast-container');
      if (!container) return;

      var toast = document.createElement('div');
      toast.className = 'toast ' + (type || 'success');
      toast.textContent = message;
      container.appendChild(toast);

      // Trigger entrance animation
      requestAnimationFrame(function() {
        toast.classList.add('show');
      });

      // Auto-dismiss after 2.5 seconds
      setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
      }, 2500);
    }
  };

  // ── Tab Management ─────────────────────────────────────────────
  var activeTab = 'chords';

  function initTabs() {
    var tabButtons = document.querySelectorAll('.tab-btn');
    var tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tabName = btn.getAttribute('data-tab');
        if (tabName === activeTab) return;

        activeTab = tabName;

        // Update button states
        tabButtons.forEach(function(b) {
          b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
        });

        // Show/hide content
        tabContents.forEach(function(content) {
          var isActive = content.id === tabName + '-view';
          content.classList.toggle('active', isActive);
          content.style.display = isActive ? '' : 'none';
        });

        // Refresh progressions view when switching to it
        if (tabName === 'progressions') {
          CA.ProgressionsView.render();
        }
      });
    });
  }

  // ── App Initialization ─────────────────────────────────────────
  var App = {
    init: function() {
      // Initialize components in dependency order
      initTabs();
      CA.Modal.init();
      CA.ProgressionPicker.init();
      CA.ProgressionsView.init();
      CA.ChordBrowser.init();

      console.log(
        '%c🎹 Chord Chart Player Ready',
        'color: #58a6ff; font-size: 14px; font-weight: bold;'
      );
      console.log(
        '%cTip: Press "/" to search chords, Escape to close popups',
        'color: #8b949e; font-size: 12px;'
      );
    }
  };

  // Bootstrap when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      App.init();
    });
  } else {
    App.init();
  }

})();

/**
 * Chord Chart Player - Preload Script
 * 
 * Provides a secure bridge between the main process and renderer.
 * Uses contextBridge to expose only specific, safe APIs.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('appBridge', {
  // App metadata
  platform: process.platform,

  /**
   * Export binary data as a file via the system save dialog
   * @param {Uint8Array} data - Binary file contents
   * @param {string} suggestedName - Default filename for the save dialog
   * @returns {Promise<{success: boolean, filePath?: string, canceled?: boolean, error?: string}>}
   */
  exportMidi: (data, suggestedName) => {
    // Convert Uint8Array to regular Array for safe IPC transfer
    return ipcRenderer.invoke('export-midi', {
      data: Array.from(data),
      filename: suggestedName
    });
  }
});

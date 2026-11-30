/* Gestion de la sauvegarde locale des annonces. */
(function () {
  'use strict';
  const STORAGE_KEY = 'findit.announcements.v1';

  function readAnnouncements() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Impossible de lire les annonces sauvegardées :', error);
      return [];
    }
  }

  function saveAnnouncements(announcements) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(announcements));
      return true;
    } catch (error) {
      console.error('Impossible de sauvegarder les annonces :', error);
      return false;
    }
  }

  window.FindItStorage = { readAnnouncements, saveAnnouncements };
})();

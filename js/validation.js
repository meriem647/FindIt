/* Validation des données du formulaire. */
(function () {
  'use strict';
  const ALLOWED_TYPES = ['lost', 'found'];
  const ALLOWED_CATEGORIES = ['Électronique', 'Clés', 'Sacs', 'Documents', 'Vêtements', 'Accessoires', 'Autre'];

  function validateAnnouncement(data) {
    const errors = [];
    if (!data.title || data.title.trim().length < 2) errors.push('Le nom de l’objet doit contenir au moins 2 caractères.');
    if (data.title && data.title.length > 70) errors.push('Le nom ne doit pas dépasser 70 caractères.');
    if (!ALLOWED_TYPES.includes(data.type)) errors.push('Choisis un type d’annonce valide.');
    if (!ALLOWED_CATEGORIES.includes(data.category)) errors.push('Choisis une catégorie valide.');
    if (!data.description || data.description.trim().length < 5) errors.push('La description doit contenir au moins 5 caractères.');
    if (data.description && data.description.length > 500) errors.push('La description ne doit pas dépasser 500 caractères.');
    if (!data.location || data.location.trim().length < 2) errors.push('Le lieu doit contenir au moins 2 caractères.');
    if (data.location && data.location.length > 100) errors.push('Le lieu ne doit pas dépasser 100 caractères.');
    if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) errors.push('Choisis une date valide.');
    if (data.contact && data.contact.length > 100) errors.push('Le contact ne doit pas dépasser 100 caractères.');
    return errors;
  }

  window.FindItValidation = { validateAnnouncement };
})();

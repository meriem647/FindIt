/* Interface et fonctionnalités principales de FindIt. */
(function () {
  'use strict';
  const storage = window.FindItStorage;
  const validation = window.FindItValidation;
  const form = document.querySelector('#announcement-form');
  const list = document.querySelector('#announcement-list');
  const emptyState = document.querySelector('#empty-state');
  const message = document.querySelector('#form-message');
  const searchInput = document.querySelector('#search-input');
  const typeFilter = document.querySelector('#type-filter');
  const categoryFilter = document.querySelector('#category-filter');
  const statusFilter = document.querySelector('#status-filter');
  const submitButton = document.querySelector('#submit-button');
  const formHeading = document.querySelector('#form-heading');
  const cancelEditButton = document.querySelector('#cancel-edit-button');
  const idInput = document.querySelector('#announcement-id');
  const dateInput = document.querySelector('#date');
  let announcements = storage.readAnnouncements();

  const typeLabels = { lost: 'Objet perdu', found: 'Objet trouvé' };
  const statusLabels = { lost: 'Perdu', found: 'Trouvé', retrieved: 'Récupéré' };
  const icons = { 'Électronique': '🎧', 'Clés': '🔑', 'Sacs': '🎒', 'Documents': '📄', 'Vêtements': '🧥', 'Accessoires': '🕶️', 'Autre': '📦' };

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatDate(value) {
    const parsed = new Date(value + 'T12:00:00');
    return Number.isNaN(parsed.getTime()) ? value : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(parsed);
  }

  function persist() {
    const saved = storage.saveAnnouncements(announcements);
    if (!saved) showMessage('La sauvegarde a échoué. Vérifie l’espace disponible du navigateur.', 'error');
    return saved;
  }

  function updateStats() {
    document.querySelector('#total-count').textContent = announcements.length;
    document.querySelector('#lost-count').textContent = announcements.filter(item => item.status === 'lost').length;
    document.querySelector('#found-count').textContent = announcements.filter(item => item.status === 'found').length;
  }

  
  function normalizeText(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('fr')
      .trim();
  }

  function getFilteredAnnouncements() {
    const query = normalizeText(searchInput.value);
    const searchWords = query.split(/\s+/).filter(Boolean);

    return announcements.filter(item => {
      const searchable = normalizeText([
        item.title,
        item.description,
        item.location,
        item.category
      ].join(' '));

      const matchesSearch = searchWords.every(word =>
        searchable.includes(word)
      );

      return matchesSearch
        && (typeFilter.value === 'all' || item.type === typeFilter.value)
        && (categoryFilter.value === 'all' || item.category === categoryFilter.value)
        && (statusFilter.value === 'all' || item.status === statusFilter.value);
    }).sort((a, b) => b.createdAt - a.createdAt);
  }


  function createActionButton(label, title, className, handler) {
    const button = makeElement('button', 'icon-button ' + (className || ''), label);
    button.type = 'button';
    button.title = title;
    button.setAttribute('aria-label', title);
    button.addEventListener('click', handler);
    return button;
  }

  function renderCard(item) {
    const card = makeElement('article', 'announcement-card');
    const top = makeElement('div', 'card-top');
    top.append(makeElement('span', 'category-pill', (icons[item.category] || '📦') + ' ' + item.category));
    top.append(makeElement('span', 'type-pill ' + item.type, typeLabels[item.type]));
    card.append(top);
    card.append(makeElement('h3', '', item.title));
    card.append(makeElement('p', 'card-description', item.description));

    const meta = makeElement('div', 'card-meta');
    const location = makeElement('span', '', '📍 ' + item.location);
    const date = makeElement('span', '', '📅 ' + formatDate(item.date));
    meta.append(location, date);
    if (item.contact) meta.append(makeElement('span', '', '✉️ ' + item.contact));
    card.append(meta);

    const bottom = makeElement('div', 'card-bottom');
    bottom.append(makeElement('span', 'status-pill ' + item.status, statusLabels[item.status] || 'Perdu'));
    const actions = makeElement('div', 'card-actions');
    const statusButton = createActionButton(item.status === 'retrieved' ? '↶' : '✓', item.status === 'retrieved' ? 'Remettre comme non récupéré' : 'Marquer comme récupéré', '', () => toggleRetrieved(item.id));
    const editButton = createActionButton('✎', 'Modifier l’annonce', '', () => startEdit(item.id));
    const deleteButton = createActionButton('×', 'Supprimer l’annonce', 'delete', () => deleteAnnouncement(item.id));
    actions.append(statusButton, editButton, deleteButton);
    bottom.append(actions);
    card.append(bottom);
    return card;
  }

  function render() {
    const filtered = getFilteredAnnouncements();
    list.replaceChildren();
    filtered.forEach(item => list.append(renderCard(item)));
    emptyState.hidden = filtered.length !== 0;
    list.hidden = filtered.length === 0;
    updateStats();
  }

  function showMessage(text, kind) {
    message.textContent = text;
    message.className = 'form-message ' + kind;
    message.hidden = false;
  }

  function clearMessage() {
    message.textContent = '';
    message.hidden = true;
    message.className = 'form-message';
  }

  function resetForm() {
    form.reset();
    idInput.value = '';
    dateInput.value = new Date().toISOString().slice(0, 10);
    formHeading.textContent = 'Nouvelle annonce';
    submitButton.textContent = 'Publier l’annonce';
    cancelEditButton.hidden = true;
    clearMessage();
  }

  function getFormData() {
    return {
      title: document.querySelector('#title').value.trim(),
      type: document.querySelector('#type').value,
      category: document.querySelector('#category').value,
      description: document.querySelector('#description').value.trim(),
      location: document.querySelector('#location').value.trim(),
      date: dateInput.value,
      contact: document.querySelector('#contact').value.trim()
    };
  }

  function scrollToForm() {
    document.querySelector('#ajouter').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelector('#title').focus({ preventScroll: true });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearMessage();
    const data = getFormData();
    const errors = validation.validateAnnouncement(data);
    if (errors.length) {
      showMessage(errors.join(' '), 'error');
      return;
    }

    const existingId = idInput.value;
    if (existingId) {
      const index = announcements.findIndex(item => item.id === existingId);
      if (index === -1) {
        showMessage('Cette annonce n’existe plus. Actualise la liste et réessaie.', 'error');
        return;
      }
      announcements[index] = { ...announcements[index], ...data, updatedAt: Date.now() };
    } else {
      announcements.push({ id: makeId(), ...data, status: data.type, createdAt: Date.now(), updatedAt: Date.now() });
    }
    if (!persist()) return;
    resetForm();
    render();
    showMessage(existingId ? 'Annonce modifiée avec succès.' : 'Annonce publiée avec succès.', 'success');
    scrollToForm();
  });

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === 'function'
      ? window.crypto.randomUUID()
      : 'item-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function startEdit(id) {
    const item = announcements.find(entry => entry.id === id);
    if (!item) return;
    idInput.value = item.id;
    document.querySelector('#title').value = item.title;
    document.querySelector('#type').value = item.type;
    document.querySelector('#category').value = item.category;
    document.querySelector('#description').value = item.description;
    document.querySelector('#location').value = item.location;
    dateInput.value = item.date;
    document.querySelector('#contact').value = item.contact || '';
    formHeading.textContent = 'Modifier l’annonce';
    submitButton.textContent = 'Enregistrer les modifications';
    cancelEditButton.hidden = false;
    clearMessage();
    scrollToForm();
  }

  function deleteAnnouncement(id) {
    const item = announcements.find(entry => entry.id === id);
    if (!item || !window.confirm('Supprimer l’annonce « ' + item.title + ' » ? Cette action est irréversible.')) return;
    announcements = announcements.filter(entry => entry.id !== id);
    if (idInput.value === id) resetForm();
    if (persist()) render();
  }

  function toggleRetrieved(id) {
    const item = announcements.find(entry => entry.id === id);
    if (!item) return;
    item.status = item.status === 'retrieved' ? item.type : 'retrieved';
    item.updatedAt = Date.now();
    if (persist()) render();
  }

  [searchInput, typeFilter, categoryFilter, statusFilter].forEach(control => {
    control.addEventListener(control === searchInput ? 'input' : 'change', render);
  });
  document.querySelector('#show-form-button').addEventListener('click', () => { resetForm(); scrollToForm(); });
  document.querySelector('#empty-add-button').addEventListener('click', () => { resetForm(); scrollToForm(); });
  cancelEditButton.addEventListener('click', resetForm);

  // Données de démonstration uniquement au premier lancement.
  if (announcements.length === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    announcements = [
      { id: makeId(), title: 'Écouteurs sans fil blancs', type: 'lost', category: 'Électronique', description: 'Petits écouteurs blancs dans leur boîtier. Perdus après le cours du matin.', location: 'Bibliothèque universitaire', date: today, contact: '', status: 'lost', createdAt: Date.now() - 1000, updatedAt: Date.now() - 1000 },
      { id: makeId(), title: 'Trousseau de clés', type: 'found', category: 'Clés', description: 'Trousseau avec deux clés et un porte-clés bleu.', location: 'Près de la cafétéria', date: yesterday, contact: '', status: 'found', createdAt: Date.now() - 2000, updatedAt: Date.now() - 2000 },
      { id: makeId(), title: 'Sac à dos noir', type: 'lost', category: 'Sacs', description: 'Sac à dos noir avec un cahier à l’intérieur. Vérifiez bien le nom avant restitution.', location: 'Salle de cours B12', date: yesterday, contact: '', status: 'lost', createdAt: Date.now() - 3000, updatedAt: Date.now() - 3000 }
    ];
    persist();
  }
  resetForm();
  render();
})();

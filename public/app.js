const form = document.querySelector('#item-form');
const formTitle = document.querySelector('#form-title');
const formError = document.querySelector('#form-error');
const formSuccess = document.querySelector('#form-success');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');

const controls = document.querySelector('#controls');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');

const listMessage = document.querySelector('#list-message');
const listError = document.querySelector('#list-error');
const loading = document.querySelector('#loading');
const itemsContainer = document.querySelector('#items');
const itemCount = document.querySelector('#item-count');
const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');
const pageInfo = document.querySelector('#page-info');

const detailsDialog = document.querySelector('#details-dialog');
const detailsTitle = document.querySelector('#details-title');
const detailsList = document.querySelector('#details-list');

const bookForm = document.querySelector('#book-form');
const bookQuery = document.querySelector('#book-query');
const bookButton = document.querySelector('#book-button');
const bookError = document.querySelector('#book-error');
const bookResults = document.querySelector('#book-results');

const PAGE_LIMIT = 6;

let currentPage = 1;
// id of the item being edited, or null when the form creates a new item
let editingId = null;

function showMessage(element, text) {
  element.textContent = text;
  element.hidden = !text;
}

// Shows the server's message, plus every validation detail as a list item
function showError(element, err) {
  element.replaceChildren(err.message);
  if (err.details) {
    const list = document.createElement('ul');
    for (const detail of err.details) {
      const li = document.createElement('li');
      li.textContent = detail.message;
      list.append(li);
    }
    element.append(list);
  }
  element.hidden = false;
}

// One place for every API call: checks response.ok and never parses a 204 body
async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 204) return null;

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.message || data.error || `Request failed with status ${response.status}`);
    err.details = data.details;
    throw err;
  }
  return data;
}

function sendJson(url, method, body) {
  return request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function createButton(text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  if (className) button.className = className;
  button.addEventListener('click', onClick);
  return button;
}

// textContent, not innerHTML, to avoid HTML injection
function createCard(item) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h3');
  title.textContent = item.title;

  const place = document.createElement('p');
  place.textContent = `Found at: ${item.foundAt}`;

  const date = document.createElement('p');
  date.textContent = `Date found: ${item.dateFound}`;

  const meta = document.createElement('div');
  meta.className = 'meta';

  const category = document.createElement('span');
  category.className = 'badge category';
  category.textContent = item.category;

  const status = document.createElement('span');
  status.className = `badge ${item.claimed ? 'claimed' : 'open'}`;
  status.textContent = item.claimed ? 'Claimed' : 'Waiting for owner';

  meta.append(category, status);

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(
    createButton('Details', 'secondary', () => showDetails(item.id)),
    createButton('Edit', 'secondary', () => startEditing(item)),
  );
  if (!item.claimed) {
    actions.append(createButton('Mark as claimed', '', () => markAsClaimed(item)));
  }
  actions.append(createButton('Delete', 'danger', () => deleteItem(item)));

  card.append(title, place, date, meta, actions);
  return card;
}

function buildQuery() {
  const [sort, order] = sortSelect.value.split(':');
  const params = new URLSearchParams({ sort, order, page: currentPage, limit: PAGE_LIMIT });
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (categoryFilter.value) params.set('category', categoryFilter.value);
  return params.toString();
}

function renderItems(items, pagination) {
  itemsContainer.replaceChildren();
  itemCount.textContent = `(${pagination.totalItems})`;

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No items match your search.';
    itemsContainer.append(empty);
  } else {
    itemsContainer.append(...items.map(createCard));
  }

  pageInfo.textContent = `Page ${pagination.totalPages === 0 ? 0 : pagination.page} of ${pagination.totalPages}`;
  prevButton.disabled = pagination.page <= 1;
  nextButton.disabled = pagination.page >= pagination.totalPages;
}

async function loadItems() {
  loading.hidden = false;
  showMessage(listError, '');
  try {
    const { data, pagination } = await request(`/api/items?${buildQuery()}`);
    // e.g. after deleting the only item on the last page
    if (data.length === 0 && currentPage > 1 && currentPage > pagination.totalPages) {
      currentPage = Math.max(pagination.totalPages, 1);
      return loadItems();
    }
    renderItems(data, pagination);
  } catch (err) {
    showError(listError, err);
  } finally {
    loading.hidden = true;
  }
}

function createOption(value, name) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = name[0].toUpperCase() + name.slice(1);
  return option;
}

// Fills both dropdowns: the form sends the category id, the filter sends its name
async function loadCategories() {
  try {
    const categories = await request('/api/categories');
    form.categoryId.append(...categories.map(({ id, name }) => createOption(id, name)));
    categoryFilter.append(...categories.map(({ name }) => createOption(name, name)));
  } catch (err) {
    showError(formError, err);
  }
}

async function loadStats() {
  try {
    const stats = await request('/api/items/stats');
    document.querySelector('#stat-total').textContent = stats.total;
    document.querySelector('#stat-unclaimed').textContent = stats.unclaimed;
    document.querySelector('#stat-claimed').textContent = stats.claimed;
  } catch (err) {
    showError(listError, err);
  }
}

// Every change can affect the list and the numbers, so both are reloaded
function refresh() {
  return Promise.all([loadItems(), loadStats()]);
}

async function showDetails(id) {
  try {
    const item = await request(`/api/items/${encodeURIComponent(id)}`);
    detailsTitle.textContent = item.title;
    detailsList.replaceChildren();
    const rows = [
      ['ID', item.id],
      ['Category', item.category],
      ['Found at', item.foundAt],
      ['Date found', item.dateFound],
      ['Status', item.claimed ? 'Claimed' : 'Waiting for owner'],
    ];
    for (const [label, value] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      detailsList.append(dt, dd);
    }
    detailsDialog.showModal();
  } catch (err) {
    showError(listError, err);
  }
}

function startEditing(item) {
  editingId = item.id;
  form.elements.title.value = item.title;
  form.categoryId.value = item.categoryId;
  form.foundAt.value = item.foundAt;
  form.dateFound.value = item.dateFound;
  form.claimed.checked = item.claimed;
  formTitle.textContent = 'Edit item';
  submitButton.textContent = 'Save changes';
  cancelEditButton.hidden = false;
  showMessage(formError, '');
  showMessage(formSuccess, '');
  form.elements.title.focus();
}

function stopEditing() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'Report a found item';
  submitButton.textContent = 'Add item';
  cancelEditButton.hidden = true;
}

async function markAsClaimed(item) {
  showMessage(listMessage, '');
  try {
    await sendJson(`/api/items/${encodeURIComponent(item.id)}`, 'PATCH', { claimed: true });
    showMessage(listMessage, `"${item.title}" was marked as claimed.`);
    await refresh();
  } catch (err) {
    showError(listError, err);
  }
}

async function deleteItem(item) {
  if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
  showMessage(listMessage, '');
  try {
    await request(`/api/items/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
    if (editingId === item.id) stopEditing();
    showMessage(listMessage, `"${item.title}" was deleted.`);
    await refresh();
  } catch (err) {
    showError(listError, err);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage(formError, '');
  showMessage(formSuccess, '');

  const formData = new FormData(form);
  const item = {
    title: formData.get('title'),
    // an empty value is left out, so the server answers "Category is required"
    categoryId: Number(formData.get('categoryId')) || undefined,
    foundAt: formData.get('foundAt'),
    dateFound: formData.get('dateFound'),
    claimed: formData.get('claimed') === 'on',
  };

  submitButton.disabled = true;
  try {
    const saved = editingId
      ? await sendJson(`/api/items/${encodeURIComponent(editingId)}`, 'PUT', item)
      : await sendJson('/api/items', 'POST', item);
    showMessage(formSuccess, editingId ? `"${saved.title}" was updated.` : `"${saved.title}" was added.`);
    stopEditing();
    await refresh();
  } catch (err) {
    showError(formError, err);
  } finally {
    submitButton.disabled = false;
  }
});

cancelEditButton.addEventListener('click', () => {
  stopEditing();
  showMessage(formError, '');
});

// New search, filter or sorting starts again from page 1
function applyControls() {
  currentPage = 1;
  loadItems();
}

controls.addEventListener('submit', (event) => {
  event.preventDefault();
  applyControls();
});
categoryFilter.addEventListener('change', applyControls);
sortSelect.addEventListener('change', applyControls);

prevButton.addEventListener('click', () => {
  currentPage -= 1;
  loadItems();
});
nextButton.addEventListener('click', () => {
  currentPage += 1;
  loadItems();
});

// Our server asks Open Library, the browser never calls it directly
bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage(bookError, '');
  bookResults.replaceChildren();
  bookButton.disabled = true;
  try {
    const books = await request(`/api/external?query=${encodeURIComponent(bookQuery.value)}`);
    for (const book of books) {
      const li = document.createElement('li');
      li.textContent = `${book.title} by ${book.author} (${book.year ?? 'year unknown'})`;
      bookResults.append(li);
    }
  } catch (err) {
    showError(bookError, err);
  } finally {
    bookButton.disabled = false;
  }
});

// No future dates in the date picker
const today = new Date();
form.dateFound.max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

loadCategories();
refresh();

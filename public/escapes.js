const search = document.querySelector('#escape-search');
const month = document.querySelector('#escape-month');
const filterButton = document.querySelector('#escape-filters');
const filterSheet = document.querySelector('#escape-filter-sheet');
const mobileMonth = document.querySelector('#escape-mobile-month');
const detail = document.querySelector('#escape-detail');
const cards = [...document.querySelectorAll('.escape-card')];

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function applyFilters() {
  const query = normalize(search.value);
  let visible = 0;
  for (const card of cards) {
    const matchesMonth = !month.value || card.dataset.departure?.slice(5, 7) === month.value;
    card.hidden = !matchesMonth || !normalize(card.dataset.search).includes(query);
    if (!card.hidden) visible += 1;
  }
  document.querySelector('#escape-count').textContent = visible + (visible === 1 ? ' escape' : ' escapes');
  document.querySelector('#escape-empty').hidden = visible !== 0;
  filterButton.textContent = month.value ? 'Filters (1)' : 'Filters';
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  month.value = params.get('month') || '';
  applyFilters();
}

function updateFilters() {
  const url = new URL(location.href);
  for (const [key, value] of [['q', search.value.trim()], ['month', month.value]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
  applyFilters();
}

search.addEventListener('input', updateFilters);
month.addEventListener('change', updateFilters);
filterButton.addEventListener('click', () => {
  mobileMonth.value = month.value;
  filterSheet.returnValue = '';
  filterSheet.showModal();
});
filterSheet.addEventListener('close', () => {
  if (filterSheet.returnValue === 'apply') month.value = mobileMonth.value;
  if (filterSheet.returnValue === 'clear') month.value = '';
  updateFilters();
});

for (const card of cards) {
  card.querySelector('[data-view-escape]').addEventListener('click', () => {
    document.querySelector('#escape-detail-title').textContent = card.querySelector('h2').textContent;
    document.querySelector('#escape-detail-region').textContent = card.querySelector('.escape-region').textContent;
    for (const day of detail.querySelectorAll('details')) day.open = false;
    detail.showModal();
    detail.scrollTop = 0;
  });
}

addEventListener('popstate', restoreFilters);
restoreFilters();

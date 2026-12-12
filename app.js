let allData = { regions: [], places: [] };
let currentRegion = '';

const tabsEl = document.getElementById('region-tabs');
const gridEl = document.getElementById('places-grid');

async function init() {
  try {
    const res = await fetch('data/places.json');
    if (!res.ok) throw new Error('데이터를 불러오지 못했습니다.');
    allData = await res.json();
    currentRegion = allData.regions[0] || '';
    renderTabs();
    renderPlaces();
  } catch (err) {
    gridEl.innerHTML = `<div class="empty-state"><strong>데이터를 불러올 수 없어요</strong><span>${err.message}</span></div>`;
  }
}

function renderTabs() {
  tabsEl.innerHTML = '';
  allData.regions.forEach((region) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tab-btn${region === currentRegion ? ' active' : ''}`;
    btn.textContent = region;
    btn.addEventListener('click', () => {
      currentRegion = region;
      renderTabs();
      renderPlaces();
    });
    tabsEl.appendChild(btn);
  });
}

function renderPlaces() {
  const filtered = allData.places.filter((p) => p.region === currentRegion);
  gridEl.innerHTML = '';

  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state">
        <strong>${currentRegion} 장소가 아직 비어 있어요</strong>
        <span>곧 추천 여행지가 채워질 예정입니다.</span>
      </div>
    `;
    return;
  }

  filtered.forEach((place) => {
    const card = document.createElement('article');
    card.className = 'place-card';
    card.innerHTML = `
      <div class="card-top">
        <h2 class="place-name">${escapeHtml(place.name)}</h2>
        <span class="kind-badge">${escapeHtml(place.kind)}</span>
      </div>
      <p class="place-desc">${escapeHtml(place.desc)}</p>
      ${place.source ? `<a class="place-source" href="${escapeAttr(place.source)}" target="_blank" rel="noopener noreferrer">출처 보기 ↗</a>` : ''}
    `;
    gridEl.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

init();

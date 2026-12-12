let allData = { regions: [], places: [] };
let currentRegion = '';
let indoorOnly = false;

const tabsEl = document.getElementById('region-tabs');
const gridEl = document.getElementById('places-grid');
const indoorBtn = document.getElementById('indoor-toggle');

async function init() {
  if (indoorBtn) {
    indoorBtn.addEventListener('click', () => {
      indoorOnly = !indoorOnly;
      indoorBtn.classList.toggle('active', indoorOnly);
      indoorBtn.setAttribute('aria-pressed', String(indoorOnly));
      renderPlaces();
    });
  }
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
  const filtered = allData.places.filter((p) => {
    if (p.region !== currentRegion) return false;
    if (indoorOnly && !p.indoor) return false;
    return true;
  });
  gridEl.innerHTML = '';

  if (filtered.length === 0) {
    const emptyMsg = indoorOnly
      ? `${currentRegion}에 실내 장소가 아직 없어요`
      : `${currentRegion} 장소가 아직 비어 있어요`;
    gridEl.innerHTML = `
      <div class="empty-state">
        <strong>${escapeHtml(emptyMsg)}</strong>
        <span>${indoorOnly ? '실내만 필터를 끄면 전체 장소를 볼 수 있어요.' : '곧 추천 여행지가 채워질 예정입니다.'}</span>
      </div>
    `;
    return;
  }

  filtered.forEach((place) => {
    const card = document.createElement('article');
    card.className = 'place-card';
    card.innerHTML = `
      ${place.image ? `<img class="place-img" src="${escapeAttr(place.image)}" alt="${escapeAttr(place.name)}" loading="lazy">` : ''}
      <div class="card-body">
        <div class="card-top">
          <h2 class="place-name">${escapeHtml(place.name)}</h2>
          <div class="badges">
            ${place.indoor ? '<span class="indoor-badge">실내</span>' : ''}
            <span class="kind-badge">${escapeHtml(place.kind)}</span>
          </div>
        </div>
        <p class="place-desc">${escapeHtml(place.desc)}</p>
        ${place.source ? `<a class="place-source" href="${escapeAttr(place.source)}" target="_blank" rel="noopener noreferrer">출처 보기 ↗</a>` : ''}
      </div>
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

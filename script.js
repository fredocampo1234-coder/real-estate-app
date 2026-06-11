/* =============================================
   SUPABASE CONFIGURATION
   ============================================= */
const SUPABASE_URL     = 'https://lazaxrrmftfkqfhdwvvh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_40FEwkYn-TXuqLIWQwjGXg_7046Qy6_';

// Initialise the Supabase client (loaded via CDN as window.supabase)
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* =============================================
   DOM REFERENCES
   ============================================= */
const grid          = document.getElementById('properties-grid');
const loader        = document.getElementById('loader');
const errorMessage  = document.getElementById('error-message');
const errorText     = document.getElementById('error-text');
const propertyCount = document.getElementById('property-count');
const searchInput   = document.getElementById('search-input'); // NEW

/* =============================================
   DATA STORAGE
   ============================================= */
let allProperties = []; // NEW: Store all properties for filtering

/* =============================================
   LOAD PROPERTIES FROM SUPABASE
   ============================================= */
async function loadProperties() {
  // Reset UI to loading state
  showLoader();
  grid.innerHTML = '';

  try {
    const { data, error } = await db
      .from('properties')
      .select('*');

    if (error) throw error;

    hideLoader();
    allProperties = data; // NEW: Save data globally
    renderProperties(data);

  } catch (err) {
    hideLoader();
    showError(err.message || 'Something went wrong. Please try again.');
  }
}

/* =============================================
   SEARCH / FILTER (NEW)
   ============================================= */
searchInput.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();
  
  const filtered = allProperties.filter(p => {
    const developer = (p.developer || '').toLowerCase();
    const location  = (p.location || '').toLowerCase();
    const project   = (p.project || '').toLowerCase();
    const unitType  = (p.unit_type || '').toLowerCase();

    return (
      developer.includes(searchTerm) ||
      location.includes(searchTerm) ||
      project.includes(searchTerm) ||
      unitType.includes(searchTerm)
    );
  });

  renderProperties(filtered);
});

/* =============================================
   RENDER CARDS
   ============================================= */
function renderProperties(properties) {
  const count = properties.length;
  propertyCount.textContent = `${count} ${count === 1 ? 'property' : 'properties'}`;

  if (count === 0) {
    grid.innerHTML = '<p class="empty-state">No listings found matching your search.</p>';
    return;
  }

  grid.innerHTML = properties.map(buildCard).join('');
}

function buildCard(p) {
  const { developer, location, project, lot_area, floor_area, unit_type } = p;

  const badgeHtml = unit_type
    ? `<span class="unit-badge">${esc(unit_type)}</span>`
    : '';

  const developerHtml = developer
    ? `<p class="card-developer">${esc(developer)}</p>`
    : '';

  const locationHtml = location
    ? `<div class="card-location">
         <svg width="11" height="14" viewBox="0 0 11 14" fill="none"
              xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
           <path d="M5.5 0C3.02 0 1 2.02 1 4.5c0 3.38 4.5 9 4.5 9s4.5-5.62
                    4.5-9C10 2.02 7.98 0 5.5 0Zm0 6.25a1.75 1.75 0 1 1
                    0-3.5 1.75 1.75 0 0 1 0 3.5Z" fill="currentColor"/>
         </svg>
         <span>${esc(location)}</span>
       </div>`
    : '';

  return `
    <article class="property-card" tabindex="0">
      ${badgeHtml}
      <div class="card-body">
        ${developerHtml}
        <h2 class="card-project">${esc(project || 'Unnamed Property')}</h2>
        ${locationHtml}
      </div>
      <div class="card-footer">
        <div class="card-metric">
          <span class="metric-label">Lot Area</span>
          <span class="metric-value">${esc(lot_area) || '—'}</span>
        </div>
        <div class="metric-divider"></div>
        <div class="card-metric">
          <span class="metric-label">Floor Area</span>
          <span class="metric-value">${esc(floor_area) || '—'}</span>
        </div>
      </div>
    </article>
  `;
}

/* =============================================
   UI HELPERS
   ============================================= */
function showLoader() {
  loader.style.display        = 'flex';
  errorMessage.style.display  = 'none';
}

function hideLoader() {
  loader.style.display = 'none';
}

function showError(message) {
  errorText.textContent       = message;
  errorMessage.style.display  = 'flex';
  propertyCount.textContent   = '';
}

/**
 * Escapes a value for safe HTML insertion.
 * Prevents XSS if database content contains special characters.
 */
function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* =============================================
   INITIALISE
   ============================================= */
loadProperties();
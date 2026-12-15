import { escapeHtml, formatInr, renderResilientImg } from '../utils.js';

const CLUSTERS = ['All', 'Kanchipuram', 'Varanasi', 'Pochampally', 'Paithan', 'Chanderi', 'Patan'];
const LOOM_TYPES = ['All', 'Pit Loom', 'Jacquard', 'Throw-Shuttle'];

export function getFilteredSarees(state) {
  const { searchQuery, cluster, loomType, sortOrder } = state.marketplaceFilter;
  const q = searchQuery.trim().toLowerCase();

  const filtered = state.sarees.filter((saree) => {
    if (cluster !== 'All' && saree.cluster !== cluster) return false;
    if (loomType !== 'All' && saree.loomType !== loomType) return false;
    if (!q) return true;
    return (
      saree.title.toLowerCase().includes(q) ||
      saree.weaverName.toLowerCase().includes(q) ||
      saree.cluster.toLowerCase().includes(q) ||
      saree.village.toLowerCase().includes(q)
    );
  });

  if (sortOrder === 'price-asc') {
    return [...filtered].sort((a, b) => a.priceInr - b.priceInr);
  }
  if (sortOrder === 'price-desc') {
    return [...filtered].sort((a, b) => b.priceInr - a.priceInr);
  }
  return filtered;
}

export function renderSareeGridHtml(state) {
  const filteredSarees = getFilteredSarees(state);
  const { recentlyAddedId } = state.marketplaceFilter;

  if (filteredSarees.length === 0) {
    return `
      <div class="panel-low" style="padding: 48px 24px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px;">
        <span class="material-symbols-outlined icon-40 text-muted" aria-hidden="true">search_off</span>
        <h2 class="font-title-lg">No matching sarees found</h2>
        <p class="font-body-md text-muted">
          Try clearing your cluster or loom filter to view all direct weaver listings.
        </p>
      </div>
    `;
  }

  return `
    <div class="grid-3">
      ${filteredSarees
        .map((saree) => {
          const isAdded = recentlyAddedId === saree.id;
          const directShare = Math.round(saree.priceInr * 0.94);

          return `
            <article class="saree-card">
              <button
                type="button"
                class="saree-thumb-btn"
                data-inspect-saree="${escapeHtml(saree.id)}"
                aria-label="Inspect ${escapeHtml(saree.title)}"
              >
                ${renderResilientImg({
                  src: saree.imageUrl,
                  alt: saree.title,
                  className: 'saree-thumb-img',
                  fallbackLabel: saree.title,
                })}
              </button>

              <div class="saree-card-body">
                <div class="stack-sm">
                  <div class="font-label-md text-muted" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                    <span>${escapeHtml(saree.weaverName)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(saree.cluster)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(saree.loomId)}</span>
                  </div>
                  <h2 class="font-title-lg">${escapeHtml(saree.title)}</h2>
                  <p class="font-body-md text-muted line-clamp-2">${escapeHtml(saree.weaveDescription)}</p>
                </div>

                <div class="stack-sm" style="gap: 12px; padding-top: 12px; border-top: 1px solid var(--color-outline-variant);">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <span class="font-mono-md text-primary" style="font-size:18px;display:block;">
                        ${formatInr(saree.priceInr)}
                      </span>
                      <span class="font-label-md text-success tabular-nums">
                        94% (${formatInr(directShare)}) to weaver
                      </span>
                    </div>
                    <button
                      type="button"
                      class="link-btn"
                      data-inspect-saree="${escapeHtml(saree.id)}"
                    >
                      Inspect Weave
                    </button>
                  </div>

                  <button
                    type="button"
                    class="btn ${isAdded ? 'btn-success' : 'btn-secondary'}"
                    style="width:100%;"
                    data-add-to-bag="${escapeHtml(saree.id)}"
                  >
                    <span class="material-symbols-outlined icon-18" aria-hidden="true">
                      ${isAdded ? 'check' : 'add_shopping_cart'}
                    </span>
                    <span>${isAdded ? 'Added to Bag' : 'Add to Bag'}</span>
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderMarketplaceView(state) {
  const totalBagCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const { searchQuery, cluster, loomType, sortOrder } = state.marketplaceFilter;
  const filteredSarees = getFilteredSarees(state);
  const hasFilters = cluster !== 'All' || loomType !== 'All' || searchQuery.trim() !== '';

  return `
    <div class="container section-pad stack-lg">
      <!-- Marketplace Header -->
      <div class="section-header-row" style="padding-bottom: 24px; border-bottom: 1px solid var(--color-outline-variant);">
        <div class="stack-sm" style="max-width: 42rem;">
          <span class="font-label-md text-primary">Buyer Storefront · Verified Weaver Provenance</span>
          <h1 class="font-headline-lg">Direct-from-Loom Saree Marketplace</h1>
          <p class="font-body-lg text-muted">
            Click any saree to inspect warp &amp; weft weave texture at up to 3.5x zoom and trace
            the exact loom, cluster, and 94% direct weaver payout.
          </p>
        </div>

        <button type="button" class="btn btn-primary" data-open-bag="true">
          <span class="material-symbols-outlined icon-20" aria-hidden="true">shopping_bag</span>
          <span class="tabular-nums">Shopping Bag (${totalBagCount})</span>
        </button>
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="panel-low filter-toolbar">
        <div class="filter-top-row">
          <label class="search-wrap">
            <span class="material-symbols-outlined icon-20 search-icon" aria-hidden="true">search</span>
            <input
              type="search"
              id="marketplace-search-input"
              class="input search-input"
              value="${escapeHtml(searchQuery)}"
              placeholder="Search by weave, weaver name, or village cluster..."
            />
          </label>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <div class="segmented-group" role="group" aria-label="Filter by loom type">
              ${LOOM_TYPES.map(
                (loom) => `
                  <button
                    type="button"
                    class="seg-btn ${loomType === loom ? 'is-active' : ''}"
                    data-filter-loom="${escapeHtml(loom)}"
                  >
                    ${loom === 'All' ? 'All Looms' : escapeHtml(loom)}
                  </button>
                `,
              ).join('')}
            </div>

            <select id="marketplace-sort-select" aria-label="Sort sarees" class="select" style="width:auto;">
              <option value="featured" ${sortOrder === 'featured' ? 'selected' : ''}>Featured Weaves</option>
              <option value="price-asc" ${sortOrder === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${sortOrder === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
        </div>

        <div class="cluster-tabs" role="group" aria-label="Filter by weaving cluster">
          ${CLUSTERS.map(
            (c) => `
              <button
                type="button"
                class="cluster-tab ${cluster === c ? 'is-active' : ''}"
                data-filter-cluster="${escapeHtml(c)}"
              >
                ${c === 'All' ? 'All Clusters' : escapeHtml(c)}
              </button>
            `,
          ).join('')}
        </div>
      </div>

      <!-- Results Count -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;" class="font-body-md text-muted">
        <span id="marketplace-count-label" class="tabular-nums">
          Showing ${filteredSarees.length} verified handloom saree${filteredSarees.length === 1 ? '' : 's'}
        </span>
        ${
          hasFilters
            ? `<button type="button" class="link-btn" id="clear-marketplace-filters">Clear Filters</button>`
            : ''
        }
      </div>

      <div id="marketplace-grid-container">
        ${renderSareeGridHtml(state)}
      </div>
    </div>
  `;
}

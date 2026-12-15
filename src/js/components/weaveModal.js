import { escapeHtml, formatInr, renderResilientImg } from '../utils.js';

let modalZoom = 1;
let modalJustAdded = false;
let lastSareeId = null;

export function resetWeaveModalUi() {
  modalZoom = 1;
  modalJustAdded = false;
}

export function renderWeaveModal(rootEl, state) {
  const saree = state.sarees.find((s) => s.id === state.inspectedSareeId);
  if (!saree) {
    lastSareeId = null;
    rootEl.innerHTML = '';
    return;
  }

  if (lastSareeId !== saree.id) {
    lastSareeId = saree.id;
    modalZoom = 1;
    modalJustAdded = false;
  }

  const directPayout = Math.round(saree.priceInr * 0.94);
  const clusterDispatch = saree.priceInr - directPayout;

  rootEl.innerHTML = `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="weave-inspector-title"
      class="modal-backdrop"
      data-modal-backdrop="true"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="material-symbols-outlined icon-22 text-primary" aria-hidden="true">zoom_in</span>
            <h2 id="weave-inspector-title" class="font-title-lg truncate">
              Weave Texture &amp; Provenance Inspector
            </h2>
          </div>
          <button
            type="button"
            class="icon-btn"
            aria-label="Close weave inspector"
            data-close-modal="true"
          >
            <span class="material-symbols-outlined icon-20" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="modal-body-grid">
          <div class="zoom-pane">
            <div
              id="weave-zoom-viewport"
              class="zoom-viewport"
              style="cursor:${modalZoom === 1 ? 'zoom-in' : 'zoom-out'};"
            >
              <div
                id="weave-zoom-img-wrap"
                class="zoom-img-wrap"
                style="transform:scale(${modalZoom});transform-origin:50% 50%;"
              >
                ${renderResilientImg({
                  src: saree.imageUrl,
                  alt: saree.title,
                  className: 'zoom-img',
                  fallbackLabel: saree.title,
                })}
              </div>
              <span id="weave-zoom-caption" class="zoom-caption">
                ${
                  modalZoom === 1
                    ? 'Click or select zoom to inspect warp & weft'
                    : `Inspecting at ${modalZoom}x — move cursor to pan`
                }
              </span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span class="font-label-md text-muted">Fabric Magnification</span>
              <div class="segmented-group">
                ${[1, 2, 3.5]
                  .map(
                    (lvl) => `
                    <button
                      type="button"
                      class="seg-btn ${modalZoom === lvl ? 'is-active' : ''}"
                      style="${modalZoom === lvl ? 'background:var(--color-primary);color:var(--color-on-primary);' : ''}"
                      data-set-zoom="${lvl}"
                    >
                      ${lvl}x
                    </button>
                  `,
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div style="padding:24px;display:flex;flex-direction:column;justify-content:space-between;gap:20px;">
            <div class="stack-md">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                <span class="badge badge-success">
                  <span class="material-symbols-outlined icon-16" aria-hidden="true">verified</span>
                  <span>Verified Handloom Provenance</span>
                </span>
                <span class="font-mono-md text-primary" style="font-size:20px;">
                  ${formatInr(saree.priceInr)}
                </span>
              </div>

              <div>
                <h3 class="font-headline-md">${escapeHtml(saree.title)}</h3>
                <p class="font-body-md text-muted" style="margin-top:6px;">
                  ${escapeHtml(saree.weaveDescription)}
                </p>
              </div>

              <div class="grid-2" style="gap:12px;padding-top:12px;border-top:1px solid var(--color-outline-variant);">
                <div>
                  <span class="font-label-md text-muted" style="display:block;">Master Weaver</span>
                  <span class="font-title-md">${escapeHtml(saree.weaverName)}</span>
                </div>
                <div>
                  <span class="font-label-md text-muted" style="display:block;">Cluster &amp; Village</span>
                  <span class="font-title-md">${escapeHtml(saree.village)}</span>
                </div>
                <div>
                  <span class="font-label-md text-muted" style="display:block;">Loom Verified</span>
                  <span class="font-body-md">${escapeHtml(saree.loomId)} (${escapeHtml(saree.loomType)})</span>
                </div>
                <div>
                  <span class="font-label-md text-muted" style="display:block;">Weaving Duration</span>
                  <span class="font-body-md tabular-nums">
                    ${escapeHtml(saree.weavingDays)} days · ${escapeHtml(saree.dimensions)}
                  </span>
                </div>
                <div style="grid-column:1 / -1;">
                  <span class="font-label-md text-muted" style="display:block;">Yarn &amp; Zari Specification</span>
                  <span class="font-body-md">
                    ${escapeHtml(saree.warpWeftSpec)} · ${escapeHtml(saree.zariPurity)}
                  </span>
                </div>
              </div>

              <div class="panel-low stack-sm" style="gap:8px;">
                <span class="font-label-md text-primary">
                  Direct-to-Weaver Payout Transparency (Zero Middlemen)
                </span>
                <div style="display:flex;justify-content:space-between;gap:8px;" class="font-body-md">
                  <span>94% Directly to ${escapeHtml(saree.weaverName)}</span>
                  <span class="font-mono-md text-success">${formatInr(directPayout)}</span>
                </div>
                <div style="display:flex;justify-content:space-between;gap:8px;" class="font-body-md">
                  <span class="text-muted">6% Insured Cluster Pickup &amp; Logistics</span>
                  <span class="font-mono-md text-muted">${formatInr(clusterDispatch)}</span>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:12px;border-top:1px solid var(--color-outline-variant);">
              <button
                type="button"
                class="btn btn-secondary"
                style="flex:1;"
                data-modal-add-bag="${escapeHtml(saree.id)}"
              >
                <span class="material-symbols-outlined icon-20" aria-hidden="true">
                  ${modalJustAdded ? 'check' : 'add_shopping_cart'}
                </span>
                <span>${modalJustAdded ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>
              <button
                type="button"
                class="btn btn-primary"
                style="flex:1;"
                data-modal-buy-direct="${escapeHtml(saree.id)}"
              >
                <span class="material-symbols-outlined icon-20" aria-hidden="true">shopping_bag</span>
                <span>Buy Direct Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function bindWeaveModalEvents(rootEl, { getState, Actions }) {
  rootEl.addEventListener('mousemove', (e) => {
    const viewport = e.target.closest('#weave-zoom-viewport');
    if (!viewport || modalZoom === 1) return;
    const imgWrap = rootEl.querySelector('#weave-zoom-img-wrap');
    if (!imgWrap) return;
    const rect = viewport.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    imgWrap.style.transformOrigin = `${x}% ${y}%`;
  });

  rootEl.addEventListener('click', async (e) => {
    const backdrop = e.target.closest('[data-modal-backdrop="true"]');
    if (backdrop && e.target === backdrop) {
      Actions.closeWeaveInspector();
      return;
    }

    if (e.target.closest('[data-close-modal="true"]')) {
      Actions.closeWeaveInspector();
      return;
    }

    const zoomBtn = e.target.closest('[data-set-zoom]');
    if (zoomBtn) {
      modalZoom = Number(zoomBtn.getAttribute('data-set-zoom')) || 1;
      renderWeaveModal(rootEl, getState());
      return;
    }

    if (e.target.closest('#weave-zoom-viewport')) {
      modalZoom = modalZoom === 1 ? 2 : modalZoom === 2 ? 3.5 : 1;
      renderWeaveModal(rootEl, getState());
      return;
    }

    const addBtn = e.target.closest('[data-modal-add-bag]');
    if (addBtn) {
      const sareeId = addBtn.getAttribute('data-modal-add-bag');
      await Actions.addToCart(sareeId, false);
      modalJustAdded = true;
      renderWeaveModal(rootEl, getState());
      return;
    }

    const buyBtn = e.target.closest('[data-modal-buy-direct]');
    if (buyBtn) {
      const sareeId = buyBtn.getAttribute('data-modal-buy-direct');
      await Actions.addToCart(sareeId, false);
      Actions.closeWeaveInspector();
      Actions.setBagOpen(true);
    }
  });
}

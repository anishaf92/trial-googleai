import { bindBagDrawerEvents, renderBagDrawer } from './components/bagDrawer.js';
import { bindWeaveModalEvents, renderWeaveModal } from './components/weaveModal.js';
import { Actions, getState, initStore, subscribe } from './store.js';
import { renderHomeView } from './views/homeView.js';
import {
  getFilteredSarees,
  renderMarketplaceView,
  renderSareeGridHtml,
} from './views/marketplaceView.js';
import { renderTechnicianView } from './views/technicianView.js';
import { renderWeaverView } from './views/weaverView.js';

const mainEl = document.getElementById('app-view');
const modalRoot = document.getElementById('weave-modal-root');
const bagRoot = document.getElementById('bag-drawer-root');

const navBuyerBtn = document.getElementById('nav-btn-marketplace');
const navWeaverBtn = document.getElementById('nav-btn-weaver');
const navTechBtn = document.getElementById('nav-btn-technician');
const navBuyerLabel = document.getElementById('nav-buyer-label');
const navTechLabel = document.getElementById('nav-tech-label');
const mobileBagBtn = document.getElementById('mobile-bag-btn');
const mobileBagLabel = document.getElementById('mobile-bag-label');
const resetDemoBtn = document.getElementById('reset-demo-btn');

let lastRenderedRoute = null;

function updateHeaderState(state) {
  const totalBagCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const openSosCount = state.sosTickets.filter((t) => t.status === 'Searching').length;

  navBuyerBtn.classList.toggle('is-active', state.route === 'marketplace');
  navWeaverBtn.classList.toggle('is-active', state.route === 'weaver');
  navTechBtn.classList.toggle('is-active', state.route === 'technician');

  navBuyerLabel.textContent =
    totalBagCount > 0 ? `Shop Sarees (Buyer) · ${totalBagCount}` : 'Shop Sarees (Buyer)';
  navTechLabel.textContent =
    openSosCount > 0 ? `Join as Technician (${openSosCount})` : 'Join as Technician';

  if (totalBagCount > 0) {
    mobileBagBtn.hidden = false;
    mobileBagLabel.textContent = `Bag (${totalBagCount})`;
  } else {
    mobileBagBtn.hidden = true;
  }
}

function renderActiveView(state) {
  // Preserve search focus if user is actively typing in marketplace search
  const activeEl = document.activeElement;
  const isTypingMarketplaceSearch = activeEl && activeEl.id === 'marketplace-search-input';
  const selectionStart = isTypingMarketplaceSearch ? activeEl.selectionStart : null;

  if (isTypingMarketplaceSearch && lastRenderedRoute === 'marketplace' && state.route === 'marketplace') {
    const gridContainer = document.getElementById('marketplace-grid-container');
    const countLabel = document.getElementById('marketplace-count-label');
    if (gridContainer && countLabel) {
      const filtered = getFilteredSarees(state);
      countLabel.textContent = `Showing ${filtered.length} verified handloom saree${filtered.length === 1 ? '' : 's'}`;
      gridContainer.innerHTML = renderSareeGridHtml(state);
      return;
    }
  }

  lastRenderedRoute = state.route;

  if (state.route === 'home') {
    mainEl.innerHTML = renderHomeView(state);
  } else if (state.route === 'marketplace') {
    mainEl.innerHTML = renderMarketplaceView(state);
  } else if (state.route === 'weaver') {
    mainEl.innerHTML = renderWeaverView(state);
  } else if (state.route === 'technician') {
    mainEl.innerHTML = renderTechnicianView(state);
  }

  if (isTypingMarketplaceSearch) {
    const nextSearch = document.getElementById('marketplace-search-input');
    if (nextSearch) {
      nextSearch.focus();
      if (selectionStart !== null) {
        nextSearch.setSelectionRange(selectionStart, selectionStart);
      }
    }
  }
}

function renderApp(state) {
  updateHeaderState(state);
  renderActiveView(state);
  renderWeaveModal(modalRoot, state);
  renderBagDrawer(bagRoot, state);
}

// Header & Footer Events
document.querySelector('header').addEventListener('click', (e) => {
  const routeBtn = e.target.closest('[data-route-target]');
  if (routeBtn) {
    Actions.setRoute(routeBtn.getAttribute('data-route-target'));
    return;
  }
  if (e.target.closest('#mobile-bag-btn')) {
    Actions.setBagOpen(true);
  }
});

resetDemoBtn.addEventListener('click', () => {
  Actions.resetDemo();
});

// Delegated Events on Main View
mainEl.addEventListener('click', async (e) => {
  const routeBtn = e.target.closest('[data-route-target]');
  if (routeBtn) {
    Actions.setRoute(routeBtn.getAttribute('data-route-target'));
    return;
  }

  const inspectBtn = e.target.closest('[data-inspect-saree]');
  if (inspectBtn) {
    Actions.openWeaveInspector(inspectBtn.getAttribute('data-inspect-saree'));
    return;
  }

  const bagOpenBtn = e.target.closest('[data-open-bag="true"]');
  if (bagOpenBtn) {
    Actions.setBagOpen(true);
    return;
  }

  const addBagBtn = e.target.closest('[data-add-to-bag]');
  if (addBagBtn) {
    await Actions.addToCart(addBagBtn.getAttribute('data-add-to-bag'));
    return;
  }

  const clusterBtn = e.target.closest('[data-filter-cluster]');
  if (clusterBtn) {
    Actions.setMarketplaceFilter({ cluster: clusterBtn.getAttribute('data-filter-cluster') });
    return;
  }

  const loomBtn = e.target.closest('[data-filter-loom]');
  if (loomBtn) {
    Actions.setMarketplaceFilter({ loomType: loomBtn.getAttribute('data-filter-loom') });
    return;
  }

  if (e.target.closest('#clear-marketplace-filters')) {
    Actions.setMarketplaceFilter({ cluster: 'All', loomType: 'All', searchQuery: '' });
    return;
  }

  const faultBtn = e.target.closest('[data-select-fault]');
  if (faultBtn) {
    Actions.setWeaverUi({ selectedFault: faultBtn.getAttribute('data-select-fault') });
    return;
  }

  const cancelSosBtn = e.target.closest('[data-cancel-sos]');
  if (cancelSosBtn) {
    await Actions.cancelLoomSos(cancelSosBtn.getAttribute('data-cancel-sos'));
    return;
  }

  const reorderBtn = e.target.closest('[data-reorder-yarn]');
  if (reorderBtn) {
    await Actions.reorderYarn(reorderBtn.getAttribute('data-reorder-yarn'));
    return;
  }

  const readyOrderBtn = e.target.closest('[data-mark-order-ready]');
  if (readyOrderBtn) {
    await Actions.markOrderReady(readyOrderBtn.getAttribute('data-mark-order-ready'));
    return;
  }

  if (e.target.closest('#tech-duty-toggle')) {
    await Actions.setTechnicianOnDuty(!getState().technicianOnDuty);
    return;
  }

  if (e.target.closest('#tech-go-online-btn')) {
    await Actions.setTechnicianOnDuty(true);
    return;
  }

  const sosActionBtn = e.target.closest('[data-sos-action]');
  if (sosActionBtn) {
    const action = sosActionBtn.getAttribute('data-sos-action');
    const ticketId = sosActionBtn.getAttribute('data-sos-id');
    await Actions.updateSosStatus(ticketId, action);
  }
});

mainEl.addEventListener('input', (e) => {
  if (e.target.id === 'marketplace-search-input') {
    Actions.setMarketplaceFilter({ searchQuery: e.target.value });
    return;
  }

  if (e.target.id === 'sos-notes-input') {
    Actions.setWeaverUi({ sosNotes: e.target.value });
  }
});

mainEl.addEventListener('change', async (e) => {
  if (e.target.id === 'marketplace-sort-select') {
    Actions.setMarketplaceFilter({ sortOrder: e.target.value });
    return;
  }

  if (e.target.id === 'tech-cluster-select') {
    await Actions.setTechnicianCluster(e.target.value);
  }
});

mainEl.addEventListener('submit', async (e) => {
  if (e.target.id === 'book-sos-form') {
    e.preventDefault();
    const { selectedFault, sosNotes } = getState().weaverUi;
    await Actions.createLoomSos({ faultCategory: selectedFault, notes: sosNotes });
    return;
  }

  if (e.target.id === 'publish-saree-form') {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = String(formData.get('title') || '').trim();
    const priceInr = Number(formData.get('priceInr'));
    const cluster = String(formData.get('cluster') || 'Pochampally');
    const loomType = String(formData.get('loomType') || 'Pit Loom');
    const warpWeftSpec = String(formData.get('warpWeftSpec') || '').trim();
    const weaveDescription = String(formData.get('weaveDescription') || '').trim();

    if (!title || Number.isNaN(priceInr) || priceInr <= 0) return;

    await Actions.publishWeaverSaree({
      title,
      cluster,
      village: `Bhoodan ${cluster}`,
      loomId: 'Pit Loom #42',
      loomType,
      priceInr,
      weaveDescription:
        weaveDescription ||
        `Fresh off Pit Loom #42 in ${cluster}, handwoven with verified silk yarn and direct cluster provenance.`,
      warpWeftSpec: warpWeftSpec || 'Mulberry Silk Warp & Weft',
      zariPurity: 'Cluster Certified Tested Zari',
      weavingDays: 10,
    });
  }
});

// Keyboard Escape support for modal & drawer
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const current = getState();
  if (current.inspectedSareeId) {
    Actions.closeWeaveInspector();
  } else if (current.isBagOpen) {
    Actions.setBagOpen(false);
  }
});

bindWeaveModalEvents(modalRoot, { getState, Actions });
bindBagDrawerEvents(bagRoot, { getState, Actions });

subscribe(renderApp);
initStore();

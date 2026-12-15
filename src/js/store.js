import { VastraSetuApi } from './api.js';

const listeners = new Set();

let state = {
  route: 'home',
  inspectedSareeId: null,
  isBagOpen: false,
  confirmedOrder: null,
  sarees: [],
  cart: [],
  orders: [],
  yarnBundles: [],
  yarnOrders: [],
  sosTickets: [],
  technicianOnDuty: true,
  technicianCluster: 'Pochampally',
  // UI transient state
  marketplaceFilter: {
    searchQuery: '',
    cluster: 'All',
    loomType: 'All',
    sortOrder: 'featured',
    recentlyAddedId: null,
  },
  weaverUi: {
    selectedFault: 'Jacquard Card Jam',
    sosNotes: '',
    reorderedId: null,
    publishedBanner: null,
  },
};

function notify() {
  for (const listener of listeners) {
    listener(state);
  }
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

function setState(updater) {
  state = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
  notify();
}

export async function initStore() {
  const loaded = await VastraSetuApi.loadEcosystemState();
  setState((prev) => ({
    ...prev,
    ...loaded,
  }));
}

export const Actions = {
  setRoute(route) {
    setState({ route });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  openWeaveInspector(sareeId) {
    setState({ inspectedSareeId: sareeId });
  },

  closeWeaveInspector() {
    setState({ inspectedSareeId: null });
  },

  setBagOpen(isOpen) {
    setState((prev) => ({
      ...prev,
      isBagOpen: isOpen,
      confirmedOrder: isOpen ? prev.confirmedOrder : null,
    }));
  },

  setMarketplaceFilter(patch) {
    setState((prev) => ({
      ...prev,
      marketplaceFilter: { ...prev.marketplaceFilter, ...patch },
    }));
  },

  setWeaverUi(patch) {
    setState((prev) => ({
      ...prev,
      weaverUi: { ...prev.weaverUi, ...patch },
    }));
  },

  async addToCart(sareeId, showFeedback = true) {
    const existing = state.cart.find((item) => item.sareeId === sareeId);
    const nextCart = existing
      ? state.cart.map((item) =>
          item.sareeId === sareeId ? { ...item, quantity: item.quantity + 1 } : item,
        )
      : [...state.cart, { sareeId, quantity: 1 }];

    const nextState = { ...state, cart: nextCart, confirmedOrder: null };
    await VastraSetuApi.saveEcosystemSnapshot(nextState);
    setState((prev) => ({
      ...prev,
      cart: nextCart,
      confirmedOrder: null,
      marketplaceFilter: showFeedback
        ? { ...prev.marketplaceFilter, recentlyAddedId: sareeId }
        : prev.marketplaceFilter,
    }));

    if (showFeedback) {
      window.setTimeout(() => {
        if (state.marketplaceFilter.recentlyAddedId === sareeId) {
          setState((prev) => ({
            ...prev,
            marketplaceFilter: { ...prev.marketplaceFilter, recentlyAddedId: null },
          }));
        }
      }, 1400);
    }
  },

  async updateCartQuantity(sareeId, delta) {
    const nextCart = state.cart
      .map((item) =>
        item.sareeId === sareeId ? { ...item, quantity: item.quantity + delta } : item,
      )
      .filter((item) => item.quantity > 0);

    const nextState = { ...state, cart: nextCart };
    await VastraSetuApi.saveEcosystemSnapshot(nextState);
    setState({ cart: nextCart });
  },

  async removeFromCart(sareeId) {
    const nextCart = state.cart.filter((item) => item.sareeId !== sareeId);
    const nextState = { ...state, cart: nextCart };
    await VastraSetuApi.saveEcosystemSnapshot(nextState);
    setState({ cart: nextCart });
  },

  async placeDirectOrder(details) {
    const order = await VastraSetuApi.placeDirectOrder(details, state);
    setState((prev) => ({
      ...prev,
      cart: [],
      orders: [order, ...prev.orders],
      confirmedOrder: order,
    }));
    return order;
  },

  async markOrderReady(orderId) {
    const nextOrders = await VastraSetuApi.markOrderReady(orderId, state);
    setState({ orders: nextOrders });
  },

  async reorderYarn(bundleId) {
    const yarnOrder = await VastraSetuApi.reorderYarn(bundleId, state);
    setState((prev) => ({
      ...prev,
      yarnOrders: [yarnOrder, ...prev.yarnOrders],
      weaverUi: { ...prev.weaverUi, reorderedId: bundleId },
    }));

    window.setTimeout(() => {
      if (state.weaverUi.reorderedId === bundleId) {
        setState((prev) => ({
          ...prev,
          weaverUi: { ...prev.weaverUi, reorderedId: null },
        }));
      }
    }, 1800);
  },

  async createLoomSos({ faultCategory, notes }) {
    const ticket = await VastraSetuApi.createSosTicket({ faultCategory, notes }, state);
    setState((prev) => ({
      ...prev,
      sosTickets: [ticket, ...prev.sosTickets],
      weaverUi: { ...prev.weaverUi, sosNotes: '' },
    }));
  },

  async cancelLoomSos(ticketId) {
    const nextTickets = await VastraSetuApi.cancelSosTicket(ticketId, state);
    setState({ sosTickets: nextTickets });
  },

  async publishWeaverSaree(payload) {
    const created = await VastraSetuApi.createSareeListing(payload, state);
    setState((prev) => ({
      ...prev,
      sarees: [created, ...prev.sarees],
      weaverUi: { ...prev.weaverUi, publishedBanner: created.title },
    }));
  },

  async setTechnicianOnDuty(onDuty) {
    const nextState = { ...state, technicianOnDuty: onDuty };
    await VastraSetuApi.saveEcosystemSnapshot(nextState);
    setState({ technicianOnDuty: onDuty });
  },

  async setTechnicianCluster(cluster) {
    const nextState = { ...state, technicianCluster: cluster };
    await VastraSetuApi.saveEcosystemSnapshot(nextState);
    setState({ technicianCluster: cluster });
  },

  async updateSosStatus(ticketId, action) {
    const nextTickets = await VastraSetuApi.updateSosStatus(ticketId, action, state);
    setState({ sosTickets: nextTickets });
  },

  async resetDemo() {
    const reset = await VastraSetuApi.resetDemo();
    setState((prev) => ({
      ...prev,
      ...reset,
      confirmedOrder: null,
      inspectedSareeId: null,
      isBagOpen: false,
    }));
  },
};

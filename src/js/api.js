/**
 * VastraSetu Backend Integration Layer
 * --------------------------------------------------------------------------
 * Currently runs against localStorage for instant offline/demo operation.
 * To connect your real backend API later:
 *   1. Set API_CONFIG.useRemoteApi = true and API_CONFIG.baseUrl = 'https://your-api/v1'
 *   2. Implement/uncomment the fetch() calls in each method below.
 */

import {
  INITIAL_DIRECT_ORDERS,
  INITIAL_SAREES,
  INITIAL_SOS_TICKETS,
  INITIAL_YARN_BUNDLES,
  INITIAL_YARN_ORDERS,
} from './data.js';

export const API_CONFIG = {
  useRemoteApi: false,
  baseUrl: '/api',
  storageKey: 'vastrasetu_ecosystem_v1',
};

const DEFAULT_PERSISTED_STATE = {
  sarees: INITIAL_SAREES,
  cart: [],
  orders: INITIAL_DIRECT_ORDERS,
  yarnBundles: INITIAL_YARN_BUNDLES,
  yarnOrders: INITIAL_YARN_ORDERS,
  sosTickets: INITIAL_SOS_TICKETS,
  technicianOnDuty: true,
  technicianCluster: 'Pochampally',
};

function readLocalStore() {
  try {
    const raw = localStorage.getItem(API_CONFIG.storageKey);
    if (!raw) return structuredClone(DEFAULT_PERSISTED_STATE);
    const parsed = JSON.parse(raw);
    return {
      sarees: Array.isArray(parsed.sarees) && parsed.sarees.length > 0 ? parsed.sarees : structuredClone(INITIAL_SAREES),
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : structuredClone(INITIAL_DIRECT_ORDERS),
      yarnBundles: structuredClone(INITIAL_YARN_BUNDLES),
      yarnOrders: Array.isArray(parsed.yarnOrders) ? parsed.yarnOrders : structuredClone(INITIAL_YARN_ORDERS),
      sosTickets: Array.isArray(parsed.sosTickets) ? parsed.sosTickets : structuredClone(INITIAL_SOS_TICKETS),
      technicianOnDuty: typeof parsed.technicianOnDuty === 'boolean' ? parsed.technicianOnDuty : true,
      technicianCluster: parsed.technicianCluster || 'Pochampally',
    };
  } catch {
    return structuredClone(DEFAULT_PERSISTED_STATE);
  }
}

function writeLocalStore(data) {
  try {
    localStorage.setItem(API_CONFIG.storageKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

async function requestJson(endpoint, options = {}) {
  const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API error (${response.status}): ${response.statusText}`);
  }
  return response.json();
}

export const VastraSetuApi = {
  async loadEcosystemState() {
    if (API_CONFIG.useRemoteApi) {
      return requestJson('/ecosystem');
    }
    return readLocalStore();
  },

  async saveEcosystemSnapshot(snapshot) {
    if (!API_CONFIG.useRemoteApi) {
      writeLocalStore(snapshot);
    }
    return snapshot;
  },

  async createSareeListing(payload, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson('/sarees', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    const fallbackImages = {
      Pochampally: INITIAL_SAREES[2].imageUrl,
      Kanchipuram: INITIAL_SAREES[0].imageUrl,
      Varanasi: INITIAL_SAREES[1].imageUrl,
      Paithan: INITIAL_SAREES[3].imageUrl,
      Chanderi: INITIAL_SAREES[4].imageUrl,
      Patan: INITIAL_SAREES[5].imageUrl,
    };

    const newSaree = {
      id: `saree-${Date.now()}`,
      weaverName: 'Lakshmi Devi',
      imageUrl: fallbackImages[payload.cluster] || INITIAL_SAREES[2].imageUrl,
      dimensions: '6.2m incl. unstitched blouse piece',
      inStock: true,
      ...payload,
    };

    const nextSarees = [newSaree, ...currentState.sarees];
    writeLocalStore({ ...currentState, sarees: nextSarees });
    return newSaree;
  },

  async placeDirectOrder(orderPayload, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
    }

    const items = currentState.cart
      .map((cartItem) => {
        const saree = currentState.sarees.find((s) => s.id === cartItem.sareeId);
        if (!saree) return null;
        return {
          sareeId: saree.id,
          title: saree.title,
          weaverName: saree.weaverName,
          cluster: saree.cluster,
          priceInr: saree.priceInr,
          quantity: cartItem.quantity,
        };
      })
      .filter(Boolean);

    const totalInr = items.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);
    const weaverPayoutInr = Math.round(totalInr * 0.94);

    const order = {
      id: `ord-${Date.now()}`,
      orderNumber: `VS-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      ...orderPayload,
      items,
      totalInr,
      weaverPayoutInr,
      status: 'Confirmed',
      createdAt: 'Just now',
    };

    const nextOrders = [order, ...currentState.orders];
    writeLocalStore({ ...currentState, cart: [], orders: nextOrders });
    return order;
  },

  async markOrderReady(orderId, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson(`/orders/${encodeURIComponent(orderId)}/ready`, {
        method: 'PATCH',
      });
    }

    const nextOrders = currentState.orders.map((order) =>
      order.id === orderId ? { ...order, status: 'Ready for Cluster Pickup' } : order,
    );
    writeLocalStore({ ...currentState, orders: nextOrders });
    return nextOrders;
  },

  async reorderYarn(bundleId, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson('/yarn-orders', {
        method: 'POST',
        body: JSON.stringify({ bundleId }),
      });
    }

    const bundle =
      currentState.yarnBundles.find((b) => b.id === bundleId) || currentState.yarnBundles[0];
    const yarnOrder = {
      id: `yo-${Date.now()}`,
      bundleId: bundle.id,
      bundleName: bundle.name,
      priceInr: bundle.priceInr,
      orderedAt: 'Just now',
      status: 'Dispatched from Co-op',
    };

    const nextYarnOrders = [yarnOrder, ...currentState.yarnOrders];
    writeLocalStore({ ...currentState, yarnOrders: nextYarnOrders });
    return yarnOrder;
  },

  async createSosTicket({ faultCategory, notes }, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson('/sos-tickets', {
        method: 'POST',
        body: JSON.stringify({ faultCategory, notes }),
      });
    }

    const feeMap = {
      'Jacquard Card Jam': 650,
      'Shuttle & Pit Loom Break': 550,
      'Warp Tension / Reed Alignment': 550,
      'Bobbin Winder Motor Fault': 700,
    };

    const ticket = {
      id: `sos-${Date.now()}`,
      ticketCode: `SOS-${Math.floor(450 + Math.random() * 500)}`,
      weaverName: 'Lakshmi Devi',
      cluster: 'Pochampally',
      village: 'Bhoodan Pochampally',
      loomId: 'Pit Loom #42',
      faultCategory,
      notes: (notes || '').trim() || 'Requested urgent loom inspection at weaver shed.',
      distanceKm: 1.8,
      serviceFeeInr: feeMap[faultCategory] || 600,
      etaMinutes: 14,
      status: 'Searching',
      createdAt: 'Just now',
    };

    const nextTickets = [ticket, ...currentState.sosTickets];
    writeLocalStore({ ...currentState, sosTickets: nextTickets });
    return ticket;
  },

  async cancelSosTicket(ticketId, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson(`/sos-tickets/${encodeURIComponent(ticketId)}`, {
        method: 'DELETE',
      });
    }

    const nextTickets = currentState.sosTickets.filter((t) => t.id !== ticketId);
    writeLocalStore({ ...currentState, sosTickets: nextTickets });
    return nextTickets;
  },

  async updateSosStatus(ticketId, action, currentState) {
    if (API_CONFIG.useRemoteApi) {
      return requestJson(`/sos-tickets/${encodeURIComponent(ticketId)}/${action}`, {
        method: 'PATCH',
      });
    }

    const nextTickets = currentState.sosTickets.map((t) => {
      if (t.id !== ticketId) return t;
      if (action === 'accept') {
        return { ...t, status: 'Assigned', technicianName: 'Karthik M.', etaMinutes: 11 };
      }
      if (action === 'arrive') {
        return { ...t, status: 'On Site', etaMinutes: 0 };
      }
      if (action === 'complete') {
        return {
          ...t,
          status: 'Completed',
          completedAt: 'Just now',
          upiRef: `UPI-${Math.floor(1000000000 + Math.random() * 8999999999)}`,
        };
      }
      return t;
    });

    writeLocalStore({ ...currentState, sosTickets: nextTickets });
    return nextTickets;
  },

  async resetDemo() {
    localStorage.removeItem(API_CONFIG.storageKey);
    return structuredClone(DEFAULT_PERSISTED_STATE);
  },
};

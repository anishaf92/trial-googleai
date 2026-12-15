import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_DIRECT_ORDERS,
  INITIAL_SAREES,
  INITIAL_SOS_TICKETS,
  INITIAL_YARN_BUNDLES,
  INITIAL_YARN_ORDERS,
} from '../data/initialData';
import type {
  AppRoute,
  CartItem,
  ClusterName,
  DirectOrder,
  LoomSosTicket,
  LoomType,
  SareeProduct,
  SosFaultCategory,
  YarnBundle,
  YarnOrder,
} from '../types/ecosystem';

interface EcosystemState {
  sarees: SareeProduct[];
  cart: CartItem[];
  orders: DirectOrder[];
  yarnBundles: YarnBundle[];
  yarnOrders: YarnOrder[];
  sosTickets: LoomSosTicket[];
  technicianOnDuty: boolean;
  technicianCluster: ClusterName;
}

const STORAGE_KEY = 'vastrasetu_ecosystem_v1';

const DEFAULT_STATE: EcosystemState = {
  sarees: INITIAL_SAREES,
  cart: [],
  orders: INITIAL_DIRECT_ORDERS,
  yarnBundles: INITIAL_YARN_BUNDLES,
  yarnOrders: INITIAL_YARN_ORDERS,
  sosTickets: INITIAL_SOS_TICKETS,
  technicianOnDuty: true,
  technicianCluster: 'Pochampally',
};

interface EcosystemContextValue extends EcosystemState {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  inspectedSareeId: string | null;
  setInspectedSareeId: (id: string | null) => void;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  addToCart: (sareeId: string) => void;
  updateCartQuantity: (sareeId: string, delta: number) => void;
  removeFromCart: (sareeId: string) => void;
  placeDirectOrder: (details: {
    buyerName: string;
    buyerPhone: string;
    deliveryAddress: string;
    pinCode: string;
    paymentMode: 'UPI Direct' | 'Cash on Delivery';
  }) => DirectOrder;
  markOrderReady: (orderId: string) => void;
  reorderYarn: (bundleId: string) => YarnOrder;
  createLoomSos: (payload: {
    faultCategory: SosFaultCategory;
    notes: string;
  }) => LoomSosTicket;
  cancelLoomSos: (ticketId: string) => void;
  publishWeaverSaree: (payload: {
    title: string;
    cluster: ClusterName;
    village: string;
    loomId: string;
    loomType: LoomType;
    priceInr: number;
    weaveDescription: string;
    warpWeftSpec: string;
    zariPurity: string;
    weavingDays: number;
  }) => SareeProduct;
  setTechnicianOnDuty: (onDuty: boolean) => void;
  setTechnicianCluster: (cluster: ClusterName) => void;
  acceptSosJob: (ticketId: string) => void;
  markTechnicianArrived: (ticketId: string) => void;
  completeSosJob: (ticketId: string) => void;
  resetDemoState: () => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

function loadStoredState(): EcosystemState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<EcosystemState>;
    return {
      sarees: Array.isArray(parsed.sarees) && parsed.sarees.length > 0 ? parsed.sarees : DEFAULT_STATE.sarees,
      cart: Array.isArray(parsed.cart) ? parsed.cart : DEFAULT_STATE.cart,
      orders: Array.isArray(parsed.orders) ? parsed.orders : DEFAULT_STATE.orders,
      yarnBundles: INITIAL_YARN_BUNDLES,
      yarnOrders: Array.isArray(parsed.yarnOrders) ? parsed.yarnOrders : DEFAULT_STATE.yarnOrders,
      sosTickets: Array.isArray(parsed.sosTickets) ? parsed.sosTickets : DEFAULT_STATE.sosTickets,
      technicianOnDuty:
        typeof parsed.technicianOnDuty === 'boolean'
          ? parsed.technicianOnDuty
          : DEFAULT_STATE.technicianOnDuty,
      technicianCluster: parsed.technicianCluster || DEFAULT_STATE.technicianCluster,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EcosystemState>(loadStoredState);
  const [route, setRouteState] = useState<AppRoute>('home');
  const [inspectedSareeId, setInspectedSareeId] = useState<string | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setRoute = (nextRoute: AppRoute) => {
    setRouteState(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (sareeId: string) => {
    setState((prev) => {
      const existing = prev.cart.find((item) => item.sareeId === sareeId);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.sareeId === sareeId ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }
      return {
        ...prev,
        cart: [...prev.cart, { sareeId, quantity: 1 }],
      };
    });
  };

  const updateCartQuantity = (sareeId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) =>
          item.sareeId === sareeId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    }));
  };

  const removeFromCart = (sareeId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.sareeId !== sareeId),
    }));
  };

  const placeDirectOrder: EcosystemContextValue['placeDirectOrder'] = (details) => {
    const items = state.cart
      .map((cartItem) => {
        const saree = state.sarees.find((s) => s.id === cartItem.sareeId);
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
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const totalInr = items.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);
    const weaverPayoutInr = Math.round(totalInr * 0.94);

    const order: DirectOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `VS-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      ...details,
      items,
      totalInr,
      weaverPayoutInr,
      status: 'Confirmed',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      cart: [],
      orders: [order, ...prev.orders],
    }));

    return order;
  };

  const markOrderReady = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId ? { ...order, status: 'Ready for Cluster Pickup' } : order,
      ),
    }));
  };

  const reorderYarn = (bundleId: string): YarnOrder => {
    const bundle = state.yarnBundles.find((b) => b.id === bundleId) || state.yarnBundles[0];
    const order: YarnOrder = {
      id: `yo-${Date.now()}`,
      bundleId: bundle.id,
      bundleName: bundle.name,
      priceInr: bundle.priceInr,
      orderedAt: 'Just now',
      status: 'Dispatched from Co-op',
    };

    setState((prev) => ({
      ...prev,
      yarnOrders: [order, ...prev.yarnOrders],
    }));

    return order;
  };

  const createLoomSos: EcosystemContextValue['createLoomSos'] = ({ faultCategory, notes }) => {
    const feeMap: Record<SosFaultCategory, number> = {
      'Jacquard Card Jam': 650,
      'Shuttle & Pit Loom Break': 550,
      'Warp Tension / Reed Alignment': 550,
      'Bobbin Winder Motor Fault': 700,
    };

    const ticket: LoomSosTicket = {
      id: `sos-${Date.now()}`,
      ticketCode: `SOS-${Math.floor(450 + Math.random() * 500)}`,
      weaverName: 'Lakshmi Devi',
      cluster: 'Pochampally',
      village: 'Bhoodan Pochampally',
      loomId: 'Pit Loom #42',
      faultCategory,
      notes: notes.trim() || 'Requested urgent loom inspection at weaver shed.',
      distanceKm: 1.8,
      serviceFeeInr: feeMap[faultCategory],
      etaMinutes: 14,
      status: 'Searching',
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      sosTickets: [ticket, ...prev.sosTickets],
    }));

    return ticket;
  };

  const cancelLoomSos = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      sosTickets: prev.sosTickets.filter((t) => t.id !== ticketId),
    }));
  };

  const publishWeaverSaree: EcosystemContextValue['publishWeaverSaree'] = (payload) => {
    const fallbackImages: Record<ClusterName, string> = {
      Pochampally: INITIAL_SAREES[2].imageUrl,
      Kanchipuram: INITIAL_SAREES[0].imageUrl,
      Varanasi: INITIAL_SAREES[1].imageUrl,
      Paithan: INITIAL_SAREES[3].imageUrl,
      Chanderi: INITIAL_SAREES[4].imageUrl,
      Patan: INITIAL_SAREES[5].imageUrl,
    };

    const newSaree: SareeProduct = {
      id: `saree-${Date.now()}`,
      weaverName: 'Lakshmi Devi',
      imageUrl: fallbackImages[payload.cluster] || INITIAL_SAREES[2].imageUrl,
      dimensions: '6.2m incl. unstitched blouse piece',
      inStock: true,
      ...payload,
    };

    setState((prev) => ({
      ...prev,
      sarees: [newSaree, ...prev.sarees],
    }));

    return newSaree;
  };

  const setTechnicianOnDuty = (onDuty: boolean) => {
    setState((prev) => ({ ...prev, technicianOnDuty: onDuty }));
  };

  const setTechnicianCluster = (cluster: ClusterName) => {
    setState((prev) => ({ ...prev, technicianCluster: cluster }));
  };

  const acceptSosJob = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      sosTickets: prev.sosTickets.map((t) =>
        t.id === ticketId
          ? { ...t, status: 'Assigned', technicianName: 'Karthik M.', etaMinutes: 11 }
          : t,
      ),
    }));
  };

  const markTechnicianArrived = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      sosTickets: prev.sosTickets.map((t) =>
        t.id === ticketId ? { ...t, status: 'On Site', etaMinutes: 0 } : t,
      ),
    }));
  };

  const completeSosJob = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      sosTickets: prev.sosTickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'Completed',
              completedAt: 'Just now',
              upiRef: `UPI-${Math.floor(1000000000 + Math.random() * 8999999999)}`,
            }
          : t,
      ),
    }));
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  const value = useMemo<EcosystemContextValue>(
    () => ({
      ...state,
      route,
      setRoute,
      inspectedSareeId,
      setInspectedSareeId,
      isBagOpen,
      setIsBagOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      placeDirectOrder,
      markOrderReady,
      reorderYarn,
      createLoomSos,
      cancelLoomSos,
      publishWeaverSaree,
      setTechnicianOnDuty,
      setTechnicianCluster,
      acceptSosJob,
      markTechnicianArrived,
      completeSosJob,
      resetDemoState,
    }),
    [state, route, inspectedSareeId, isBagOpen],
  );

  return <EcosystemContext.Provider value={value}>{children}</EcosystemContext.Provider>;
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) {
    throw new Error('useEcosystem must be used inside EcosystemProvider');
  }
  return ctx;
}

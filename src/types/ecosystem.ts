export type AppRoute = 'home' | 'marketplace' | 'weaver' | 'technician';

export type ClusterName =
  | 'Kanchipuram'
  | 'Varanasi'
  | 'Pochampally'
  | 'Paithan'
  | 'Chanderi'
  | 'Patan';

export type LoomType = 'Pit Loom' | 'Jacquard' | 'Throw-Shuttle';

export interface SareeProduct {
  id: string;
  title: string;
  weaverName: string;
  cluster: ClusterName;
  village: string;
  loomId: string;
  loomType: LoomType;
  priceInr: number;
  imageUrl: string;
  weaveDescription: string;
  warpWeftSpec: string;
  zariPurity: string;
  weavingDays: number;
  dimensions: string;
  inStock: boolean;
  featuredOnHome?: boolean;
}

export interface CartItem {
  sareeId: string;
  quantity: number;
}

export interface DirectOrder {
  id: string;
  orderNumber: string;
  buyerName: string;
  buyerPhone: string;
  deliveryAddress: string;
  pinCode: string;
  paymentMode: 'UPI Direct' | 'Cash on Delivery';
  items: {
    sareeId: string;
    title: string;
    weaverName: string;
    cluster: ClusterName;
    priceInr: number;
    quantity: number;
  }[];
  totalInr: number;
  weaverPayoutInr: number;
  status: 'Confirmed' | 'Ready for Cluster Pickup' | 'In Transit';
  createdAt: string;
}

export interface YarnBundle {
  id: string;
  name: string;
  type: 'Pavu (Warp)' | 'Pakka (Weft)' | 'Zari & Dye';
  unitWeight: string;
  priceInr: number;
  supplierCluster: string;
  deliveryEta: string;
  inStock: boolean;
}

export interface YarnOrder {
  id: string;
  bundleId: string;
  bundleName: string;
  priceInr: number;
  orderedAt: string;
  status: 'Dispatched from Co-op' | 'Delivered';
}

export type SosFaultCategory =
  | 'Jacquard Card Jam'
  | 'Shuttle & Pit Loom Break'
  | 'Warp Tension / Reed Alignment'
  | 'Bobbin Winder Motor Fault';

export type SosStatus = 'Searching' | 'Assigned' | 'On Site' | 'Completed';

export interface LoomSosTicket {
  id: string;
  ticketCode: string;
  weaverName: string;
  cluster: ClusterName;
  village: string;
  loomId: string;
  faultCategory: SosFaultCategory;
  notes: string;
  distanceKm: number;
  serviceFeeInr: number;
  etaMinutes: number;
  status: SosStatus;
  technicianName?: string;
  createdAt: string;
  completedAt?: string;
  upiRef?: string;
}

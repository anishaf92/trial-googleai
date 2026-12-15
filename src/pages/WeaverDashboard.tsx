import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useEcosystem } from '../context/EcosystemContext';
import { WEAVER_AVATAR_LAKSHMI } from '../data/initialData';
import type { ClusterName, LoomType, SosFaultCategory } from '../types/ecosystem';

const FAULT_CATEGORIES: { label: SosFaultCategory; fee: number; icon: string }[] = [
  { label: 'Jacquard Card Jam', fee: 650, icon: 'precision_manufacturing' },
  { label: 'Shuttle & Pit Loom Break', fee: 550, icon: 'handyman' },
  { label: 'Warp Tension / Reed Alignment', fee: 550, icon: 'straighten' },
  { label: 'Bobbin Winder Motor Fault', fee: 700, icon: 'electric_bolt' },
];

export function WeaverDashboard() {
  const {
    yarnBundles,
    yarnOrders,
    reorderYarn,
    sosTickets,
    createLoomSos,
    cancelLoomSos,
    orders,
    markOrderReady,
    publishWeaverSaree,
    setRoute,
  } = useEcosystem();

  const [selectedFault, setSelectedFault] = useState<SosFaultCategory>('Jacquard Card Jam');
  const [sosNotes, setSosNotes] = useState('');
  const [reorderedId, setReorderedId] = useState<string | null>(null);

  // List new saree state
  const [sareeTitle, setSareeTitle] = useState('');
  const [sareeCluster, setSareeCluster] = useState<ClusterName>('Pochampally');
  const [sareeLoomType, setSareeLoomType] = useState<LoomType>('Pit Loom');
  const [sareePrice, setSareePrice] = useState('7400');
  const [sareeSpec, setSareeSpec] = useState('2-Ply Mulberry Silk · Hand-spun Zari');
  const [sareeDesc, setSareeDesc] = useState('');
  const [publishedBanner, setPublishedBanner] = useState<string | null>(null);

  const activeSos = sosTickets.find(
    (t) =>
      t.weaverName === 'Lakshmi Devi' &&
      (t.status === 'Searching' || t.status === 'Assigned' || t.status === 'On Site'),
  );

  const pendingOrdersCount = orders.filter((o) => o.status === 'Confirmed').length;
  const totalDirectEarnings =
    32525 + orders.reduce((sum, o) => sum + o.weaverPayoutInr, 0);

  const handleYarnReorder = (bundleId: string) => {
    reorderYarn(bundleId);
    setReorderedId(bundleId);
    window.setTimeout(() => {
      setReorderedId((prev) => (prev === bundleId ? null : prev));
    }, 1800);
  };

  const handleBookSos = (e: React.FormEvent) => {
    e.preventDefault();
    createLoomSos({ faultCategory: selectedFault, notes: sosNotes });
    setSosNotes('');
  };

  const handlePublishSaree = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(sareePrice);
    if (!sareeTitle.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return;

    const created = publishWeaverSaree({
      title: sareeTitle.trim(),
      cluster: sareeCluster,
      village: `Bhoodan ${sareeCluster}`,
      loomId: 'Pit Loom #42',
      loomType: sareeLoomType,
      priceInr: numericPrice,
      weaveDescription:
        sareeDesc.trim() ||
        `Fresh off Pit Loom #42 in ${sareeCluster}, handwoven with verified silk yarn and direct cluster provenance.`,
      warpWeftSpec: sareeSpec.trim() || 'Mulberry Silk Warp & Weft',
      zariPurity: 'Cluster Certified Tested Zari',
      weavingDays: 10,
    });

    setPublishedBanner(created.title);
    setSareeTitle('');
    setSareeDesc('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-8">
      {/* Weaver Header & Summary */}
      <section className="p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <ResilientImage
            src={WEAVER_AVATAR_LAKSHMI}
            alt="Lakshmi Devi"
            className="w-16 h-16 rounded-full object-cover border border-light-outline-variant shrink-0"
            fallbackLabel="LD"
          />
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-light-secondary">
              Weaver Hub · Direct Co-op Member
            </span>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-light-on-surface leading-tight">
              Lakshmi Devi — Pit Loom #42
            </h1>
            <span className="font-body-md text-light-on-surface-variant">
              Bhoodan Pochampally Cluster · Verified Silk &amp; Double Ikat Artisan
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-light-outline-variant">
          <div className="flex flex-col">
            <span className="font-headline-md text-light-primary tabular-nums">
              ₹{totalDirectEarnings.toLocaleString('en-IN')}
            </span>
            <span className="font-body-md text-light-on-surface-variant">Direct Payouts</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-md text-light-secondary tabular-nums">
              {pendingOrdersCount}
            </span>
            <span className="font-body-md text-light-on-surface-variant">Orders to Pack</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-md text-light-tertiary tabular-nums">
              {yarnOrders.length}
            </span>
            <span className="font-body-md text-light-on-surface-variant">Yarn Orders</span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Operations: Loom SOS + Yarn Reorder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 60-Second Loom SOS */}
        <section className="lg:col-span-5 p-6 rounded-[24px] bg-sos-container border border-light-outline-variant flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label-md text-on-sos-container">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  emergency_home
                </span>
                60-Second Loom SOS
              </span>
              <h2 className="font-headline-md text-on-sos-container">
                Book On-Demand Loom Technician
              </h2>
            </div>
          </div>

          {activeSos ? (
            <div className="p-5 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-md text-sos">{activeSos.ticketCode}</span>
                <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label-md">
                  {activeSos.status === 'Searching'
                    ? 'Dispatching Nearby Technician'
                    : activeSos.status === 'Assigned'
                      ? `Technician Assigned · ${activeSos.etaMinutes} min ETA`
                      : 'Technician On Site'}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-title-lg text-light-on-surface">{activeSos.faultCategory}</h3>
                <p className="font-body-md text-light-on-surface-variant">{activeSos.notes}</p>
              </div>

              {activeSos.technicianName && (
                <div className="p-3 rounded-[14px] bg-success-container text-on-success-container flex items-center justify-between">
                  <span className="font-label-lg">Assigned: {activeSos.technicianName}</span>
                  <span className="font-mono-md tabular-nums">
                    ₹{activeSos.serviceFeeInr}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRoute('technician')}
                  className="flex-1 min-h-[46px] px-4 py-2 rounded-[14px] bg-light-tertiary text-light-on-tertiary font-label-md whitespace-nowrap"
                >
                  View in Technician Queue
                </button>
                {activeSos.status === 'Searching' && (
                  <button
                    type="button"
                    onClick={() => cancelLoomSos(activeSos.id)}
                    className="min-h-[46px] px-4 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label-md"
                  >
                    Cancel SOS
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookSos} className="flex flex-col gap-4">
              <p className="font-body-md text-on-sos-container">
                Loom stopped mid-weave? Select the issue below and dispatch a verified cluster
                technician in under 60 seconds.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FAULT_CATEGORIES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedFault(item.label)}
                    className={`min-h-[56px] p-3 rounded-[14px] border text-left flex items-center gap-3 transition-colors ${
                      selectedFault === item.label
                        ? 'bg-sos text-on-sos border-sos'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-md leading-snug">{item.label}</span>
                      <span className="font-mono-md text-[13px] opacity-85 tabular-nums">
                        Fixed ₹{item.fee}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label-md text-on-sos-container">
                  Quick Note for Technician (Optional)
                </span>
                <input
                  type="text"
                  value={sosNotes}
                  onChange={(e) => setSosNotes(e.target.value)}
                  placeholder="e.g. Left shuttle box spring loose on Pit Loom #42"
                  className="min-h-[46px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body-md"
                />
              </label>

              <button
                type="submit"
                className="w-full min-h-[54px] px-6 py-3 rounded-[14px] bg-sos text-on-sos hover:opacity-95 transition-opacity font-label-lg inline-flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  build_circle
                </span>
                <span>Book Loom Technician Now (14 min ETA)</span>
              </button>
            </form>
          )}
        </section>

        {/* 1-Click Yarn Reorder (Pavu & Pakka) */}
        <section className="lg:col-span-7 p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="font-label-md text-light-secondary">
                Co-op Raw Material Supply
              </span>
              <h2 className="font-headline-md text-light-on-surface">
                1-Click Reorder Pavu &amp; Pakka Yarn
              </h2>
            </div>
            <span className="font-label-md text-light-on-surface-variant">
              Zero trader markup · Direct co-op rate
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {yarnBundles.map((bundle) => {
              const justOrdered = reorderedId === bundle.id;
              return (
                <div
                  key={bundle.id}
                  className="p-4 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-md text-light-secondary">{bundle.type}</span>
                      <span className="font-label-md text-light-on-surface-variant">
                        {bundle.unitWeight}
                      </span>
                    </div>
                    <h3 className="font-title-md text-light-on-surface">{bundle.name}</h3>
                    <span className="font-body-md text-light-on-surface-variant">
                      {bundle.supplierCluster} · {bundle.deliveryEta}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                    <span className="font-mono-md text-light-primary tabular-nums text-[17px]">
                      ₹{bundle.priceInr.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleYarnReorder(bundle.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-[14px] font-label-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        justOrdered
                          ? 'bg-success text-on-success'
                          : 'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary hover:text-light-on-secondary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {justOrdered ? 'check' : 'autorenew'}
                      </span>
                      <span>{justOrdered ? 'Reordered' : '1-Click Reorder'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Yarn Dispatches */}
          <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
            <h3 className="font-title-md text-light-on-surface">Recent Yarn Dispatches</h3>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {yarnOrders.slice(0, 3).map((yo) => (
                <div
                  key={yo.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 font-body-md"
                >
                  <div className="flex flex-col">
                    <span className="text-light-on-surface font-bold">{yo.bundleName}</span>
                    <span className="text-light-on-surface-variant text-[13px]">
                      Ordered {yo.orderedAt}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono-md tabular-nums text-light-primary">
                      ₹{yo.priceInr.toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-label-md ${
                        yo.status === 'Delivered'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {yo.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom 2-Column: List New Saree Directly + Buyer Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List New Saree */}
        <section className="lg:col-span-6 p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
          <div>
            <span className="font-label-md text-light-primary">Direct Buyer Storefront</span>
            <h2 className="font-headline-md text-light-on-surface">
              List Finished Saree for Buyers
            </h2>
          </div>

          {publishedBanner && (
            <div className="p-4 rounded-[14px] bg-success-container text-on-success-container flex flex-wrap items-center justify-between gap-3">
              <span className="font-label-md">
                &ldquo;{publishedBanner}&rdquo; is now live in the Saree Marketplace!
              </span>
              <button
                type="button"
                onClick={() => setRoute('marketplace')}
                className="font-label-md underline"
              >
                View in Storefront
              </button>
            </div>
          )}

          <form onSubmit={handlePublishSaree} className="flex flex-col gap-3.5">
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-light-on-surface-variant">Saree Title</span>
              <input
                type="text"
                required
                value={sareeTitle}
                onChange={(e) => setSareeTitle(e.target.value)}
                placeholder="e.g. Pochampally Rudraksha Border Ikat"
                className="min-h-[46px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-body-md"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label-md text-light-on-surface-variant">Cluster</span>
                <select
                  value={sareeCluster}
                  onChange={(e) => setSareeCluster(e.target.value as ClusterName)}
                  className="min-h-[46px] px-3 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-body-md"
                >
                  <option value="Pochampally">Pochampally</option>
                  <option value="Kanchipuram">Kanchipuram</option>
                  <option value="Varanasi">Varanasi</option>
                  <option value="Paithan">Paithan</option>
                  <option value="Chanderi">Chanderi</option>
                  <option value="Patan">Patan</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label-md text-light-on-surface-variant">Loom Type</span>
                <select
                  value={sareeLoomType}
                  onChange={(e) => setSareeLoomType(e.target.value as LoomType)}
                  className="min-h-[46px] px-3 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-body-md"
                >
                  <option value="Pit Loom">Pit Loom</option>
                  <option value="Jacquard">Jacquard</option>
                  <option value="Throw-Shuttle">Throw-Shuttle</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label-md text-light-on-surface-variant">
                  Direct Price (₹)
                </span>
                <input
                  type="number"
                  min={1500}
                  step={50}
                  required
                  value={sareePrice}
                  onChange={(e) => setSareePrice(e.target.value)}
                  className="min-h-[46px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-mono-md tabular-nums"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label-md text-light-on-surface-variant">
                Yarn &amp; Weave Specification
              </span>
              <input
                type="text"
                value={sareeSpec}
                onChange={(e) => setSareeSpec(e.target.value)}
                className="min-h-[46px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-body-md"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label-md text-light-on-surface-variant">
                Story &amp; Motif Notes
              </span>
              <textarea
                rows={2}
                value={sareeDesc}
                onChange={(e) => setSareeDesc(e.target.value)}
                placeholder="Describe border motifs, dye colors, and days spent weaving..."
                className="px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-body-md"
              />
            </label>

            <button
              type="submit"
              className="min-h-[50px] px-6 py-3 rounded-[14px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label-lg inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                publish
              </span>
              <span>Publish Saree to Storefront</span>
            </button>
          </form>
        </section>

        {/* Direct Buyer Orders */}
        <section className="lg:col-span-6 p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
          <div>
            <span className="font-label-md text-light-tertiary">Zero-Middleman Fulfillment</span>
            <h2 className="font-headline-md text-light-on-surface">Direct Buyer Orders</h2>
          </div>

          <div className="flex flex-col gap-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-md text-light-primary">{order.orderNumber}</span>
                    <span className="font-body-md text-light-on-surface-variant">
                      · {order.createdAt}
                    </span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full font-label-md ${
                      order.status === 'Ready for Cluster Pickup'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-title-md text-light-on-surface">
                    {order.items.map((i) => `${i.title} (×${i.quantity})`).join(', ')}
                  </span>
                  <span className="font-body-md text-light-on-surface-variant">
                    Buyer: {order.buyerName} · {order.deliveryAddress} ({order.pinCode})
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                  <span className="font-mono-md text-success tabular-nums">
                    Your Payout: ₹{order.weaverPayoutInr.toLocaleString('en-IN')}
                  </span>

                  {order.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => markOrderReady(order.id)}
                      className="min-h-[42px] px-4 py-2 rounded-[14px] bg-light-tertiary text-light-on-tertiary hover:opacity-95 font-label-md inline-flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        inventory_2
                      </span>
                      <span>Mark Ready for Cluster Pickup</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

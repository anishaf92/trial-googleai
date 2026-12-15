import React, { useEffect, useState } from 'react';
import { ResilientImage } from './ResilientImage';
import { useEcosystem } from '../context/EcosystemContext';

export function WeaveInspectorModal() {
  const { sarees, inspectedSareeId, setInspectedSareeId, addToCart, setIsBagOpen } = useEcosystem();
  const [zoomLevel, setZoomLevel] = useState<1 | 2 | 3.5>(1);
  const [panOrigin, setPanOrigin] = useState({ x: 50, y: 50 });
  const [justAdded, setJustAdded] = useState(false);

  const saree = sarees.find((s) => s.id === inspectedSareeId);

  useEffect(() => {
    setZoomLevel(1);
    setPanOrigin({ x: 50, y: 50 });
    setJustAdded(false);
  }, [inspectedSareeId]);

  useEffect(() => {
    if (!saree) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedSareeId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saree, setInspectedSareeId]);

  if (!saree) return null;

  const directPayout = Math.round(saree.priceInr * 0.94);
  const clusterDispatch = saree.priceInr - directPayout;

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel === 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setPanOrigin({ x, y });
  };

  const handleAddToBag = () => {
    addToCart(saree.id);
    setJustAdded(true);
  };

  const handleBuyDirect = () => {
    addToCart(saree.id);
    setInspectedSareeId(null);
    setIsBagOpen(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="weave-inspector-title"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) setInspectedSareeId(null);
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] max-w-5xl w-full overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">
              zoom_in
            </span>
            <h2
              id="weave-inspector-title"
              className="font-title-lg text-light-on-surface truncate"
            >
              Weave Texture &amp; Provenance Inspector
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setInspectedSareeId(null)}
            aria-label="Close weave inspector"
            className="inline-flex items-center justify-center w-10 h-10 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Fabric Zoom Viewport */}
          <div className="lg:col-span-6 p-6 bg-light-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col gap-4">
            <div
              onMouseMove={handlePointerMove}
              onClick={() =>
                setZoomLevel((prev) => (prev === 1 ? 2 : prev === 2 ? 3.5 : 1))
              }
              className={`relative aspect-[4/3] w-full rounded-[18px] overflow-hidden border border-light-outline-variant bg-light-surface-container ${
                zoomLevel === 1 ? 'cursor-zoom-in' : 'cursor-zoom-out'
              }`}
            >
              <div
                className="w-full h-full transition-transform duration-150 ease-out"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: `${panOrigin.x}% ${panOrigin.y}%`,
                }}
              >
                <ResilientImage
                  src={saree.imageUrl}
                  alt={saree.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={saree.title}
                />
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1.5 rounded-[10px] bg-black/75 text-white font-label-md">
                  {zoomLevel === 1
                    ? 'Click or select zoom to inspect warp & weft'
                    : `Inspecting at ${zoomLevel}x — move cursor to pan`}
                </span>
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-label-md text-light-on-surface-variant">
                Fabric Magnification
              </span>
              <div className="inline-flex items-center gap-1.5 bg-light-surface-container-lowest p-1 rounded-[14px] border border-light-outline-variant">
                {([1, 2, 3.5] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setZoomLevel(level)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] font-label-md tabular-nums transition-colors ${
                      zoomLevel === level
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {level}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Provenance & Direct Purchase Module */}
          <div className="lg:col-span-6 p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    verified
                  </span>
                  Verified Handloom Provenance
                </span>
                <span className="font-mono-md text-light-primary tabular-nums text-[20px]">
                  ₹{saree.priceInr.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <h3 className="font-headline-md text-light-on-surface">{saree.title}</h3>
                <p className="font-body-md text-light-on-surface-variant mt-1.5">
                  {saree.weaveDescription}
                </p>
              </div>

              {/* Provenance Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                <div>
                  <span className="font-label-md text-light-on-surface-variant block">
                    Master Weaver
                  </span>
                  <span className="font-title-md text-light-on-surface">{saree.weaverName}</span>
                </div>
                <div>
                  <span className="font-label-md text-light-on-surface-variant block">
                    Cluster &amp; Village
                  </span>
                  <span className="font-title-md text-light-on-surface">{saree.village}</span>
                </div>
                <div>
                  <span className="font-label-md text-light-on-surface-variant block">
                    Loom Verified
                  </span>
                  <span className="font-body-md text-light-on-surface">
                    {saree.loomId} ({saree.loomType})
                  </span>
                </div>
                <div>
                  <span className="font-label-md text-light-on-surface-variant block">
                    Weaving Duration
                  </span>
                  <span className="font-body-md text-light-on-surface tabular-nums">
                    {saree.weavingDays} days · {saree.dimensions}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-label-md text-light-on-surface-variant block">
                    Yarn &amp; Zari Specification
                  </span>
                  <span className="font-body-md text-light-on-surface">
                    {saree.warpWeftSpec} · {saree.zariPurity}
                  </span>
                </div>
              </div>

              {/* Transparent Payout Breakdown */}
              <div className="p-4 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <span className="font-label-md text-light-primary">
                  Direct-to-Weaver Payout Transparency (Zero Middlemen)
                </span>
                <div className="flex items-center justify-between font-body-md">
                  <span className="text-light-on-surface">
                    94% Directly to {saree.weaverName}
                  </span>
                  <span className="font-mono-md text-success tabular-nums">
                    ₹{directPayout.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between font-body-md">
                  <span className="text-light-on-surface-variant">
                    6% Insured Cluster Pickup &amp; Logistics
                  </span>
                  <span className="font-mono-md text-light-on-surface-variant tabular-nums">
                    ₹{clusterDispatch.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-[14px] border border-light-outline-variant bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary hover:text-light-on-secondary transition-colors font-label-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {justAdded ? 'check' : 'add_shopping_cart'}
                </span>
                <span>{justAdded ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>
              <button
                type="button"
                onClick={handleBuyDirect}
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-[14px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span>Buy Direct Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useEcosystem } from '../context/EcosystemContext';
import type { ClusterName, LoomType } from '../types/ecosystem';

const CLUSTERS: Array<'All' | ClusterName> = [
  'All',
  'Kanchipuram',
  'Varanasi',
  'Pochampally',
  'Paithan',
  'Chanderi',
  'Patan',
];

const LOOM_TYPES: Array<'All' | LoomType> = ['All', 'Pit Loom', 'Jacquard', 'Throw-Shuttle'];

export function SareeMarketplace() {
  const { sarees, cart, addToCart, setInspectedSareeId, setIsBagOpen } = useEcosystem();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCluster, setSelectedCluster] = useState<'All' | ClusterName>('All');
  const [selectedLoom, setSelectedLoom] = useState<'All' | LoomType>('All');
  const [sortOrder, setSortOrder] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredSarees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sarees.filter((saree) => {
      if (selectedCluster !== 'All' && saree.cluster !== selectedCluster) return false;
      if (selectedLoom !== 'All' && saree.loomType !== selectedLoom) return false;
      if (!q) return true;
      return (
        saree.title.toLowerCase().includes(q) ||
        saree.weaverName.toLowerCase().includes(q) ||
        saree.cluster.toLowerCase().includes(q) ||
        saree.village.toLowerCase().includes(q)
      );
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return list;
  }, [sarees, searchQuery, selectedCluster, selectedLoom, sortOrder]);

  const handleQuickAdd = (sareeId: string) => {
    addToCart(sareeId);
    setRecentlyAddedId(sareeId);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === sareeId ? null : prev));
    }, 1400);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
      {/* Marketplace Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="font-label-md text-light-primary">
            Buyer Storefront · Verified Weaver Provenance
          </span>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-light-on-surface text-balance">
            Direct-from-Loom Saree Marketplace
          </h1>
          <p className="font-body-lg text-light-on-surface-variant">
            Click any saree to inspect warp &amp; weft weave texture at up to 3.5x zoom and trace
            the exact loom, cluster, and 94% direct weaver payout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsBagOpen(true)}
          className="self-start md:self-auto inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[14px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label-lg whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            shopping_bag
          </span>
          <span className="tabular-nums">Shopping Bag ({totalBagCount})</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 md:p-5 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <label className="relative flex-1">
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by weave, weaver name, or village cluster..."
              className="w-full min-h-[46px] pl-11 pr-4 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-body-md focus-visible:outline-2 focus-visible:outline-light-primary"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-light-surface-container-lowest border border-light-outline-variant">
              {LOOM_TYPES.map((loom) => (
                <button
                  key={loom}
                  type="button"
                  onClick={() => setSelectedLoom(loom)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-label-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedLoom === loom
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {loom === 'All' ? 'All Looms' : loom}
                </button>
              ))}
            </div>

            <select
              aria-label="Sort sarees"
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              className="min-h-[46px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-label-md text-light-on-surface"
            >
              <option value="featured">Featured Weaves</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Cluster Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {CLUSTERS.map((cluster) => (
            <button
              key={cluster}
              type="button"
              onClick={() => setSelectedCluster(cluster)}
              className={`min-h-[40px] px-4 py-1.5 rounded-[14px] border font-label-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCluster === cluster
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              {cluster === 'All' ? 'All Clusters' : cluster}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-light-on-surface-variant font-body-md">
        <span className="tabular-nums">
          Showing {filteredSarees.length} verified handloom saree
          {filteredSarees.length === 1 ? '' : 's'}
        </span>
        {(selectedCluster !== 'All' || selectedLoom !== 'All' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCluster('All');
              setSelectedLoom('All');
              setSearchQuery('');
            }}
            className="font-label-md text-light-primary hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredSarees.length === 0 ? (
        <div className="p-12 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[40px] text-light-outline" aria-hidden="true">
            search_off
          </span>
          <h2 className="font-title-lg text-light-on-surface">No matching sarees found</h2>
          <p className="font-body-md text-light-on-surface-variant">
            Try clearing your cluster or loom filter to view all direct weaver listings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredSarees.map((saree) => {
            const isAdded = recentlyAddedId === saree.id;
            return (
              <article
                key={saree.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[18px] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setInspectedSareeId(saree.id)}
                  className="block w-full aspect-[4/3] overflow-hidden bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-light-primary"
                >
                  <ResilientImage
                    src={saree.imageUrl}
                    alt={saree.title}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                    fallbackLabel={saree.title}
                  />
                </button>

                <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 text-light-on-surface-variant font-label-md">
                      <span>{saree.weaverName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{saree.cluster}</span>
                      <span aria-hidden="true">·</span>
                      <span>{saree.loomId}</span>
                    </div>
                    <h2 className="font-title-lg text-light-on-surface">{saree.title}</h2>
                    <p className="font-body-md text-light-on-surface-variant line-clamp-2">
                      {saree.weaveDescription}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono-md text-[18px] text-light-primary tabular-nums block">
                          ₹{saree.priceInr.toLocaleString('en-IN')}
                        </span>
                        <span className="font-label-md text-success tabular-nums">
                          94% (₹{Math.round(saree.priceInr * 0.94).toLocaleString('en-IN')}) to
                          weaver
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedSareeId(saree.id)}
                        className="font-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
                      >
                        Inspect Weave
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(saree.id)}
                      className={`w-full min-h-[46px] px-4 py-2 rounded-[14px] font-label-lg inline-flex items-center justify-center gap-2 transition-colors ${
                        isAdded
                          ? 'bg-success text-on-success'
                          : 'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary hover:text-light-on-secondary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {isAdded ? 'check' : 'add_shopping_cart'}
                      </span>
                      <span>{isAdded ? 'Added to Bag' : 'Add to Bag'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

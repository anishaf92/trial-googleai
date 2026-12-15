import { ResilientImage } from '../components/ResilientImage';
import { useEcosystem } from '../context/EcosystemContext';
import { HERO_SAREE_IMAGE, WEAVER_AVATAR_LAKSHMI } from '../data/initialData';

export function RoleBasedHome() {
  const { sarees, setRoute, setInspectedSareeId } = useEcosystem();
  const featuredSarees = sarees.filter((s) => s.featuredOnHome).slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="self-start inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-warning-container text-on-warning-container">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                verified
              </span>
              <span className="font-label-md">
                100% Direct from Master Weavers • Zero Middlemen
              </span>
            </span>

            <h1 className="font-display-lg-mobile md:font-display-lg text-light-on-surface text-balance">
              Authentic Handloom Sarees, Woven &amp; Supported Without Middlemen.
            </h1>

            <p className="font-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Every saree is crafted on traditional pit and throw-shuttle looms across Kanchipuram,
              Varanasi, and Pochampally. Buyers get verified provenance, weavers get raw yarn and
              instant loom repair, and local technicians earn steady service income.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRoute('marketplace')}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-[14px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-100 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span className="font-label-lg">Explore Direct Sarees</span>
              </button>
              <button
                type="button"
                onClick={() => setRoute('weaver')}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-secondary hover:text-light-on-secondary transition-colors duration-100 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  handyman
                </span>
                <span className="font-label-lg">Open Weaver Hub</span>
              </button>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-headline-md text-light-primary tabular-nums">1,420+</span>
                <span className="font-body-md text-light-on-surface-variant">Active Weavers</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-md text-light-primary tabular-nums">14 mins</span>
                <span className="font-body-md text-light-on-surface-variant">
                  Avg. Loom SOS ETA
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-md text-light-primary tabular-nums">94%</span>
                <span className="font-body-md text-light-on-surface-variant">
                  Direct Weaver Payout
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[24px] overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <ResilientImage
                src={HERO_SAREE_IMAGE}
                alt="Master weaver draping a deep maroon and turmeric gold Kanjeevaram silk saree over a wooden pit loom"
                className="w-full h-[340px] md:h-[460px] object-cover"
                fallbackLabel="Master Weaver at Pit Loom"
              />
              <div className="p-4 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <ResilientImage
                    src={WEAVER_AVATAR_LAKSHMI}
                    alt="Lakshmi Devi"
                    className="w-11 h-11 rounded-full object-cover border border-light-outline-variant shrink-0"
                    fallbackLabel="LD"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title-md text-light-on-surface truncate">
                      Lakshmi Devi • Master Weaver
                    </span>
                    <span className="font-body-md text-light-on-surface-variant truncate">
                      Pochampally Cluster • Pit Loom #42
                    </span>
                  </div>
                </div>
                <span className="font-label-md px-3 py-1 rounded-full bg-success-container text-on-success-container whitespace-nowrap shrink-0">
                  Verified Craft
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Ecosystem Roles Section */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-light-on-surface text-balance">
              Choose Your Role in the Handloom Ecosystem
            </h2>
            <p className="font-body-lg text-light-on-surface-variant text-pretty">
              Built with large, clear controls so every participant—from rural weaving clusters to
              urban saree collectors—can act in one tap.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Buyer Card */}
            <button
              type="button"
              onClick={() => setRoute('marketplace')}
              className="text-left h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[18px] p-6 flex flex-col justify-between gap-5 hover:border-light-primary transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-[14px] bg-light-primary text-light-on-primary">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    storefront
                  </span>
                </span>
                <h3 className="font-title-lg text-light-on-surface">Shop Sarees (Buyer)</h3>
                <p className="font-body-md text-light-on-surface-variant text-pretty">
                  Inspect weave texture with high-res fabric zoom and verify the exact weaver,
                  village, and loom behind every saree.
                </p>
              </div>
              <div className="flex items-center gap-2 text-light-primary font-label-lg">
                <span>Browse Saree Storefront</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </div>
            </button>

            {/* Weaver Card */}
            <button
              type="button"
              onClick={() => setRoute('weaver')}
              className="text-left h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[18px] p-6 flex flex-col justify-between gap-5 hover:border-light-secondary transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
            >
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-[14px] bg-light-secondary text-light-on-secondary">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    grid_view
                  </span>
                </span>
                <h3 className="font-title-lg text-light-on-surface">Weaver Dashboard</h3>
                <p className="font-body-md text-light-on-surface-variant text-pretty">
                  1-click reorder Pavu &amp; Pakka yarn, book an on-demand loom technician in 60
                  seconds, and list sarees directly for buyers.
                </p>
              </div>
              <div className="flex items-center gap-2 text-light-secondary font-label-lg">
                <span>Go to Weaver Hub</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </div>
            </button>

            {/* Technician Card */}
            <button
              type="button"
              onClick={() => setRoute('technician')}
              className="text-left h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[18px] p-6 flex flex-col justify-between gap-5 hover:border-light-tertiary transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-tertiary"
            >
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-[14px] bg-light-tertiary text-light-on-tertiary">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    engineering
                  </span>
                </span>
                <h3 className="font-title-lg text-light-on-surface">Join as Technician</h3>
                <p className="font-body-md text-light-on-surface-variant text-pretty">
                  Toggle duty status, accept nearby Jacquard, shuttle, or motor repair jobs, and
                  receive instant service fee payouts.
                </p>
              </div>
              <div className="flex items-center gap-2 text-light-tertiary font-label-lg">
                <span>Open Partner View</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Featured Direct-from-Loom Sarees Preview */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-light-on-surface">
              Fresh Off the Loom
            </h2>
            <p className="font-body-md text-light-on-surface-variant">
              Verified handloom weaves ready to ship directly from artisan homes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('marketplace')}
            className="inline-flex items-center gap-1.5 font-label-lg text-light-primary hover:underline self-start sm:self-auto"
          >
            <span>View All Sarees</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {featuredSarees.map((saree) => (
            <article
              key={saree.id}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[18px] overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setInspectedSareeId(saree.id)}
                className="block w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                <ResilientImage
                  src={saree.imageUrl}
                  alt={saree.title}
                  className="w-full h-64 object-cover hover:scale-[1.02] transition-transform duration-200"
                  fallbackLabel={saree.title}
                />
              </button>
              <div className="p-5 flex flex-col justify-between flex-1 gap-3">
                <div className="flex flex-col gap-2">
                  <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label-md">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      verified
                    </span>
                    <span>
                      {saree.weaverName} • {saree.cluster} • {saree.loomType}
                    </span>
                  </span>
                  <h3 className="font-title-lg text-light-on-surface">{saree.title}</h3>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-mono-md text-light-primary tabular-nums">
                    ₹{saree.priceInr.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectedSareeId(saree.id)}
                    className="font-label-lg text-light-primary hover:underline"
                  >
                    Inspect Weave
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

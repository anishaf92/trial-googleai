import { HERO_SAREE_IMAGE, WEAVER_AVATAR_LAKSHMI } from '../data.js';
import { escapeHtml, formatInr, renderResilientImg } from '../utils.js';

export function renderHomeView(state) {
  const featuredSarees = state.sarees.filter((s) => s.featuredOnHome).slice(0, 3);

  return `
    <div>
      <!-- Hero Section -->
      <section class="container section-pad">
        <div class="hero-grid">
          <div class="hero-col hero-copy">
            <span class="badge badge-warning">
              <span class="material-symbols-outlined icon-18" aria-hidden="true">verified</span>
              <span>100% Direct from Master Weavers • Zero Middlemen</span>
            </span>

            <h1 class="font-display-lg">
              Authentic Handloom Sarees, Woven &amp; Supported Without Middlemen.
            </h1>

            <p class="font-body-lg hero-subtext">
              Every saree is crafted on traditional pit and throw-shuttle looms across Kanchipuram,
              Varanasi, and Pochampally. Buyers get verified provenance, weavers get raw yarn and
              instant loom repair, and local technicians earn steady service income.
            </p>

            <div class="hero-cta-row">
              <button type="button" class="btn btn-lg btn-primary" data-route-target="marketplace">
                <span class="material-symbols-outlined icon-20" aria-hidden="true">shopping_bag</span>
                <span>Explore Direct Sarees</span>
              </button>
              <button type="button" class="btn btn-lg btn-secondary" data-route-target="weaver">
                <span class="material-symbols-outlined icon-20" aria-hidden="true">handyman</span>
                <span>Open Weaver Hub</span>
              </button>
            </div>

            <div class="trust-stats">
              <div class="stack-sm" style="gap: 2px;">
                <span class="stat-value tabular-nums">1,420+</span>
                <span class="stat-label">Active Weavers</span>
              </div>
              <div class="stack-sm" style="gap: 2px;">
                <span class="stat-value tabular-nums">14 mins</span>
                <span class="stat-label">Avg. Loom SOS ETA</span>
              </div>
              <div class="stack-sm" style="gap: 2px;">
                <span class="stat-value tabular-nums">94%</span>
                <span class="stat-label">Direct Weaver Payout</span>
              </div>
            </div>
          </div>

          <div class="hero-col">
            <div class="hero-card">
              ${renderResilientImg({
                src: HERO_SAREE_IMAGE,
                alt: 'Master weaver draping a deep maroon and turmeric gold Kanjeevaram silk saree over a wooden pit loom',
                className: 'hero-card-img',
                fallbackLabel: 'Master Weaver at Pit Loom',
              })}
              <div class="hero-card-footer">
                <div class="weaver-chip">
                  ${renderResilientImg({
                    src: WEAVER_AVATAR_LAKSHMI,
                    alt: 'Lakshmi Devi',
                    className: 'avatar-md',
                    fallbackLabel: 'LD',
                  })}
                  <div class="stack-sm" style="gap: 2px; min-width: 0;">
                    <span class="font-title-md truncate">Lakshmi Devi • Master Weaver</span>
                    <span class="font-body-md text-muted truncate">Pochampally Cluster • Pit Loom #42</span>
                  </div>
                </div>
                <span class="badge badge-success">Verified Craft</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Three Ecosystem Roles Section -->
      <section class="section-band section-pad">
        <div class="container stack-lg">
          <div class="stack-sm" style="max-width: 42rem;">
            <h2 class="font-headline-lg">Choose Your Role in the Handloom Ecosystem</h2>
            <p class="font-body-lg text-muted">
              Built with large, clear controls so every participant—from rural weaving clusters to
              urban saree collectors—can act in one tap.
            </p>
          </div>

          <div class="grid-3">
            <button type="button" class="role-card role-card-buyer" data-route-target="marketplace">
              <div class="stack-sm" style="gap: 12px;">
                <span class="role-icon-box icon-primary">
                  <span class="material-symbols-outlined icon-24" aria-hidden="true">storefront</span>
                </span>
                <h3 class="font-title-lg">Shop Sarees (Buyer)</h3>
                <p class="font-body-md text-muted">
                  Inspect weave texture with high-res fabric zoom and verify the exact weaver,
                  village, and loom behind every saree.
                </p>
              </div>
              <div class="font-label-lg text-primary" style="display:flex;align-items:center;gap:8px;">
                <span>Browse Saree Storefront</span>
                <span class="material-symbols-outlined icon-20" aria-hidden="true">arrow_forward</span>
              </div>
            </button>

            <button type="button" class="role-card role-card-weaver" data-route-target="weaver">
              <div class="stack-sm" style="gap: 12px;">
                <span class="role-icon-box icon-secondary">
                  <span class="material-symbols-outlined icon-24" aria-hidden="true">grid_view</span>
                </span>
                <h3 class="font-title-lg">Weaver Dashboard</h3>
                <p class="font-body-md text-muted">
                  1-click reorder Pavu &amp; Pakka yarn, book an on-demand loom technician in 60
                  seconds, and list sarees directly for buyers.
                </p>
              </div>
              <div class="font-label-lg text-secondary" style="display:flex;align-items:center;gap:8px;">
                <span>Go to Weaver Hub</span>
                <span class="material-symbols-outlined icon-20" aria-hidden="true">arrow_forward</span>
              </div>
            </button>

            <button type="button" class="role-card role-card-tech" data-route-target="technician">
              <div class="stack-sm" style="gap: 12px;">
                <span class="role-icon-box icon-tertiary">
                  <span class="material-symbols-outlined icon-24" aria-hidden="true">engineering</span>
                </span>
                <h3 class="font-title-lg">Join as Technician</h3>
                <p class="font-body-md text-muted">
                  Toggle duty status, accept nearby Jacquard, shuttle, or motor repair jobs, and
                  receive instant service fee payouts.
                </p>
              </div>
              <div class="font-label-lg text-tertiary" style="display:flex;align-items:center;gap:8px;">
                <span>Open Partner View</span>
                <span class="material-symbols-outlined icon-20" aria-hidden="true">arrow_forward</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      <!-- Featured Direct-from-Loom Sarees Preview -->
      <section class="container section-pad stack-lg">
        <div class="section-header-row">
          <div class="stack-sm" style="gap: 4px;">
            <h2 class="font-headline-lg">Fresh Off the Loom</h2>
            <p class="font-body-md text-muted">
              Verified handloom weaves ready to ship directly from artisan homes.
            </p>
          </div>
          <button type="button" class="link-btn" data-route-target="marketplace">
            <span>View All Sarees</span>
            <span class="material-symbols-outlined icon-18" aria-hidden="true">arrow_forward</span>
          </button>
        </div>

        <div class="grid-3">
          ${featuredSarees
            .map(
              (saree) => `
              <article class="saree-card">
                <button
                  type="button"
                  class="saree-thumb-btn"
                  data-inspect-saree="${escapeHtml(saree.id)}"
                  aria-label="Inspect ${escapeHtml(saree.title)}"
                >
                  ${renderResilientImg({
                    src: saree.imageUrl,
                    alt: saree.title,
                    className: 'saree-thumb-img',
                    fallbackLabel: saree.title,
                  })}
                </button>
                <div class="saree-card-body">
                  <div class="stack-sm">
                    <span class="badge badge-warning">
                      <span class="material-symbols-outlined icon-16" aria-hidden="true">verified</span>
                      <span>${escapeHtml(saree.weaverName)} • ${escapeHtml(saree.cluster)} • ${escapeHtml(saree.loomType)}</span>
                    </span>
                    <h3 class="font-title-lg">${escapeHtml(saree.title)}</h3>
                  </div>
                  <div class="saree-card-footer">
                    <span class="font-mono-md text-primary">${formatInr(saree.priceInr)}</span>
                    <button
                      type="button"
                      class="link-btn"
                      data-inspect-saree="${escapeHtml(saree.id)}"
                    >
                      Inspect Weave
                    </button>
                  </div>
                </div>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    </div>
  `;
}

import { WEAVER_AVATAR_LAKSHMI } from '../data.js';
import { escapeHtml, formatInr, renderResilientImg } from '../utils.js';

const FAULT_CATEGORIES = [
  { label: 'Jacquard Card Jam', fee: 650, icon: 'precision_manufacturing' },
  { label: 'Shuttle & Pit Loom Break', fee: 550, icon: 'handyman' },
  { label: 'Warp Tension / Reed Alignment', fee: 550, icon: 'straighten' },
  { label: 'Bobbin Winder Motor Fault', fee: 700, icon: 'electric_bolt' },
];

export function renderWeaverView(state) {
  const { selectedFault, sosNotes, reorderedId, publishedBanner } = state.weaverUi;

  const activeSos = state.sosTickets.find(
    (t) =>
      t.weaverName === 'Lakshmi Devi' &&
      (t.status === 'Searching' || t.status === 'Assigned' || t.status === 'On Site'),
  );

  const pendingOrdersCount = state.orders.filter((o) => o.status === 'Confirmed').length;
  const totalDirectEarnings =
    32525 + state.orders.reduce((sum, o) => sum + o.weaverPayoutInr, 0);

  return `
    <div class="container section-pad stack-lg">
      <!-- Weaver Profile & Summary -->
      <section class="panel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px;">
        <div style="display:flex;align-items:center;gap:16px;">
          ${renderResilientImg({
            src: WEAVER_AVATAR_LAKSHMI,
            alt: 'Lakshmi Devi',
            className: 'avatar-lg',
            fallbackLabel: 'LD',
          })}
          <div class="stack-sm" style="gap: 4px;">
            <span class="font-label-md text-secondary">Weaver Hub · Direct Co-op Member</span>
            <h1 class="font-headline-lg">Lakshmi Devi — Pit Loom #42</h1>
            <span class="font-body-md text-muted">
              Bhoodan Pochampally Cluster · Verified Silk &amp; Double Ikat Artisan
            </span>
          </div>
        </div>

        <div class="trust-stats" style="border-top:none;padding-top:0;min-width:290px;">
          <div class="stack-sm" style="gap:2px;">
            <span class="stat-value tabular-nums">${formatInr(totalDirectEarnings)}</span>
            <span class="stat-label">Direct Payouts</span>
          </div>
          <div class="stack-sm" style="gap:2px;">
            <span class="stat-value text-secondary tabular-nums">${pendingOrdersCount}</span>
            <span class="stat-label">Orders to Pack</span>
          </div>
          <div class="stack-sm" style="gap:2px;">
            <span class="stat-value text-tertiary tabular-nums">${state.yarnOrders.length}</span>
            <span class="stat-label">Yarn Orders</span>
          </div>
        </div>
      </section>

      <!-- Top 2-Column Operations: Loom SOS + 1-Click Yarn Reorder -->
      <div class="dashboard-split">
        <!-- 60-Second Loom SOS -->
        <section class="panel-sos col-span-5 stack-md">
          <div class="stack-sm" style="gap: 4px;">
            <span class="font-label-md" style="color:var(--color-on-sos-container);display:inline-flex;align-items:center;gap:6px;">
              <span class="material-symbols-outlined icon-18" aria-hidden="true">emergency_home</span>
              <span>60-Second Loom SOS</span>
            </span>
            <h2 class="font-headline-md" style="color:var(--color-on-sos-container);">
              Book On-Demand Loom Technician
            </h2>
          </div>

          ${
            activeSos
              ? `
              <div class="panel-low" style="background:var(--color-surface-lowest);display:flex;flex-direction:column;gap:14px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <span class="font-mono-md text-sos">${escapeHtml(activeSos.ticketCode)}</span>
                  <span class="badge badge-warning">
                    ${
                      activeSos.status === 'Searching'
                        ? 'Dispatching Nearby Technician'
                        : activeSos.status === 'Assigned'
                          ? `Technician Assigned · ${activeSos.etaMinutes} min ETA`
                          : 'Technician On Site'
                    }
                  </span>
                </div>

                <div class="stack-sm" style="gap:4px;">
                  <h3 class="font-title-lg">${escapeHtml(activeSos.faultCategory)}</h3>
                  <p class="font-body-md text-muted">${escapeHtml(activeSos.notes)}</p>
                </div>

                ${
                  activeSos.technicianName
                    ? `
                    <div class="alert-success" style="display:flex;align-items:center;justify-content:space-between;">
                      <span class="font-label-lg">Assigned: ${escapeHtml(activeSos.technicianName)}</span>
                      <span class="font-mono-md">${formatInr(activeSos.serviceFeeInr)}</span>
                    </div>
                  `
                    : ''
                }

                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <button type="button" class="btn btn-tertiary" style="flex:1;" data-route-target="technician">
                    View in Technician Queue
                  </button>
                  ${
                    activeSos.status === 'Searching'
                      ? `<button type="button" class="btn btn-outline" data-cancel-sos="${escapeHtml(activeSos.id)}">Cancel SOS</button>`
                      : ''
                  }
                </div>
              </div>
            `
              : `
              <form id="book-sos-form" class="stack-md">
                <p class="font-body-md" style="color:var(--color-on-sos-container);">
                  Loom stopped mid-weave? Select the issue below and dispatch a verified cluster
                  technician in under 60 seconds.
                </p>

                <div class="grid-2" style="gap:10px;">
                  ${FAULT_CATEGORIES.map(
                    (item) => `
                      <button
                        type="button"
                        class="fault-btn ${selectedFault === item.label ? 'is-active' : ''}"
                        data-select-fault="${escapeHtml(item.label)}"
                      >
                        <span class="material-symbols-outlined icon-22" aria-hidden="true">${item.icon}</span>
                        <span style="display:flex;flex-direction:column;">
                          <span class="font-label-md">${escapeHtml(item.label)}</span>
                          <span class="font-mono-md" style="font-size:13px;opacity:0.88;">Fixed ${formatInr(item.fee)}</span>
                        </span>
                      </button>
                    `,
                  ).join('')}
                </div>

                <label class="field">
                  <span class="font-label-md" style="color:var(--color-on-sos-container);">
                    Quick Note for Technician (Optional)
                  </span>
                  <input
                    type="text"
                    id="sos-notes-input"
                    class="input"
                    value="${escapeHtml(sosNotes)}"
                    placeholder="e.g. Left shuttle box spring loose on Pit Loom #42"
                  />
                </label>

                <button type="submit" class="btn btn-lg btn-sos" style="width:100%;">
                  <span class="material-symbols-outlined icon-22" aria-hidden="true">build_circle</span>
                  <span>Book Loom Technician Now (14 min ETA)</span>
                </button>
              </form>
            `
          }
        </section>

        <!-- 1-Click Yarn Reorder -->
        <section class="panel col-span-7 stack-md">
          <div class="section-header-row">
            <div>
              <span class="font-label-md text-secondary">Co-op Raw Material Supply</span>
              <h2 class="font-headline-md">1-Click Reorder Pavu &amp; Pakka Yarn</h2>
            </div>
            <span class="font-label-md text-muted">Zero trader markup · Direct co-op rate</span>
          </div>

          <div class="grid-2" style="gap:16px;">
            ${state.yarnBundles
              .map((bundle) => {
                const justOrdered = reorderedId === bundle.id;
                return `
                  <div class="panel-low" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                    <div class="stack-sm" style="gap:6px;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span class="font-label-md text-secondary">${escapeHtml(bundle.type)}</span>
                        <span class="font-label-md text-muted">${escapeHtml(bundle.unitWeight)}</span>
                      </div>
                      <h3 class="font-title-md">${escapeHtml(bundle.name)}</h3>
                      <span class="font-body-md text-muted">
                        ${escapeHtml(bundle.supplierCluster)} · ${escapeHtml(bundle.deliveryEta)}
                      </span>
                    </div>

                    <div class="saree-card-footer">
                      <span class="font-mono-md text-primary" style="font-size:17px;">
                        ${formatInr(bundle.priceInr)}
                      </span>
                      <button
                        type="button"
                        class="btn btn-sm ${justOrdered ? 'btn-success' : 'btn-secondary'}"
                        data-reorder-yarn="${escapeHtml(bundle.id)}"
                      >
                        <span class="material-symbols-outlined icon-18" aria-hidden="true">
                          ${justOrdered ? 'check' : 'autorenew'}
                        </span>
                        <span>${justOrdered ? 'Reordered' : '1-Click Reorder'}</span>
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div style="padding-top:12px;border-top:1px solid var(--color-outline-variant);" class="stack-sm">
            <h3 class="font-title-md">Recent Yarn Dispatches</h3>
            <div class="divider-list">
              ${state.yarnOrders
                .slice(0, 3)
                .map(
                  (yo) => `
                  <div style="padding:10px 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <span class="font-body-md" style="font-weight:700;display:block;">${escapeHtml(yo.bundleName)}</span>
                      <span class="font-label-md text-muted">Ordered ${escapeHtml(yo.orderedAt)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:14px;">
                      <span class="font-mono-md text-primary">${formatInr(yo.priceInr)}</span>
                      <span class="badge ${yo.status === 'Delivered' ? 'badge-success' : 'badge-warning'}">
                        ${escapeHtml(yo.status)}
                      </span>
                    </div>
                  </div>
                `,
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>

      <!-- Bottom 2-Column: List New Saree + Buyer Orders -->
      <div class="dashboard-split">
        <section class="panel col-span-6 stack-md">
          <div>
            <span class="font-label-md text-primary">Direct Buyer Storefront</span>
            <h2 class="font-headline-md">List Finished Saree for Buyers</h2>
          </div>

          ${
            publishedBanner
              ? `
              <div class="alert-success" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                <span class="font-label-md">&ldquo;${escapeHtml(publishedBanner)}&rdquo; is now live in the Saree Marketplace!</span>
                <button type="button" class="link-btn" style="color:inherit;text-decoration:underline;" data-route-target="marketplace">
                  View in Storefront
                </button>
              </div>
            `
              : ''
          }

          <form id="publish-saree-form" class="stack-md" style="gap:14px;">
            <label class="field">
              <span class="font-label-md text-muted">Saree Title</span>
              <input
                type="text"
                name="title"
                required
                class="input"
                placeholder="e.g. Pochampally Rudraksha Border Ikat"
              />
            </label>

            <div class="grid-3" style="gap:12px;">
              <label class="field">
                <span class="font-label-md text-muted">Cluster</span>
                <select name="cluster" class="select">
                  <option value="Pochampally">Pochampally</option>
                  <option value="Kanchipuram">Kanchipuram</option>
                  <option value="Varanasi">Varanasi</option>
                  <option value="Paithan">Paithan</option>
                  <option value="Chanderi">Chanderi</option>
                  <option value="Patan">Patan</option>
                </select>
              </label>

              <label class="field">
                <span class="font-label-md text-muted">Loom Type</span>
                <select name="loomType" class="select">
                  <option value="Pit Loom">Pit Loom</option>
                  <option value="Jacquard">Jacquard</option>
                  <option value="Throw-Shuttle">Throw-Shuttle</option>
                </select>
              </label>

              <label class="field">
                <span class="font-label-md text-muted">Direct Price (₹)</span>
                <input
                  type="number"
                  name="priceInr"
                  min="1500"
                  step="50"
                  required
                  value="7400"
                  class="input font-mono-md"
                />
              </label>
            </div>

            <label class="field">
              <span class="font-label-md text-muted">Yarn &amp; Weave Specification</span>
              <input
                type="text"
                name="warpWeftSpec"
                value="2-Ply Mulberry Silk · Hand-spun Zari"
                class="input"
              />
            </label>

            <label class="field">
              <span class="font-label-md text-muted">Story &amp; Motif Notes</span>
              <textarea
                name="weaveDescription"
                rows="2"
                class="textarea"
                placeholder="Describe border motifs, dye colors, and days spent weaving..."
              ></textarea>
            </label>

            <button type="submit" class="btn btn-lg btn-primary">
              <span class="material-symbols-outlined icon-20" aria-hidden="true">publish</span>
              <span>Publish Saree to Storefront</span>
            </button>
          </form>
        </section>

        <section class="panel col-span-6 stack-md">
          <div>
            <span class="font-label-md text-tertiary">Zero-Middleman Fulfillment</span>
            <h2 class="font-headline-md">Direct Buyer Orders</h2>
          </div>

          <div class="stack-md">
            ${state.orders
              .map(
                (order) => `
                <div class="panel-low stack-sm" style="gap:12px;">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <span class="font-mono-md text-primary">${escapeHtml(order.orderNumber)}</span>
                      <span class="font-body-md text-muted"> · ${escapeHtml(order.createdAt)}</span>
                    </div>
                    <span class="badge ${order.status === 'Ready for Cluster Pickup' ? 'badge-success' : 'badge-warning'}">
                      ${escapeHtml(order.status)}
                    </span>
                  </div>

                  <div class="stack-sm" style="gap:4px;">
                    <span class="font-title-md">
                      ${order.items.map((i) => `${escapeHtml(i.title)} (×${i.quantity})`).join(', ')}
                    </span>
                    <span class="font-body-md text-muted">
                      Buyer: ${escapeHtml(order.buyerName)} · ${escapeHtml(order.deliveryAddress)} (${escapeHtml(order.pinCode)})
                    </span>
                  </div>

                  <div class="saree-card-footer">
                    <span class="font-mono-md text-success">
                      Your Payout: ${formatInr(order.weaverPayoutInr)}
                    </span>
                    ${
                      order.status === 'Confirmed'
                        ? `
                        <button
                          type="button"
                          class="btn btn-sm btn-tertiary"
                          data-mark-order-ready="${escapeHtml(order.id)}"
                        >
                          <span class="material-symbols-outlined icon-18" aria-hidden="true">inventory_2</span>
                          <span>Mark Ready for Cluster Pickup</span>
                        </button>
                      `
                        : ''
                    }
                  </div>
                </div>
              `,
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

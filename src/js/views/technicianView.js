import { escapeHtml, formatInr } from '../utils.js';

const CLUSTERS = ['Pochampally', 'Kanchipuram', 'Varanasi', 'Paithan', 'Chanderi', 'Patan'];

export function renderTechnicianView(state) {
  const openJobs = state.sosTickets.filter(
    (t) => t.status === 'Searching' || t.status === 'Assigned' || t.status === 'On Site',
  );
  const completedJobs = state.sosTickets.filter((t) => t.status === 'Completed');
  const totalEarnings = completedJobs.reduce((sum, job) => sum + job.serviceFeeInr, 0);

  return `
    <div class="container section-pad stack-lg">
      <!-- Technician Header & Duty Toggle -->
      <section class="panel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;">
        <div style="display:flex;align-items:center;gap:16px;">
          <span class="role-icon-box icon-tertiary" style="width:56px;height:56px;border-radius:18px;">
            <span class="material-symbols-outlined icon-28" aria-hidden="true">engineering</span>
          </span>
          <div class="stack-sm" style="gap: 4px;">
            <span class="font-label-md text-tertiary">Certified Loom Technician Partner</span>
            <h1 class="font-headline-lg">Karthik M. — ${escapeHtml(state.technicianCluster)} Cluster</h1>
            <span class="font-body-md text-muted">
              Jacquard Hook Setup · Fly-Shuttle &amp; Pit Looms · Bobbin Winders
            </span>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
          <label style="display:flex;align-items:center;gap:8px;">
            <span class="font-label-md text-muted">Service Cluster</span>
            <select id="tech-cluster-select" class="select" style="width:auto;">
              ${CLUSTERS.map(
                (c) => `<option value="${escapeHtml(c)}" ${state.technicianCluster === c ? 'selected' : ''}>${escapeHtml(c)}</option>`,
              ).join('')}
            </select>
          </label>

          <button
            type="button"
            role="switch"
            aria-checked="${state.technicianOnDuty ? 'true' : 'false'}"
            id="tech-duty-toggle"
            class="btn ${state.technicianOnDuty ? 'btn-tertiary' : 'btn-outline'}"
          >
            <span class="material-symbols-outlined icon-20" aria-hidden="true">
              ${state.technicianOnDuty ? 'toggle_on' : 'toggle_off'}
            </span>
            <span>${state.technicianOnDuty ? 'On Duty · Accepting SOS' : 'Off Duty'}</span>
          </button>
        </div>
      </section>

      <!-- Earnings & Response Strip -->
      <section class="grid-4">
        <div class="panel" style="padding:20px;">
          <span class="font-label-md text-muted" style="display:block;">Settled Service Payouts</span>
          <span class="font-headline-md text-tertiary tabular-nums">${formatInr(totalEarnings)}</span>
        </div>
        <div class="panel" style="padding:20px;">
          <span class="font-label-md text-muted" style="display:block;">Completed Repairs</span>
          <span class="font-headline-md tabular-nums">${completedJobs.length}</span>
        </div>
        <div class="panel" style="padding:20px;">
          <span class="font-label-md text-muted" style="display:block;">Avg. Dispatch ETA</span>
          <span class="font-headline-md text-primary tabular-nums">14 mins</span>
        </div>
        <div class="panel" style="padding:20px;">
          <span class="font-label-md text-muted" style="display:block;">Nearby Open SOS</span>
          <span class="font-headline-md text-sos tabular-nums">${openJobs.length}</span>
        </div>
      </section>

      <!-- Live Loom SOS Queue -->
      <section class="stack-md">
        <div class="section-header-row">
          <div>
            <span class="font-label-md text-sos">Real-Time Cluster Dispatch</span>
            <h2 class="font-headline-md">Nearby Loom Repair Requests</h2>
          </div>
          <span class="font-body-md text-muted">
            100% of fixed repair fee transfers via UPI upon completion
          </span>
        </div>

        ${
          !state.technicianOnDuty
            ? `
            <div class="alert-warning" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="material-symbols-outlined icon-24" aria-hidden="true">notifications_paused</span>
                <span class="font-body-md">
                  You are currently Off Duty. Switch to On Duty to accept new nearby Loom SOS requests.
                </span>
              </div>
              <button type="button" id="tech-go-online-btn" class="btn btn-sm btn-tertiary">
                Go On Duty
              </button>
            </div>
          `
            : ''
        }

        ${
          openJobs.length === 0
            ? `
            <div class="panel-low" style="padding:40px 24px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;">
              <span class="material-symbols-outlined icon-40 text-tertiary" aria-hidden="true">task_alt</span>
              <h3 class="font-title-lg">All Nearby Looms Running</h3>
              <p class="font-body-md text-muted">
                New Loom SOS requests from weavers in your cluster will appear here immediately.
              </p>
            </div>
          `
            : `
            <div class="grid-2">
              ${openJobs
                .map((job) => {
                  const statusBadgeClass =
                    job.status === 'Searching'
                      ? 'badge-sos'
                      : job.status === 'Assigned'
                        ? 'badge-warning'
                        : 'badge-success';

                  return `
                    <article class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
                      <div class="stack-sm" style="gap:12px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                          <div>
                            <span class="font-mono-md text-sos">${escapeHtml(job.ticketCode)}</span>
                            <span class="font-body-md text-muted"> · ${escapeHtml(job.createdAt)}</span>
                          </div>
                          <span class="badge ${statusBadgeClass}">${escapeHtml(job.status)}</span>
                        </div>

                        <div>
                          <h3 class="font-title-lg">${escapeHtml(job.faultCategory)}</h3>
                          <p class="font-body-md text-muted" style="margin-top:4px;">${escapeHtml(job.notes)}</p>
                        </div>

                        <div class="grid-2" style="gap:12px;padding-top:10px;border-top:1px solid var(--color-outline-variant);">
                          <div>
                            <span class="font-label-md text-muted" style="display:block;">Weaver &amp; Loom</span>
                            <span class="font-body-md" style="font-weight:700;">
                              ${escapeHtml(job.weaverName)} · ${escapeHtml(job.loomId)}
                            </span>
                          </div>
                          <div>
                            <span class="font-label-md text-muted" style="display:block;">Village &amp; Distance</span>
                            <span class="font-body-md tabular-nums">
                              ${escapeHtml(job.village)} (${escapeHtml(job.distanceKm)} km)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div class="saree-card-footer">
                        <div>
                          <span class="font-label-md text-muted" style="display:block;">Instant Service Fee</span>
                          <span class="font-mono-md text-tertiary" style="font-size:18px;">
                            ${formatInr(job.serviceFeeInr)}
                          </span>
                        </div>

                        ${
                          job.status === 'Searching'
                            ? `
                            <button
                              type="button"
                              class="btn btn-tertiary"
                              ${!state.technicianOnDuty ? 'disabled' : ''}
                              data-sos-action="accept"
                              data-sos-id="${escapeHtml(job.id)}"
                            >
                              <span class="material-symbols-outlined icon-20" aria-hidden="true">check_circle</span>
                              <span>Accept Repair Job</span>
                            </button>
                          `
                            : job.status === 'Assigned'
                              ? `
                              <button
                                type="button"
                                class="btn btn-secondary"
                                data-sos-action="arrive"
                                data-sos-id="${escapeHtml(job.id)}"
                              >
                                <span class="material-symbols-outlined icon-20" aria-hidden="true">location_on</span>
                                <span>Mark Arrived at Loom</span>
                              </button>
                            `
                              : `
                              <button
                                type="button"
                                class="btn btn-success"
                                data-sos-action="complete"
                                data-sos-id="${escapeHtml(job.id)}"
                              >
                                <span class="material-symbols-outlined icon-20" aria-hidden="true">payments</span>
                                <span>Complete &amp; Receive Payout</span>
                              </button>
                            `
                        }
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          `
        }
      </section>

      <!-- Payout Ledger -->
      <section class="panel stack-md">
        <div>
          <span class="font-label-md text-tertiary">Instant UPI Settlement</span>
          <h2 class="font-headline-md">Completed Repair Payouts</h2>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Weaver &amp; Loom</th>
                <th>Fault Fixed</th>
                <th>UPI Reference</th>
                <th style="text-align:right;">Service Fee</th>
              </tr>
            </thead>
            <tbody>
              ${completedJobs
                .map(
                  (job) => `
                  <tr>
                    <td class="font-mono-md text-primary" style="white-space:nowrap;">${escapeHtml(job.ticketCode)}</td>
                    <td>
                      <span style="font-weight:700;display:block;">${escapeHtml(job.weaverName)}</span>
                      <span class="font-label-md text-muted">${escapeHtml(job.village)} · ${escapeHtml(job.loomId)}</span>
                    </td>
                    <td>${escapeHtml(job.faultCategory)}</td>
                    <td class="font-mono-md text-muted" style="white-space:nowrap;">${escapeHtml(job.upiRef || 'Settled')}</td>
                    <td class="font-mono-md text-success" style="text-align:right;white-space:nowrap;">
                      +${formatInr(job.serviceFeeInr)}
                    </td>
                  </tr>
                `,
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

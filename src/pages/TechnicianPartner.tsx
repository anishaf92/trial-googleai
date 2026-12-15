import { useEcosystem } from '../context/EcosystemContext';
import type { ClusterName } from '../types/ecosystem';

const CLUSTERS: ClusterName[] = [
  'Pochampally',
  'Kanchipuram',
  'Varanasi',
  'Paithan',
  'Chanderi',
  'Patan',
];

export function TechnicianPartner() {
  const {
    sosTickets,
    technicianOnDuty,
    setTechnicianOnDuty,
    technicianCluster,
    setTechnicianCluster,
    acceptSosJob,
    markTechnicianArrived,
    completeSosJob,
  } = useEcosystem();

  const openJobs = sosTickets.filter(
    (t) => t.status === 'Searching' || t.status === 'Assigned' || t.status === 'On Site',
  );
  const completedJobs = sosTickets.filter((t) => t.status === 'Completed');
  const totalEarnings = completedJobs.reduce((sum, job) => sum + job.serviceFeeInr, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-8">
      {/* Technician Partner Header & Duty Toggle */}
      <section className="p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-[18px] bg-light-tertiary text-light-on-tertiary shrink-0">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              engineering
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-light-tertiary">
              Certified Loom Technician Partner
            </span>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-light-on-surface leading-tight">
              Karthik M. — {technicianCluster} Cluster
            </h1>
            <span className="font-body-md text-light-on-surface-variant">
              Jacquard Hook Setup · Fly-Shuttle &amp; Pit Looms · Bobbin Winders
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="flex items-center gap-2">
            <span className="font-label-md text-light-on-surface-variant whitespace-nowrap">
              Service Cluster
            </span>
            <select
              value={technicianCluster}
              onChange={(e) => setTechnicianCluster(e.target.value as ClusterName)}
              className="min-h-[48px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-low font-label-md"
            >
              {CLUSTERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            role="switch"
            aria-checked={technicianOnDuty}
            onClick={() => setTechnicianOnDuty(!technicianOnDuty)}
            className={`min-h-[48px] px-5 py-2.5 rounded-[14px] font-label-lg inline-flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
              technicianOnDuty
                ? 'bg-light-tertiary text-light-on-tertiary'
                : 'bg-light-surface-container-high text-light-on-surface border border-light-outline-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {technicianOnDuty ? 'toggle_on' : 'toggle_off'}
            </span>
            <span>{technicianOnDuty ? 'On Duty · Accepting SOS' : 'Off Duty'}</span>
          </button>
        </div>
      </section>

      {/* Technician Earnings & Response Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label-md text-light-on-surface-variant">
            Settled Service Payouts
          </span>
          <span className="font-headline-md text-light-tertiary tabular-nums">
            ₹{totalEarnings.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="p-5 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label-md text-light-on-surface-variant">Completed Repairs</span>
          <span className="font-headline-md text-light-on-surface tabular-nums">
            {completedJobs.length}
          </span>
        </div>
        <div className="p-5 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label-md text-light-on-surface-variant">Avg. Dispatch ETA</span>
          <span className="font-headline-md text-light-primary tabular-nums">14 mins</span>
        </div>
        <div className="p-5 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label-md text-light-on-surface-variant">Nearby Open SOS</span>
          <span className="font-headline-md text-sos tabular-nums">{openJobs.length}</span>
        </div>
      </section>

      {/* Live Loom SOS Queue */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="font-label-md text-sos">Real-Time Cluster Dispatch</span>
            <h2 className="font-headline-md text-light-on-surface">
              Nearby Loom Repair Requests
            </h2>
          </div>
          <span className="font-body-md text-light-on-surface-variant">
            100% of fixed repair fee transfers via UPI upon completion
          </span>
        </div>

        {!technicianOnDuty && (
          <div className="p-5 rounded-[18px] bg-warning-container text-on-warning-container border border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                notifications_paused
              </span>
              <span className="font-body-md">
                You are currently Off Duty. Switch to On Duty to accept new nearby Loom SOS
                requests.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTechnicianOnDuty(true)}
              className="min-h-[44px] px-4 py-2 rounded-[14px] bg-light-tertiary text-light-on-tertiary font-label-md"
            >
              Go On Duty
            </button>
          </div>
        )}

        {openJobs.length === 0 ? (
          <div className="p-10 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[36px] text-light-tertiary" aria-hidden="true">
              task_alt
            </span>
            <h3 className="font-title-lg text-light-on-surface">All Nearby Looms Running</h3>
            <p className="font-body-md text-light-on-surface-variant">
              New Loom SOS requests from weavers in your cluster will appear here immediately.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {openJobs.map((job) => (
              <article
                key={job.id}
                className="p-6 rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-md text-sos">{job.ticketCode}</span>
                      <span className="font-body-md text-light-on-surface-variant">
                        · {job.createdAt}
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-label-md ${
                        job.status === 'Searching'
                          ? 'bg-sos-container text-on-sos-container'
                          : job.status === 'Assigned'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-title-lg text-light-on-surface">{job.faultCategory}</h3>
                    <p className="font-body-md text-light-on-surface-variant mt-1">{job.notes}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant font-body-md">
                    <div>
                      <span className="font-label-md text-light-on-surface-variant block">
                        Weaver &amp; Loom
                      </span>
                      <span className="text-light-on-surface font-bold">
                        {job.weaverName} · {job.loomId}
                      </span>
                    </div>
                    <div>
                      <span className="font-label-md text-light-on-surface-variant block">
                        Village &amp; Distance
                      </span>
                      <span className="text-light-on-surface tabular-nums">
                        {job.village} ({job.distanceKm} km)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                  <div>
                    <span className="font-label-md text-light-on-surface-variant block">
                      Instant Service Fee
                    </span>
                    <span className="font-mono-md text-[18px] text-light-tertiary tabular-nums">
                      ₹{job.serviceFeeInr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {job.status === 'Searching' && (
                    <button
                      type="button"
                      disabled={!technicianOnDuty}
                      onClick={() => acceptSosJob(job.id)}
                      className="min-h-[48px] px-5 py-2.5 rounded-[14px] bg-light-tertiary text-light-on-tertiary hover:opacity-95 disabled:opacity-40 font-label-lg inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        check_circle
                      </span>
                      <span>Accept Repair Job</span>
                    </button>
                  )}

                  {job.status === 'Assigned' && (
                    <button
                      type="button"
                      onClick={() => markTechnicianArrived(job.id)}
                      className="min-h-[48px] px-5 py-2.5 rounded-[14px] bg-light-secondary text-light-on-secondary hover:opacity-95 font-label-lg inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        location_on
                      </span>
                      <span>Mark Arrived at Loom</span>
                    </button>
                  )}

                  {job.status === 'On Site' && (
                    <button
                      type="button"
                      onClick={() => completeSosJob(job.id)}
                      className="min-h-[48px] px-5 py-2.5 rounded-[14px] bg-success text-on-success hover:opacity-95 font-label-lg inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        payments
                      </span>
                      <span>Complete &amp; Receive Payout</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Instant Service Fee Payout Ledger */}
      <section className="p-6 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
        <div>
          <span className="font-label-md text-light-tertiary">Instant UPI Settlement</span>
          <h2 className="font-headline-md text-light-on-surface">Completed Repair Payouts</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant font-label-md text-light-on-surface-variant">
                <th className="py-3 pr-4">Ticket</th>
                <th className="py-3 pr-4">Weaver &amp; Loom</th>
                <th className="py-3 pr-4">Fault Fixed</th>
                <th className="py-3 pr-4">UPI Reference</th>
                <th className="py-3 text-right">Service Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body-md">
              {completedJobs.map((job) => (
                <tr key={job.id}>
                  <td className="py-3.5 pr-4 font-mono-md text-light-primary whitespace-nowrap">
                    {job.ticketCode}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="font-bold text-light-on-surface">{job.weaverName}</span>
                    <span className="text-light-on-surface-variant block text-[13px]">
                      {job.village} · {job.loomId}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-light-on-surface">{job.faultCategory}</td>
                  <td className="py-3.5 pr-4 font-mono-md text-light-on-surface-variant whitespace-nowrap">
                    {job.upiRef || 'Settled'}
                  </td>
                  <td className="py-3.5 text-right font-mono-md text-success tabular-nums whitespace-nowrap">
                    +₹{job.serviceFeeInr.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

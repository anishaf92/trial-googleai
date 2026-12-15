import React from 'react';
import { useEcosystem } from '../context/EcosystemContext';

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { route, setRoute, cart, setIsBagOpen, sosTickets, resetDemoState } = useEcosystem();

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const openSosCount = sosTickets.filter((t) => t.status === 'Searching').length;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Shared Top Navigation & Role-Selector Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setRoute('home')}
              className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md"
            >
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-[14px] bg-light-primary text-light-on-primary shrink-0">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  texture
                </span>
              </span>
              <div className="flex flex-col">
                <span className="font-headline-md text-light-primary leading-none whitespace-nowrap">
                  VastraSetu
                </span>
                <span className="font-label-md text-light-on-surface-variant whitespace-nowrap">
                  Direct Handloom Ecosystem
                </span>
              </div>
            </button>

            {totalBagCount > 0 && (
              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-[14px] bg-light-primary text-light-on-primary font-label-md whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span className="tabular-nums">Bag ({totalBagCount})</span>
              </button>
            )}
          </div>

          {/* Role-Selector Bar */}
          <nav aria-label="Role Selector" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setRoute('marketplace')}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[14px] border transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                route === 'marketplace'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  route === 'marketplace' ? 'text-light-on-primary' : 'text-light-primary'
                }`}
                aria-hidden="true"
              >
                storefront
              </span>
              <span className="font-label-lg">
                Shop Sarees (Buyer){totalBagCount > 0 ? ` · ${totalBagCount}` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRoute('weaver')}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[14px] border transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary ${
                route === 'weaver'
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant hover:bg-light-secondary hover:text-light-on-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                grid_view
              </span>
              <span className="font-label-lg">Weaver Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => setRoute('technician')}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[14px] border transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-tertiary ${
                route === 'technician'
                  ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                  : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  route === 'technician' ? 'text-light-on-tertiary' : 'text-light-tertiary'
                }`}
                aria-hidden="true"
              >
                build
              </span>
              <span className="font-label-lg">
                Join as Technician{openSosCount > 0 ? ` (${openSosCount})` : ''}
              </span>
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-light-surface-container-low border-t border-light-outline-variant py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-body-md text-light-on-surface-variant text-center sm:text-left">
            VastraSetu • Empowering Handloom Clusters Across India
          </span>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span className="font-label-md text-light-on-surface-variant tabular-nums">
              Weaver Helpline: 1800-425-LOOM
            </span>
            <button
              type="button"
              onClick={resetDemoState}
              className="font-label-md text-light-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

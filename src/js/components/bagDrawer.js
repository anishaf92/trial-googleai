import { escapeHtml, formatInr, renderResilientImg } from '../utils.js';

const checkoutDraft = {
  buyerName: '',
  buyerPhone: '',
  deliveryAddress: '',
  pinCode: '',
  paymentMode: 'UPI Direct',
  error: '',
};

export function renderBagDrawer(rootEl, state) {
  if (!state.isBagOpen) {
    rootEl.innerHTML = '';
    return;
  }

  const cartDetails = state.cart
    .map((item) => {
      const saree = state.sarees.find((s) => s.id === item.sareeId);
      return saree ? { ...item, saree } : null;
    })
    .filter(Boolean);

  const subtotal = cartDetails.reduce((sum, item) => sum + item.saree.priceInr * item.quantity, 0);
  const directWeaverPayout = Math.round(subtotal * 0.94);

  let bodyHtml = '';
  let footerHtml = '';

  if (state.confirmedOrder) {
    const order = state.confirmedOrder;
    bodyHtml = `
      <div class="alert-success stack-md">
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="material-symbols-outlined icon-28" aria-hidden="true">check_circle</span>
          <div>
            <span class="font-label-md" style="display:block;">Order Confirmed</span>
            <h3 class="font-title-lg">${escapeHtml(order.orderNumber)}</h3>
          </div>
        </div>
        <p class="font-body-md">
          Preparing cluster dispatch directly from artisan weaver home(s).
          ${formatInr(order.weaverPayoutInr)} has been allocated directly to the weaving cluster.
        </p>
        <div class="stack-sm" style="padding-top:12px;border-top:1px solid rgba(0,33,15,0.2);">
          <span>Buyer: ${escapeHtml(order.buyerName)}</span>
          <span>Dispatch to: ${escapeHtml(order.deliveryAddress)} — ${escapeHtml(order.pinCode)}</span>
          <span>Payment: ${escapeHtml(order.paymentMode)}</span>
          <span class="font-mono-md">Total Paid: ${formatInr(order.totalInr)}</span>
        </div>
        <button type="button" class="btn btn-success" data-close-bag="true">
          Continue Exploring Sarees
        </button>
      </div>
    `;
  } else if (cartDetails.length === 0) {
    bodyHtml = `
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:48px 0;">
        <span class="material-symbols-outlined icon-48 text-muted" aria-hidden="true">shopping_bag</span>
        <h3 class="font-title-lg">Your Saree Bag is Empty</h3>
        <p class="font-body-md text-muted" style="max-width:20rem;">
          Explore authentic handloom weaves from Kanchipuram, Varanasi, Pochampally, and more.
        </p>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="stack-md">
        ${cartDetails
          .map(
            ({ saree, quantity }) => `
            <div class="panel-low" style="padding:14px;display:flex;gap:14px;align-items:center;">
              ${renderResilientImg({
                src: saree.imageUrl,
                alt: saree.title,
                className: 'avatar-lg',
                fallbackLabel: saree.cluster,
              })}
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
                <h3 class="font-title-md truncate">${escapeHtml(saree.title)}</h3>
                <span class="font-label-md text-muted truncate">
                  ${escapeHtml(saree.weaverName)} · ${escapeHtml(saree.cluster)}
                </span>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
                  <span class="font-mono-md text-primary">${formatInr(saree.priceInr * quantity)}</span>
                  <div style="display:inline-flex;align-items:center;gap:6px;">
                    <button
                      type="button"
                      class="icon-btn"
                      style="width:32px;height:32px;"
                      aria-label="Decrease quantity for ${escapeHtml(saree.title)}"
                      data-cart-qty="${escapeHtml(saree.id)}"
                      data-delta="-1"
                    >-</button>
                    <span class="font-mono-md" style="width:24px;text-align:center;">${quantity}</span>
                    <button
                      type="button"
                      class="icon-btn"
                      style="width:32px;height:32px;"
                      aria-label="Increase quantity for ${escapeHtml(saree.title)}"
                      data-cart-qty="${escapeHtml(saree.id)}"
                      data-delta="1"
                    >+</button>
                    <button
                      type="button"
                      class="icon-btn"
                      style="width:32px;height:32px;color:var(--color-error);border-color:transparent;background:transparent;"
                      aria-label="Remove ${escapeHtml(saree.title)}"
                      data-cart-remove="${escapeHtml(saree.id)}"
                    >
                      <span class="material-symbols-outlined icon-18" aria-hidden="true">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `,
          )
          .join('')}
      </div>

      <div class="panel-low stack-sm" style="gap:8px;">
        <div style="display:flex;justify-content:space-between;">
          <span class="text-muted">Direct Weaver Payout (94%)</span>
          <span class="font-mono-md text-success">${formatInr(directWeaverPayout)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span class="text-muted">Insured Handloom Cluster Shipping</span>
          <span class="font-label-md text-success">Complimentary</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--color-outline-variant);">
          <span class="font-title-md">Total Payable</span>
          <span class="font-mono-md text-primary" style="font-size:18px;">${formatInr(subtotal)}</span>
        </div>
      </div>

      <form id="direct-checkout-form" class="stack-sm" style="gap:12px;">
        <h3 class="font-title-md">Delivery &amp; Payment</h3>

        ${
          checkoutDraft.error
            ? `<p class="alert-error font-body-md">${escapeHtml(checkoutDraft.error)}</p>`
            : ''
        }

        <label class="field">
          <span class="font-label-md text-muted">Full Name</span>
          <input
            type="text"
            name="buyerName"
            class="input"
            value="${escapeHtml(checkoutDraft.buyerName)}"
            placeholder="e.g. Ananya Deshmukh"
          />
        </label>

        <div class="grid-2" style="gap:12px;">
          <label class="field">
            <span class="font-label-md text-muted">Mobile Number</span>
            <input
              type="tel"
              name="buyerPhone"
              class="input"
              value="${escapeHtml(checkoutDraft.buyerPhone)}"
              placeholder="+91 98XXX XXXXX"
            />
          </label>
          <label class="field">
            <span class="font-label-md text-muted">PIN Code</span>
            <input
              type="text"
              name="pinCode"
              class="input"
              value="${escapeHtml(checkoutDraft.pinCode)}"
              placeholder="500034"
            />
          </label>
        </div>

        <label class="field">
          <span class="font-label-md text-muted">Delivery Address</span>
          <textarea
            name="deliveryAddress"
            rows="2"
            class="textarea"
            placeholder="House/Flat No, Street, Landmark, City"
          >${escapeHtml(checkoutDraft.deliveryAddress)}</textarea>
        </label>

        <div class="grid-2" style="gap:8px;">
          ${['UPI Direct', 'Cash on Delivery']
            .map(
              (mode) => `
              <button
                type="button"
                class="btn btn-sm ${checkoutDraft.paymentMode === mode ? 'btn-secondary' : 'btn-outline'}"
                data-payment-mode="${escapeHtml(mode)}"
              >
                ${escapeHtml(mode)}
              </button>
            `,
            )
            .join('')}
        </div>
      </form>
    `;

    footerHtml = `
      <div class="drawer-footer">
        <button type="submit" form="direct-checkout-form" class="btn btn-lg btn-primary" style="width:100%;">
          <span class="material-symbols-outlined icon-20" aria-hidden="true">verified</span>
          <span class="tabular-nums">Confirm Direct Order · ${formatInr(subtotal)}</span>
        </button>
      </div>
    `;
  }

  rootEl.innerHTML = `
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Direct Saree Shopping Bag"
      class="drawer-backdrop"
      data-bag-backdrop="true"
    >
      <div class="drawer-panel">
        <div class="modal-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="material-symbols-outlined icon-22 text-primary" aria-hidden="true">shopping_bag</span>
            <h2 class="font-title-lg">Direct Saree Bag</h2>
          </div>
          <button type="button" class="icon-btn" aria-label="Close shopping bag" data-close-bag="true">
            <span class="material-symbols-outlined icon-20" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="drawer-body">${bodyHtml}</div>
        ${footerHtml}
      </div>
    </div>
  `;
}

export function bindBagDrawerEvents(rootEl, { getState, Actions }) {
  rootEl.addEventListener('input', (e) => {
    const field = e.target.closest('input[name], textarea[name]');
    if (!field) return;
    checkoutDraft[field.name] = field.value;
  });

  rootEl.addEventListener('click', async (e) => {
    const backdrop = e.target.closest('[data-bag-backdrop="true"]');
    if (backdrop && e.target === backdrop) {
      checkoutDraft.error = '';
      Actions.setBagOpen(false);
      return;
    }

    if (e.target.closest('[data-close-bag="true"]')) {
      checkoutDraft.error = '';
      Actions.setBagOpen(false);
      return;
    }

    const qtyBtn = e.target.closest('[data-cart-qty]');
    if (qtyBtn) {
      const sareeId = qtyBtn.getAttribute('data-cart-qty');
      const delta = Number(qtyBtn.getAttribute('data-delta'));
      await Actions.updateCartQuantity(sareeId, delta);
      return;
    }

    const removeBtn = e.target.closest('[data-cart-remove]');
    if (removeBtn) {
      const sareeId = removeBtn.getAttribute('data-cart-remove');
      await Actions.removeFromCart(sareeId);
      return;
    }

    const modeBtn = e.target.closest('[data-payment-mode]');
    if (modeBtn) {
      checkoutDraft.paymentMode = modeBtn.getAttribute('data-payment-mode');
      renderBagDrawer(rootEl, getState());
    }
  });

  rootEl.addEventListener('submit', async (e) => {
    if (e.target.id !== 'direct-checkout-form') return;
    e.preventDefault();

    const { buyerName, buyerPhone, deliveryAddress, pinCode, paymentMode } = checkoutDraft;
    if (!buyerName.trim() || !buyerPhone.trim() || !deliveryAddress.trim() || !pinCode.trim()) {
      checkoutDraft.error = 'Please enter your name, phone number, delivery address, and PIN code.';
      renderBagDrawer(rootEl, getState());
      return;
    }

    checkoutDraft.error = '';
    await Actions.placeDirectOrder({
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      pinCode: pinCode.trim(),
      paymentMode,
    });
    checkoutDraft.buyerName = '';
    checkoutDraft.buyerPhone = '';
    checkoutDraft.deliveryAddress = '';
    checkoutDraft.pinCode = '';
  });
}

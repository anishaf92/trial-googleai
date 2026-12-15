import React, { useState } from 'react';
import { ResilientImage } from './ResilientImage';
import { useEcosystem } from '../context/EcosystemContext';
import type { DirectOrder } from '../types/ecosystem';

export function BagDrawer() {
  const {
    isBagOpen,
    setIsBagOpen,
    cart,
    sarees,
    updateCartQuantity,
    removeFromCart,
    placeDirectOrder,
  } = useEcosystem();

  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMode, setPaymentMode] = useState<'UPI Direct' | 'Cash on Delivery'>('UPI Direct');
  const [confirmedOrder, setConfirmedOrder] = useState<DirectOrder | null>(null);
  const [formError, setFormError] = useState('');

  if (!isBagOpen) return null;

  const cartDetails = cart
    .map((item) => {
      const saree = sarees.find((s) => s.id === item.sareeId);
      return saree ? { ...item, saree } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = cartDetails.reduce(
    (sum, item) => sum + item.saree.priceInr * item.quantity,
    0,
  );
  const directWeaverPayout = Math.round(subtotal * 0.94);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !deliveryAddress.trim() || !pinCode.trim()) {
      setFormError('Please enter your name, phone number, delivery address, and PIN code.');
      return;
    }
    setFormError('');
    const created = placeDirectOrder({
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      pinCode: pinCode.trim(),
      paymentMode,
    });
    setConfirmedOrder(created);
  };

  const closeDrawer = () => {
    setIsBagOpen(false);
    setConfirmedOrder(null);
    setFormError('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Direct Saree Shopping Bag"
      className="fixed inset-0 z-50 bg-black/50 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <div className="w-full max-w-lg bg-light-surface-container-lowest h-full flex flex-col border-l border-light-outline-variant">
        <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-title-lg text-light-on-surface">Direct Saree Bag</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="inline-flex items-center justify-center w-10 h-10 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {confirmedOrder ? (
            <div className="p-6 rounded-[18px] bg-success-container text-on-success-container border border-light-outline-variant flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  check_circle
                </span>
                <div>
                  <span className="font-label-md block">Order Confirmed</span>
                  <h3 className="font-title-lg">{confirmedOrder.orderNumber}</h3>
                </div>
              </div>
              <p className="font-body-md">
                Preparing cluster dispatch directly from artisan weaver home(s). ₹
                {confirmedOrder.weaverPayoutInr.toLocaleString('en-IN')} has been allocated
                directly to the weaving cluster.
              </p>
              <div className="pt-3 border-t border-on-success-container/20 flex flex-col gap-1.5 font-body-md">
                <span>Buyer: {confirmedOrder.buyerName}</span>
                <span>
                  Dispatch to: {confirmedOrder.deliveryAddress} — {confirmedOrder.pinCode}
                </span>
                <span>Payment: {confirmedOrder.paymentMode}</span>
                <span className="font-mono-md tabular-nums">
                  Total Paid: ₹{confirmedOrder.totalInr.toLocaleString('en-IN')}
                </span>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="min-h-[48px] px-5 py-2.5 rounded-[14px] bg-success text-on-success font-label-lg"
              >
                Continue Exploring Sarees
              </button>
            </div>
          ) : cartDetails.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <span
                className="material-symbols-outlined text-[48px] text-light-outline"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <h3 className="font-title-lg text-light-on-surface">Your Saree Bag is Empty</h3>
              <p className="font-body-md text-light-on-surface-variant max-w-xs">
                Explore authentic handloom weaves from Kanchipuram, Varanasi, Pochampally, and
                more.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                {cartDetails.map(({ saree, quantity }) => (
                  <div
                    key={saree.id}
                    className="p-3.5 rounded-[18px] border border-light-outline-variant bg-light-surface-container-low flex gap-4 items-center"
                  >
                    <ResilientImage
                      src={saree.imageUrl}
                      alt={saree.title}
                      className="w-20 h-20 rounded-[14px] object-cover shrink-0 border border-light-outline-variant"
                      fallbackLabel={saree.cluster}
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <h3 className="font-title-md text-light-on-surface truncate">
                        {saree.title}
                      </h3>
                      <span className="font-label-md text-light-on-surface-variant truncate">
                        {saree.weaverName} · {saree.cluster}
                      </span>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="font-mono-md text-light-primary tabular-nums">
                          ₹{(saree.priceInr * quantity).toLocaleString('en-IN')}
                        </span>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(saree.id, -1)}
                            aria-label={`Decrease quantity for ${saree.title}`}
                            className="w-8 h-8 rounded-[10px] border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center font-label-lg"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-mono-md tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(saree.id, 1)}
                            aria-label={`Increase quantity for ${saree.title}`}
                            className="w-8 h-8 rounded-[10px] border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center font-label-lg"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(saree.id)}
                            aria-label={`Remove ${saree.title}`}
                            className="w-8 h-8 rounded-[10px] text-light-error hover:bg-light-error-container flex items-center justify-center ml-1"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payout & Shipping Summary */}
              <div className="p-4 rounded-[18px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <div className="flex items-center justify-between font-body-md">
                  <span className="text-light-on-surface-variant">Direct Weaver Payout (94%)</span>
                  <span className="font-mono-md text-success tabular-nums">
                    ₹{directWeaverPayout.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between font-body-md">
                  <span className="text-light-on-surface-variant">
                    Insured Handloom Cluster Shipping
                  </span>
                  <span className="font-label-md text-success">Complimentary</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-title-md text-light-on-surface">Total Payable</span>
                  <span className="font-mono-md text-[18px] text-light-primary tabular-nums">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Direct Checkout Form */}
              <form id="direct-checkout-form" onSubmit={handleCheckout} className="flex flex-col gap-3">
                <h3 className="font-title-md text-light-on-surface">Delivery &amp; Payment</h3>

                {formError && (
                  <p className="p-3 rounded-[10px] bg-light-error-container text-light-on-error-container font-body-md">
                    {formError}
                  </p>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label-md text-light-on-surface-variant">Full Name</span>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Ananya Deshmukh"
                    className="min-h-[44px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-body-md"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label-md text-light-on-surface-variant">
                      Mobile Number
                    </span>
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="min-h-[44px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label-md text-light-on-surface-variant">PIN Code</span>
                    <input
                      type="text"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="500034"
                      className="min-h-[44px] px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-body-md"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label-md text-light-on-surface-variant">
                    Delivery Address
                  </span>
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House/Flat No, Street, Landmark, City"
                    className="px-3.5 py-2 rounded-[14px] border border-light-outline-variant bg-light-surface-container-lowest font-body-md"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {(['UPI Direct', 'Cash on Delivery'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`min-h-[44px] px-3 py-2 rounded-[14px] border font-label-md transition-colors ${
                        paymentMode === mode
                          ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary'
                          : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </form>
            </>
          )}
        </div>

        {!confirmedOrder && cartDetails.length > 0 && (
          <div className="p-6 border-t border-light-outline-variant bg-light-surface-container-low">
            <button
              type="submit"
              form="direct-checkout-form"
              className="w-full min-h-[52px] px-6 py-3 rounded-[14px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label-lg inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                verified
              </span>
              <span className="tabular-nums">
                Confirm Direct Order · ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

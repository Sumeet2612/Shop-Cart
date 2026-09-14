import { AlertCircle, CheckCircle2, ShieldCheck, Sparkles, Tag, TicketPercent, X } from 'lucide-react'

const formatRupees = (value) => `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const Ordersummary = ({
  subtotal,
  discountedSubtotal,
  itemCount,
  deliveryFee,
  serviceFee,
  tax,
  tip,
  total,
  useCredit,
  deliveryMethod,
  couponCode,
  couponStatus,
  discountAmount,
  appliedCoupons,
  setCouponCode,
  setTip,
  setUseCredit,
  setDeliveryMethod,
  onApplyCoupon,
  onRemoveCoupon,
}) => {
  return (
    <div className='space-y-4'>
      {/* Coupon Box */}
      <div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm'>
        <div className='mb-3 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='rounded-lg bg-amber-50 p-1.5 text-amber-600 border border-amber-200/60'>
              <TicketPercent className='h-4 w-4' />
            </div>
            <p className='text-xs font-bold uppercase tracking-wider text-slate-700'>Promo / Coupon Code</p>
          </div>
          {appliedCoupons?.length ? <Sparkles className='h-4 w-4 text-emerald-500' /> : null}
        </div>

        <div className='flex gap-2'>
          <input
            type='text'
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
            placeholder='SAVE10, FLAT200...'
            className='h-10 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20'
            onKeyDown={(event) => {
              if (event.key === 'Enter') onApplyCoupon()
            }}
            aria-label='Coupon code'
          />

          <button
            type='button'
            onClick={onApplyCoupon}
            className='h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-amber-500'
          >
            Apply
          </button>
        </div>

        {couponStatus?.message ? (
          <div
            className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
              couponStatus.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : couponStatus.type === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {couponStatus.type === 'success' ? <CheckCircle2 size={15} className="shrink-0 mt-0.5" /> : <AlertCircle size={15} className="shrink-0 mt-0.5" />}
            <span>{couponStatus.message}</span>
          </div>
        ) : null}

        {appliedCoupons?.length ? (
          <div className='mt-3 flex flex-wrap gap-1.5'>
            {appliedCoupons.map((code) => (
              <span
                key={code}
                className='inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200'
              >
                <Tag size={11} />
                {code}
                <button
                  type='button'
                  onClick={() => onRemoveCoupon(code)}
                  className='rounded-md p-0.5 transition hover:bg-amber-200'
                  aria-label={`Remove coupon ${code}`}
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Summary Card */}
      <aside className='rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4'>
        <div className='flex items-center justify-between border-b border-slate-100 pb-3'>
          <div>
            <p className='text-[10px] font-extrabold uppercase tracking-widest text-amber-700'>Order Breakdown</p>
            <h3 className='text-lg font-extrabold text-[var(--navy)] tracking-tight mt-0.5'>Summary</h3>
          </div>
          <div className='rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700'>
            {itemCount} item{itemCount === 1 ? '' : 's'}
          </div>
        </div>

        <div className='space-y-2.5 text-xs font-medium'>
          <div className='flex items-center justify-between text-slate-600'>
            <span>Subtotal</span>
            <span className='font-semibold text-slate-900'>{formatRupees(subtotal)}</span>
          </div>

          {discountAmount > 0 ? (
            <div className='flex items-center justify-between text-emerald-700 font-bold'>
              <span>Coupon Discount</span>
              <span>-{formatRupees(discountAmount)}</span>
            </div>
          ) : null}

          <div className='flex items-center justify-between text-slate-600'>
            <span>Net subtotal</span>
            <span className='font-semibold text-slate-900'>{formatRupees(discountedSubtotal)}</span>
          </div>
        </div>

        {/* Delivery options */}
        <div className='rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5'>
          <p className='text-xs font-bold text-slate-700 uppercase tracking-wider'>Delivery Option</p>

          <label className='flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200'>
            <span className='flex items-center gap-2'>
              <input
                type='radio'
                name='delivery'
                checked={deliveryMethod === 'delivery'}
                onChange={() => setDeliveryMethod('delivery')}
                className='h-3.5 w-3.5 accent-amber-500'
              />
              Standard Express Delivery
            </span>
            <span className='font-bold text-slate-900'>{formatRupees(deliveryFee)}</span>
          </label>

          <div className='flex items-center justify-between gap-2'>
            <label className='flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700'>
              <input
                type='radio'
                name='delivery'
                checked={deliveryMethod === 'pickup'}
                onChange={() => setDeliveryMethod('pickup')}
                className='h-3.5 w-3.5 accent-amber-500'
              />
              Self Pickup
            </label>

            <select className='rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 outline-none'>
              <option>Asap</option>
              <option>10 AM</option>
              <option>12 PM</option>
              <option>3 PM</option>
            </select>
          </div>
        </div>

        {/* Tip section */}
        <div className='rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2'>
          <div className='flex items-center justify-between'>
            <p className='text-xs font-bold text-slate-700 uppercase tracking-wider'>Delivery Tip</p>
            <span className='text-[10px] font-bold uppercase tracking-wider text-slate-400'>Optional</span>
          </div>

          <div className='grid grid-cols-2 gap-2'>
            {[
              { value: 0, label: 'No tip' },
              { value: 20, label: '₹20' },
              { value: 40, label: '₹40' },
              { value: 70, label: '₹70' }
            ].map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  tip === option.value
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <input
                  type='radio'
                  name='tip'
                  checked={tip === option.value}
                  onChange={() => setTip(option.value)}
                  className='h-3.5 w-3.5 accent-amber-500'
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        {/* Fees & credits */}
        <div className='space-y-2.5 text-xs text-slate-600 pt-1'>
          <div className='flex items-center justify-between'>
            <span>Service Fee (3%)</span>
            <span className='font-semibold text-slate-900'>{formatRupees(serviceFee)}</span>
          </div>

          <div className='flex items-center justify-between'>
            <span>GST Tax (12%)</span>
            <span className='font-semibold text-slate-900'>{formatRupees(tax)}</span>
          </div>

          <label className='flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs'>
            <span className='flex items-center gap-2 text-slate-700 font-medium'>
              <input
                type='checkbox'
                checked={useCredit}
                onChange={() => setUseCredit(!useCredit)}
                className='h-3.5 w-3.5 accent-amber-500'
              />
              Store Credit
            </span>
            <span className='font-bold text-emerald-700'>-₹80.00</span>
          </label>
        </div>

        {/* Total Payable Box */}
        <div className='rounded-xl bg-[var(--navy)] p-4 text-white shadow-md'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-[10px] font-bold uppercase tracking-widest text-slate-400'>Total Amount Payable</p>
              <p className='mt-0.5 text-2xl font-extrabold tracking-tight text-white'>{formatRupees(total)}</p>
            </div>
            <div className='rounded-full bg-white/10 p-2 text-amber-400'>
              <ShieldCheck className='h-5 w-5' />
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default Ordersummary

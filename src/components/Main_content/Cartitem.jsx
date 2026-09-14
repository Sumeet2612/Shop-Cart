import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'

const formatRupees = (value) => `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const Cartitem = ({ items, onIncrement, onDecrement, onRemove }) => {
  if (!items.length) {
    return (
      <div className='rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center'>
        <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm'>
          <ShoppingBag className='h-5 w-5 text-amber-500' />
        </div>
        <p className='text-base font-semibold text-slate-800'>Your cart is empty</p>
        <p className='mt-1 text-xs text-slate-500'>Add products from our catalog to get started.</p>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {items.map((elem) => {
        const discountedPrice = Math.round(elem.originalPrice * (1 - elem.discountPercent / 100))

        return (
          <div
            key={elem.id}
            className='flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:border-amber-300 sm:flex-row sm:items-center'
          >
            <div className='overflow-hidden rounded-xl bg-[var(--surface-muted)] p-2 border border-slate-100 flex items-center justify-center shrink-0'>
              <img src={elem.img} alt={elem.name} className='h-24 w-24 object-contain mix-blend-multiply transition duration-300 hover:scale-105' />
            </div>

            <div className='flex-1 min-w-0'>
              <div className='flex flex-wrap items-start justify-between gap-2'>
                <div>
                  <p className='text-xs font-bold text-amber-700 uppercase tracking-wider'>{elem.category}</p>
                  <p className='text-sm font-bold text-slate-900 truncate'>{elem.name}</p>
                </div>
                <button
                  type='button'
                  onClick={() => onRemove(elem.id)}
                  className='inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600'
                  aria-label={`Remove ${elem.name}`}
                >
                  <Trash2 size={12} />
                  Remove
                </button>
              </div>

              <div className='mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500'>
                <span className='rounded-md bg-slate-100 px-2 py-0.5 font-medium'>Color: {elem.color}</span>
                <span className='rounded-md bg-slate-100 px-2 py-0.5 font-medium'>Size: {elem.size}</span>
              </div>

              <div className='mt-2.5 flex flex-wrap items-baseline gap-2'>
                <span className='text-base font-bold text-[var(--navy)]'>{formatRupees(discountedPrice)}</span>
                <span className='text-xs text-slate-400 line-through'>{formatRupees(elem.originalPrice)}</span>
                <span className='rounded-md bg-amber-50 border border-amber-200/60 px-2 py-0.5 text-[10px] font-bold text-amber-800'>
                  {elem.discountPercent}% OFF
                </span>
              </div>
            </div>

            <div className='flex items-center justify-between gap-3 rounded-xl bg-slate-50/80 p-2.5 sm:min-w-[140px] sm:flex-col sm:items-end sm:justify-center border border-slate-100'>
              <div className='flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm'>
                <button
                  type='button'
                  onClick={() => onDecrement(elem.id)}
                  className='flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 transition'
                  aria-label={`Decrease quantity of ${elem.name}`}
                >
                  <Minus size={11} />
                </button>
                <span className='min-w-4 text-center text-xs font-bold text-slate-800'>{elem.quantity}</span>
                <button
                  type='button'
                  onClick={() => onIncrement(elem.id)}
                  className='flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-white hover:bg-amber-600 transition'
                  aria-label={`Increase quantity of ${elem.name}`}
                >
                  <Plus size={11} />
                </button>
              </div>
              <p className='text-xs font-extrabold text-[var(--navy)] sm:mt-1'>
                {formatRupees(discountedPrice * elem.quantity)}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Cartitem

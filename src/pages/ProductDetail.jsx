import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight, Minus, Plus, RefreshCw, ShoppingBag, Star } from 'lucide-react'
import { fetchProductById, getProductById, getSalePrice } from '../data/products'
import { useCart } from '../context/CartContext'

const formatRupees = (value) => `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const ProductDetail = () => {
  const { productId } = useParams()
  const { addItem, items } = useCart()
  const navigate = useNavigate()
  const [product, setProduct] = useState(() => getProductById(productId))
  const [isLoadingProduct, setIsLoadingProduct] = useState(true)
  const [productError, setProductError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(product?.img)

  useEffect(() => {
    let isMounted = true

    const loadProduct = async () => {
      setIsLoadingProduct(true)
      setProductError('')

      try {
        const productFromApi = await fetchProductById(productId)
        if (!isMounted) return

        setProduct(productFromApi || getProductById(productId) || null)
      } catch (error) {
        if (!isMounted) return
        setProduct(getProductById(productId) || null)
        setProductError('We could not refresh this product. Please try again.')
      } finally {
        if (isMounted) {
          setIsLoadingProduct(false)
        }
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [productId])

  useEffect(() => {
    setActiveImage(product?.img)
  }, [product])

  const inCart = useMemo(
    () => items.find((item) => String(item.productId) === String(productId))?.quantity || 0,
    [items, productId]
  )

  if (isLoadingProduct) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="shimmer h-[440px] rounded-2xl bg-slate-100" />
            <div className="space-y-4">
              <div className="shimmer h-4 w-24 rounded-lg bg-slate-100" />
              <div className="shimmer h-8 w-3/4 rounded-lg bg-slate-100" />
              <div className="shimmer h-4 w-1/3 rounded-lg bg-slate-100" />
              <div className="shimmer h-20 rounded-xl bg-slate-100" />
              <div className="shimmer h-8 w-1/3 rounded-lg bg-slate-100" />
              <div className="shimmer h-12 w-full rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500 mb-4">
          <ShoppingBag size={28} />
        </div>
        <h1 className="text-2xl font-extrabold text-[var(--navy)] tracking-tight">Product not found</h1>
        <p className="mt-1 text-sm text-slate-500">The product you are looking for does not exist or has been removed.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-amber-600 transition">
          Return to Catalogue
        </Link>
      </div>
    )
  }

  const salePrice = getSalePrice(product)
  const inStock = product.stock > 0

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        <Link to="/" className="hover:text-slate-700 transition">Home</Link>
        <ChevronRight size={13} className="text-slate-300" />
        <span className="hover:text-slate-700 transition">{product.category}</span>
        <ChevronRight size={13} className="text-slate-300" />
        <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-none">{product.name}</span>
      </nav>

      {productError ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>{productError}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      ) : null}

      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm grid gap-10 lg:grid-cols-2 items-start">
        {/* Left: Studio Image Stage */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-[var(--surface-muted)] p-8 flex items-center justify-center min-h-[380px] sm:min-h-[440px]">
            <img
              src={activeImage || product.img}
              alt={product.name}
              className="max-h-[380px] w-full object-contain mix-blend-multiply transition duration-300 hover:scale-105"
            />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {(product.images || [product.img]).map((image, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border p-2 bg-[var(--surface-muted)] transition ${
                  activeImage === image ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <img src={image} alt={`${product.name} thumbnail ${idx + 1}`} className="h-full w-full object-contain mix-blend-multiply" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block">
              {product.category}
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[var(--navy)] tracking-tight">
              {product.name}
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                <Star size={13} className="fill-amber-500 text-amber-500" />
                {product.rating} Rating
              </span>
              <span className="text-slate-300">•</span>
              <span className={`text-xs font-bold ${inStock ? 'text-emerald-700' : 'text-rose-600'}`}>
                {inStock ? `In Stock (${product.stock} units)` : 'Out of stock'}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed border-t border-b border-slate-100 py-4">
            {product.description}
          </p>

          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[var(--navy)] tracking-tight">
                {formatRupees(salePrice)}
              </span>
              {product.originalPrice > salePrice && (
                <span className="text-base text-slate-400 line-through font-medium">
                  {formatRupees(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium">Includes all taxes. Free shipping on orders over ₹499.</p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2">
              <span className="text-slate-400 font-normal">Color: </span>{product.color}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2">
              <span className="text-slate-400 font-normal">Size: </span>{product.size}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity:</span>
            <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 py-1.5 shadow-sm">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition disabled:opacity-40"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
              >
                <Minus size={13} />
              </button>
              <span className="w-8 text-center text-sm font-bold text-slate-800">{quantity}</span>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-amber-500 transition disabled:opacity-40"
                onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
                disabled={quantity >= product.stock}
              >
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => addItem(product, quantity)}
              className="flex-1 rounded-xl bg-amber-500 px-6 py-3.5 text-xs font-bold tracking-wider text-white shadow-md transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-300 uppercase flex items-center justify-center gap-2"
            >
              <ShoppingBag size={16} />
              Add {quantity} to Cart
            </button>
            <button
              type="button"
              onClick={() => navigate('/#cart-section')}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-xs font-bold tracking-wider text-slate-800 shadow-sm transition hover:bg-slate-50 uppercase"
            >
              View Cart {inCart ? `(${inCart})` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail

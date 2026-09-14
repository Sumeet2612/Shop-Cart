import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, RefreshCw, Search, SlidersHorizontal, Star, ShoppingBag, ArrowRight, Check } from 'lucide-react'
import Cartitem from './Cartitem'
import Ordersummary from './Ordersummary'
import { fetchCategories, fetchProducts, products, getSalePrice } from '../../data/products'
import { useCart } from '../../context/CartContext'

const formatRupees = (value) => `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const genericSearchTerms = new Set(['shoe', 'shoes', 'sneaker', 'sneakers', 'show', 'shows'])

const normalizeSearchValue = (value) => String(value)
  .toLowerCase()
  .replace(/one\s*8/g, 'one8')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()

const getSearchTokens = (value) => normalizeSearchValue(value)
  .split(' ')
  .filter((token) => token && !genericSearchTerms.has(token))

const getProductSearchText = (product) => normalizeSearchValue([
  product.name,
  product.category,
  `${product.category} shoes`,
  product.color,
  product.size
].join(' '))

const createEmptyShippingForm = () => ({
  fullName: '',
  email: '',
  address: '',
  city: '',
  state: '',
  zipCode: ''
})

const createEmptyPaymentForm = () => ({
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvv: ''
})

const MainContent = () => {
  const steps = ['Cart Review', 'Shipping Info', 'Payment', 'Order Confirmation']
  const {
    items,
    filters,
    addItem,
    removeItem,
    updateQuantity,
    applyCartCoupon,
    removeCoupon,
    setFilters,
    itemCount,
    subtotal,
    discountSummary,
    rejectedDiscounts
  } = useCart()

  const [currentStep, setCurrentStep] = useState(0)
  const [catalogProducts, setCatalogProducts] = useState(products)
  const [availableCategories, setAvailableCategories] = useState(['All'])
  const [totalProducts, setTotalProducts] = useState(products.length)
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [productError, setProductError] = useState('')
  const [searchTerm, setSearchTerm] = useState(filters.search)
  const [tip, setTip] = useState(0)
  const [deliveryMethod, setDeliveryMethod] = useState('delivery')
  const [useCredit, setUseCredit] = useState(true)
  const [couponCode, setCouponCode] = useState('')
  const [couponStatus, setCouponStatus] = useState({
    type: 'idle',
    message: 'Try SAVE10, FLAT200, FASHION20, BOGOBOOKS, or BIG500.'
  })
  const [shippingForm, setShippingForm] = useState(createEmptyShippingForm())
  const [paymentForm, setPaymentForm] = useState(createEmptyPaymentForm())
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setFilters({ search: searchTerm })
    }, 300)

    return () => window.clearTimeout(timeoutId)
  }, [searchTerm, setFilters])

  useEffect(() => {
    let isMounted = true

    const loadCategories = async () => {
      try {
        const categories = await fetchCategories()
        if (!isMounted) return
        setAvailableCategories(['All', ...categories])
      } catch {
        if (!isMounted) return
        setAvailableCategories(['All'])
      }
    }

    loadCategories()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadProducts = async () => {
      setIsLoadingProducts(true)
      setProductError('')

      try {
        const response = await fetchProducts({
          limit: 20,
          skip: 0,
          category: filters.category === 'All' ? '' : filters.category,
          q: filters.search
        })

        if (!isMounted) return

        setCatalogProducts(response.items)
        setTotalProducts(response.total || response.items.length)
      } catch (error) {
        if (!isMounted) return
        setCatalogProducts(products)
        setTotalProducts(products.length)
        setProductError('Unable to load the latest catalogue. Please try again.')
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false)
        }
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [filters.category, filters.search])

  useEffect(() => {
    if (!rejectedDiscounts.length) return
    setCouponStatus({
      type: 'error',
      message: rejectedDiscounts.map((item) => `${item.code}: ${item.reason}`).join(' ')
    })
  }, [rejectedDiscounts])

  const categories = useMemo(() => availableCategories, [availableCategories])
  const catalogSummary = useMemo(
    () => `${catalogProducts.length} of ${totalProducts} products · ${new Set(catalogProducts.map((product) => product.category)).size} visible categories`,
    [catalogProducts, totalProducts]
  )

  const cartQuantityById = useMemo(() => {
    return items.reduce((cartMap, item) => {
      cartMap[item.productId] = item.quantity
      return cartMap
    }, {})
  }, [items])

  const visibleProducts = useMemo(() => {
    const searchTokens = getSearchTokens(filters.search)

    return catalogProducts
      .filter((product) => {
        const matchesCategory = filters.category === 'All' || product.category === filters.category
        const matchesPrice = getSalePrice(product) <= Number(filters.maxPrice)
        const productSearchText = getProductSearchText(product)
        const matchesSearch = !searchTokens.length || searchTokens.every((token) => productSearchText.includes(token))

        return matchesCategory && matchesPrice && matchesSearch
      })
      .sort((firstProduct, secondProduct) => {
        if (filters.sortBy === 'price-low-high') return getSalePrice(firstProduct) - getSalePrice(secondProduct)
        if (filters.sortBy === 'price-high-low') return getSalePrice(secondProduct) - getSalePrice(firstProduct)
        if (filters.sortBy === 'rating') return secondProduct.rating - firstProduct.rating
        if (filters.sortBy === 'name-asc') return firstProduct.name.localeCompare(secondProduct.name)
        return new Date(secondProduct.createdAt) - new Date(firstProduct.createdAt)
      })
  }, [catalogProducts, filters])

  const handleLoadMore = async () => {
    if (isLoadingMore) return

    const nextSkip = catalogProducts.length
    setIsLoadingMore(true)

    try {
      const response = await fetchProducts({
        limit: 20,
        skip: nextSkip,
        category: filters.category === 'All' ? '' : filters.category,
        q: filters.search
      })

      const mergedProducts = [...catalogProducts, ...response.items]
      setCatalogProducts(mergedProducts)
      setTotalProducts(response.total || mergedProducts.length)
    } catch (error) {
      setProductError('Unable to load more products. Please try again.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const handleApplyCoupon = () => {
    const result = applyCartCoupon(couponCode)

    if (result.success) {
      setCouponStatus({
        type: 'success',
        message: `${result.appliedCoupon} applied. You saved ${formatRupees(result.discount)}.`
      })
      setCouponCode('')
      return
    }

    setCouponStatus({ type: 'error', message: result.message })
  }

  const handleRemoveCoupon = (codeToRemove) => {
    removeCoupon(codeToRemove)
    setCouponStatus({ type: 'success', message: `${codeToRemove} removed.` })
  }

  const validateShipping = () => {
    const nextErrors = {}

    if (!shippingForm.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!shippingForm.email.trim()) nextErrors.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingForm.email)) nextErrors.email = 'Please enter a valid email.'
    if (!shippingForm.address.trim()) nextErrors.address = 'Street address is required.'
    if (!shippingForm.city.trim()) nextErrors.city = 'City is required.'
    if (!shippingForm.state.trim()) nextErrors.state = 'State is required.'
    if (!shippingForm.zipCode.trim()) nextErrors.zipCode = 'ZIP code is required.'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const validatePayment = () => {
    const nextErrors = {}

    if (!paymentForm.cardName.trim()) nextErrors.cardName = 'Cardholder name is required.'
    if (!/^\d{16}$/.test(paymentForm.cardNumber.replace(/\s/g, ''))) nextErrors.cardNumber = 'Card number must be 16 digits.'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentForm.expiry)) nextErrors.expiry = 'Use MM/YY format.'
    if (!/^\d{3,4}$/.test(paymentForm.cvv)) nextErrors.cvv = 'CVV must be 3 or 4 digits.'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNextStep = () => {
    if (currentStep === 0) {
      if (!items.length) {
        setErrors({ cart: 'Add at least one item before continuing.' })
        return
      }
      setCurrentStep(1)
      setErrors({})
      return
    }

    if (currentStep === 1) {
      if (!validateShipping()) return
      setCurrentStep(2)
      setErrors({})
      return
    }

    if (currentStep === 2) {
      if (!validatePayment()) return
      setCurrentStep(3)
      setErrors({})
    }
  }

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setErrors({})
    }
  }

  const handleStartOver = () => {
    setCurrentStep(0)
    setShippingForm(createEmptyShippingForm())
    setPaymentForm(createEmptyPaymentForm())
    setErrors({})
  }

  const discountedSubtotal = discountSummary.finalTotal
  const deliveryFee = deliveryMethod === 'delivery' ? 79 : 0
  const serviceFee = discountedSubtotal * 0.03
  const tax = discountedSubtotal * 0.12
  const credits = useCredit ? 80 : 0
  const total = Math.max(discountedSubtotal + deliveryFee + serviceFee + tax + tip - credits, 0)

  const renderLeftContent = () => {
    if (currentStep === 0) {
      return (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--navy)] tracking-tight">Cart Review</h2>
              <p className="text-sm text-slate-500 mt-0.5">Confirm your items before continuing to checkout.</p>
            </div>
            <span className="rounded-full bg-amber-50 border border-amber-200/60 px-3 py-1 text-xs font-semibold text-amber-800">
              {itemCount} item{itemCount === 1 ? '' : 's'}
            </span>
          </div>
          <div className="h-px bg-slate-200 mb-6" />
          {errors.cart ? <p className="mb-4 text-sm font-medium text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">{errors.cart}</p> : null}
          <Cartitem
            items={items}
            onIncrement={(id) => {
              const item = items.find((entry) => entry.productId === id)
              updateQuantity(id, (item?.quantity || 0) + 1)
            }}
            onDecrement={(id) => {
              const item = items.find((entry) => entry.productId === id)
              updateQuantity(id, (item?.quantity || 0) - 1)
            }}
            onRemove={removeItem}
          />
        </div>
      )
    }

    if (currentStep === 1) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)] tracking-tight">Shipping Information</h2>
            <p className="text-sm text-slate-500 mt-0.5">Where should we deliver your order?</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">Full name</span>
              <input
                value={shippingForm.fullName}
                onChange={(event) => setShippingForm({ ...shippingForm, fullName: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="e.g. Rahul Sharma"
              />
              {errors.fullName ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.fullName}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">Email address</span>
              <input
                type="email"
                value={shippingForm.email}
                onChange={(event) => setShippingForm({ ...shippingForm, email: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="rahul@example.com"
              />
              {errors.email ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.email}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider md:col-span-2">
              <span className="mb-1.5 block">Street address</span>
              <input
                value={shippingForm.address}
                onChange={(event) => setShippingForm({ ...shippingForm, address: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="Flat 4B, Emerald Heights, MG Road"
              />
              {errors.address ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.address}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">City</span>
              <input
                value={shippingForm.city}
                onChange={(event) => setShippingForm({ ...shippingForm, city: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="Mumbai"
              />
              {errors.city ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.city}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">State</span>
              <input
                value={shippingForm.state}
                onChange={(event) => setShippingForm({ ...shippingForm, state: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="Maharashtra"
              />
              {errors.state ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.state}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">ZIP / PIN code</span>
              <input
                value={shippingForm.zipCode}
                onChange={(event) => setShippingForm({ ...shippingForm, zipCode: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="400001"
              />
              {errors.zipCode ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.zipCode}</span> : null}
            </label>
          </div>
        </div>
      )
    }

    if (currentStep === 2) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)] tracking-tight">Payment Details</h2>
            <p className="text-sm text-slate-500 mt-0.5">Secure, encrypted payment simulation for demo purposes.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider md:col-span-2">
              <span className="mb-1.5 block">Name on card</span>
              <input
                value={paymentForm.cardName}
                onChange={(event) => setPaymentForm({ ...paymentForm, cardName: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition"
                placeholder="RAHUL SHARMA"
              />
              {errors.cardName ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.cardName}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider md:col-span-2">
              <span className="mb-1.5 block">Card number</span>
              <input
                value={paymentForm.cardNumber}
                onChange={(event) => setPaymentForm({ ...paymentForm, cardNumber: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition font-mono"
                placeholder="4111 2222 3333 4444"
              />
              {errors.cardNumber ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.cardNumber}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">Expiry date</span>
              <input
                value={paymentForm.expiry}
                onChange={(event) => setPaymentForm({ ...paymentForm, expiry: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition font-mono"
                placeholder="MM/YY"
              />
              {errors.expiry ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.expiry}</span> : null}
            </label>

            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">CVV</span>
              <input
                value={paymentForm.cvv}
                onChange={(event) => setPaymentForm({ ...paymentForm, cvv: event.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition font-mono"
                placeholder="123"
              />
              {errors.cvv ? <span className="mt-1 block text-xs font-normal normal-case text-rose-600">{errors.cvv}</span> : null}
            </label>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check size={20} strokeWidth={3} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Order Confirmed!</h2>
            <p className="text-xs text-emerald-800 font-medium mt-0.5">Confirmation email sent to {shippingForm.email || 'your email'}.</p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-white p-4 text-sm text-slate-700 space-y-2">
          <p><span className="font-semibold text-slate-900">Order ID:</span> <span className="font-mono text-emerald-700 font-bold">#PC-{Math.floor(100000 + Math.random() * 900000)}</span></p>
          <p><span className="font-semibold text-slate-900">Recipient:</span> {shippingForm.fullName || 'Customer'}</p>
          <p><span className="font-semibold text-slate-900">Address:</span> {shippingForm.address || 'N/A'}, {shippingForm.city || ''}</p>
          <p><span className="font-semibold text-slate-900">Payment Method:</span> Card ending in •••• {paymentForm.cardNumber.slice(-4) || '4444'}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {discountSummary.appliedCoupons.length ? (
            <span className="rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
              Coupons: {discountSummary.appliedCoupons.join(', ')}
            </span>
          ) : null}
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            Total Paid: {formatRupees(total)}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-16 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 pt-6 text-xs font-medium text-slate-400">
        <Link to="/" className="hover:text-slate-700 transition">Home</Link>
        <ChevronRight size={13} className="text-slate-300" />
        <span className="text-slate-800 font-semibold">Store</span>
      </nav>

      {/* Catalog Header & Filters */}
      <section className="catalog-panel mt-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--navy)] sm:text-3xl">
              Explore Our Collection
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-1">
              {catalogSummary}
            </p>
          </div>

          {/* Quick Filter Inputs */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:w-auto">
            {/* Search Input */}
            <div className="catalog-control">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <Search size={13} className="text-amber-500" />
                Search
              </span>
              <div className="relative">
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Shoes, fashion, books..."
                  className="catalog-field pr-8"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Category Select */}
            <div className="catalog-control">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <SlidersHorizontal size={13} className="text-amber-500" />
                Category
              </span>
              <select
                value={filters.category}
                onChange={(event) => setFilters({ category: event.target.value })}
                className="catalog-field appearance-none cursor-pointer"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Max Price Range Slider */}
            <div className="catalog-control">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Max Price: <span className="font-bold text-[var(--navy)]">{formatRupees(filters.maxPrice)}</span>
              </span>
              <div className="flex items-center h-10 px-2 bg-slate-50 border border-slate-200 rounded-xl">
                <input
                  type="range"
                  min="400"
                  max="16000"
                  step="100"
                  value={filters.maxPrice}
                  onChange={(event) => setFilters({ maxPrice: Number(event.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Sort Select */}
            <div className="catalog-control">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Sort By
              </span>
              <select
                value={filters.sortBy}
                onChange={(event) => setFilters({ sortBy: event.target.value })}
                className="catalog-field appearance-none cursor-pointer"
              >
                <option value="newest">Featured & Newest</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid / Skeleton / Error */}
        {isLoadingProducts ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                <div className="shimmer aspect-square rounded-xl bg-slate-100" />
                <div className="mt-4 space-y-3">
                  <div className="shimmer h-4 w-3/4 rounded-lg bg-slate-100" />
                  <div className="shimmer h-3 w-1/3 rounded-lg bg-slate-100" />
                  <div className="shimmer h-5 w-1/2 rounded-lg bg-slate-100" />
                  <div className="shimmer h-10 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {productError ? (
              <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
                <span className="font-medium">{productError}</span>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-bold text-amber-800 shadow-sm transition hover:bg-amber-100"
                >
                  <RefreshCw size={14} />
                  Retry Loading
                </button>
              </div>
            ) : null}

            {/* Products Grid */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <article key={product.id} className="product-card group flex flex-col justify-between">
                  <div>
                    {/* Product Image Stage */}
                    <Link to={`/product/${product.id}`} className="block relative">
                      <div className="aspect-square overflow-hidden rounded-xl bg-[var(--surface-muted)] p-4 flex items-center justify-center border border-slate-100">
                        <img
                          src={product.img}
                          alt={product.name}
                          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      {product.originalPrice > getSalePrice(product) && (
                        <span className="absolute top-3 left-3 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm">
                          Sale
                        </span>
                      )}
                    </Link>

                    {/* Product Details */}
                    <div className="mt-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
                            {product.category}
                          </span>
                          <Link
                            to={`/product/${product.id}`}
                            className="block truncate font-semibold text-slate-900 hover:text-amber-600 transition text-base mt-0.5"
                            title={product.name}
                          >
                            {product.name}
                          </Link>
                        </div>
                        {/* Rating Badge */}
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 border border-amber-200/80 px-2 py-1 text-xs font-bold text-amber-800">
                          <Star size={12} className="fill-amber-500 text-amber-500" />
                          {product.rating}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Add to Cart Action */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-bold text-[var(--navy)] tracking-tight">
                          {formatRupees(getSalePrice(product))}
                        </span>
                        {product.originalPrice > getSalePrice(product) && (
                          <span className="ml-2 text-xs font-medium text-slate-400 line-through">
                            {formatRupees(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      {cartQuantityById[product.id] ? (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {cartQuantityById[product.id]} in cart
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      className="cart-action-button w-full"
                    >
                      <ShoppingBag size={15} />
                      ADD TO CART
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Empty Search State */}
            {!visibleProducts.length ? (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                  <Search size={22} />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-800">No products matching your search</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  Try clearing filters or adjusting your max price slider to see more items.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('')
                    setFilters({ search: '', category: 'All', sortBy: 'newest', maxPrice: 16000 })
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold tracking-wider text-white transition hover:bg-amber-500 uppercase"
                >
                  Clear all filters
                </button>
              </div>
            ) : null}

            {/* Load More Button */}
            {!isLoadingProducts && catalogProducts.length < totalProducts ? (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold tracking-wider text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 uppercase"
                >
                  {isLoadingMore ? 'Loading More...' : `Load More (${totalProducts - catalogProducts.length} remaining)`}
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* Checkout Section Header */}
      <div id="cart-section" className="mt-14 scroll-mt-28 border-t border-slate-200 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--navy)] tracking-tight">Checkout</h2>
            <p className="text-sm font-medium text-slate-500 mt-0.5">Complete your order in a few simple steps.</p>
          </div>

          {/* Stepper Bar */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {steps.map((step, index) => {
              const isActive = index === currentStep
              const isComplete = index < currentStep

              return (
                <React.Fragment key={step}>
                  <div className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition ${
                    isActive
                      ? 'bg-amber-500 text-white shadow-sm'
                      : isComplete
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {isComplete ? '✓ ' : ''}{step}
                  </div>
                  {index < steps.length - 1 && <span className="text-slate-300 text-xs">→</span>}
                </React.Fragment>
              )
            })}
          </div>
        </div>

        {/* Checkout Main Area */}
        <div className="mt-8 flex gap-8 items-start max-lg:flex-col">
          {/* Left Flow Content (Cart Review / Shipping / Payment / Confirmation) */}
          <div className="flex-1 w-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            {renderLeftContent()}

            {/* Stepper Controls */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between gap-3">
              {currentStep > 0 && currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition uppercase tracking-wider"
                >
                  Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="rounded-xl bg-amber-500 px-6 py-2.5 text-xs font-bold text-white hover:bg-amber-600 transition shadow-sm uppercase tracking-wider flex items-center gap-2"
                >
                  {currentStep === 2 ? 'Place Order' : currentStep === 1 ? 'Continue to Payment' : 'Continue to Shipping'}
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition uppercase tracking-wider"
                >
                  Start New Shopping Session
                </button>
              )}
            </div>
          </div>

          {/* Right Summary Sidebar */}
          <div className="w-full lg:w-[360px] shrink-0">
            <Ordersummary
              subtotal={subtotal}
              discountedSubtotal={discountedSubtotal}
              itemCount={itemCount}
              deliveryFee={deliveryFee}
              serviceFee={serviceFee}
              tax={tax}
              tip={tip}
              total={total}
              useCredit={useCredit}
              deliveryMethod={deliveryMethod}
              couponCode={couponCode}
              couponStatus={couponStatus}
              discountAmount={discountSummary.discount}
              appliedCoupons={discountSummary.appliedCoupons}
              setCouponCode={setCouponCode}
              setTip={setTip}
              setUseCredit={setUseCredit}
              setDeliveryMethod={setDeliveryMethod}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainContent

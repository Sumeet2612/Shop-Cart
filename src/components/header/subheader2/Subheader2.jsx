import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, MapPin, Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import logo from '../../../assets/image1.png'
import { useCart } from '../../../context/CartContext'
import { useAuth } from '../../../context/AuthContext'
import '../Header.css'

const NAV_LINKS = [
  { label: 'New Arrivals', href: '#new-arrivals' },
  { label: 'Featured', href: '#featured' },
  { label: 'Essentials', href: '#essentials' },
  { label: 'Journal', href: '#journal' },
]

const Subheader2 = () => {
  const { itemCount } = useCart()
  const { user, isAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <div className='primary-navbar'>
        {/* Left — hamburger + logo */}
        <div className='nav-logo-wrapper'>
          <button
            className='menu-toggle-btn'
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className='h-4 w-4' /> : <Menu className='h-4 w-4' />}
          </button>

          <Link to='/' className='brand-link' aria-label='PriceCraft home'>
            <div className='brand-mark'>
              <img src={logo} alt='PriceCraft logo' className='nav-logo-img' />
            </div>
            <span className='brand-name'>
              Price<span>Craft</span>
            </span>
          </Link>
        </div>

        {/* Center — desktop nav links */}
        <nav className='nav-links' aria-label='Main navigation'>
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className='nav-link'>
              {label}
            </a>
          ))}
        </nav>

        {/* Right — location, account, cart */}
        <div className='nav-actions-group'>
          <button className='location-button' type='button' aria-label='Change location'>
            <MapPin className='h-3.5 w-3.5' />
            <span>Mumbai</span>
            <ChevronDown className='h-3 w-3' />
          </button>

          <Link
            to='/auth'
            className='account-button'
            aria-label={isAuthenticated && user ? `Account: ${user.name}` : 'Sign in'}
          >
            <UserRound className='h-3.5 w-3.5' />
            <span>{isAuthenticated && user ? user.name.split(' ')[0] : 'Account'}</span>
          </Link>

          <Link
            to='/#cart-section'
            className='cart-icon-wrapper'
            aria-label={`View cart — ${itemCount} item${itemCount === 1 ? '' : 's'}`}
          >
            <ShoppingBag className='h-4.5 w-4.5' />
            {itemCount > 0 && (
              <span className='cart-badge-dot' aria-hidden='true'>
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile drawer — only visible when toggled */}
      <nav
        className={`mobile-nav-drawer${mobileOpen ? ' open' : ''}`}
        aria-label='Mobile navigation'
      >
        {NAV_LINKS.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            className='mobile-nav-link'
            onClick={() => setMobileOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  )
}

export default Subheader2

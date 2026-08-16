import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiMenu, FiSearch, FiShoppingBag, FiX } from 'react-icons/fi'

import { primaryNavigation } from '../../data/navigation'
import { AUTH_ROUTES } from '../../constants/authRoutes'

import { useAuth } from '../../hooks'

import { BrandMark } from '../ui/BrandMark'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Button } from '../ui/Button'

import { UserMenu } from '../auth'

import { useAppStore } from '../../stores/useAppStore'
import { useCartStore } from '../../stores/useCartStore'

import { useKeyPress } from '../../hooks/useKeyPress'

export function Header() {
  const menuOpen = useAppStore((state) => state.mobileMenuOpen)
  const setMenuOpen = useAppStore((state) => state.setMobileMenuOpen)

  const itemCount = useCartStore((state) => state.getItemCount())

  const { isAuthenticated } = useAuth()

  const [searchTerm, setSearchTerm] = useState('')

  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()

    if (searchTerm.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchTerm.trim())}`)
    }
  }

  useKeyPress('Escape', () => setMenuOpen(false))

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden'

      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className="header__utility">
        <div className="shell header__utility-inner">
          <p>Wholesale ordering for local retail businesses.</p>

          <span>Reliable stock • Simple checkout • Manual delivery</span>
        </div>
      </div>

      <div className="shell header__main">
        <BrandMark />

        <form className="search-field" onSubmit={handleSearch}>
          <FiSearch />

          <input
            type="search"
            placeholder="Search by product name, brand or SKU"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <kbd>⌘ K</kbd>
        </form>

        <div className="header__actions">
          <ThemeToggle />

          <Link className="cart-button" to="/cart" aria-label="View cart">
            <FiShoppingBag />

            <span>Cart</span>

            <b>{itemCount}</b>
          </Link>

          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Button to={AUTH_ROUTES.LOGIN}>Login</Button>

              <Button to={AUTH_ROUTES.SIGNUP} className="button--primary">
                Sign Up
              </Button>
            </div>
          )}

          <button
            className="menu-button"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      <nav className="desktop-nav" aria-label="Primary navigation">
        <div className="shell desktop-nav__inner">
          {primaryNavigation.map(({ label, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `nav-link ${isActive && to === '/' ? 'nav-link--active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}

          <span className="nav-separator" />

          <Link className="nav-link nav-link--emphasis" to="/products">
            Browse Stock
          </Link>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu shell"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {primaryNavigation.map(({ label, to, icon: Icon }) => (
              <NavLink key={label} to={to} onClick={() => setMenuOpen(false)}>
                <Icon />

                {label}
              </NavLink>
            ))}

            <Link to="/cart" onClick={() => setMenuOpen(false)}>
              Cart
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)}>
                  Profile
                </Link>

                <Link to="/orders" onClick={() => setMenuOpen(false)}>
                  Order History
                </Link>
              </>
            ) : (
              <>
                <Link to={AUTH_ROUTES.LOGIN} onClick={() => setMenuOpen(false)}>
                  Login
                </Link>

                <Link to={AUTH_ROUTES.SIGNUP} onClick={() => setMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

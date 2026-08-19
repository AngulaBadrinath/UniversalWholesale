import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiBell, FiCalendar, FiMenu, FiSearch, FiUser, FiSettings, FiLogOut } from 'react-icons/fi'
import toast from 'react-hot-toast'

import { ThemeToggle } from '../../ui/ThemeToggle'
import { useAdminAuthStore } from '../../../admin/stores/useAdminAuthStore'
import { adminApi } from '../../../services/api/admin.api'

const PAGE_TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/orders': 'Orders',
  '/admin/products': 'Products',
  '/admin/categories': 'Categories',
  '/admin/customers': 'Customers',
  '/admin/inventory': 'Inventory',
  '/admin/settings': 'Settings',
}

const NOTIFICATION_LABELS = {
  order_placed: 'New order placed',
  order_status: 'Order status updated',
  low_stock: 'Low stock alert',
  out_of_stock: 'Out of stock alert',
  new_registration: 'Customer registered',
  welcome: 'Welcome notification',
  contact_form: 'Contact message received',
}

function relativeTime(dateString) {
  const diff = Date.now() - new Date(dateString).getTime()
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`

  const days = Math.floor(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

export function AdminHeader({ sidebarOpen, onMenuToggle }) {
  const location = useLocation()

  const admin = useAdminAuthStore((state) => state.admin)
  const logout = useAdminAuthStore((state) => state.logout)

  const [notifications, setNotifications] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const title = PAGE_TITLES[location.pathname] || 'Admin'

  const initials =
    admin?.name
      ?.split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase() ||
    admin?.email?.charAt(0).toUpperCase() ||
    'A'

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const notificationRef = useRef(null)

  const [profileOpen, setProfileOpen] = useState(false)

  const profileRef = useRef(null)

  const fetchNotifications = async () => {
    let mounted = true
    setNotificationsLoading(true)
    try {
      const { data } = await adminApi.notifications.list({ page: 1, limit: 6 })
      if (mounted) setNotifications(data.data?.notifications ?? [])
    } catch {
      if (mounted) setNotifications([])
    } finally {
      if (mounted) setNotificationsLoading(false)
    }
    return () => {
      mounted = false
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const { data } = await adminApi.notifications.unreadCount()
      setUnreadCount(data.data?.unread ?? 0)
    } catch {
      setUnreadCount(0)
    }
  }

  const loadNotifications = () => {
    fetchNotifications()
    fetchUnreadCount()
  }

  async function markAllAsRead() {
    try {
      await adminApi.notifications.markAllRead()
      await fetchNotifications()
      setUnreadCount(0)
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Could not mark notifications as read')
    }
  }

  useEffect(() => {
    loadNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationsOpen(false)
      }

      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClick)

    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="admin-header">
      <div className="admin-header__left">
        <button
          type="button"
          className="admin-header__menu"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
          aria-expanded={sidebarOpen}
        >
          <FiMenu />
        </button>

        <div>
          <h1 className="admin-header__title">{title}</h1>

          <div className="admin-header__date">
            <FiCalendar />

            <span>{today}</span>
          </div>
        </div>
      </div>

      <div className="admin-header__center">
        <div className="admin-search">
          <FiSearch />

          <input type="search" placeholder="Search products, orders, customers..." />
        </div>
      </div>

      <div className="admin-header__right">
        <ThemeToggle />

        <div className="admin-header__notification-wrapper" ref={notificationRef}>
          <button
            type="button"
            className="admin-header__notification"
            onClick={() => {
              setNotificationsOpen((prev) => !prev)
              if (!notificationsOpen) loadNotifications()
            }}
            aria-label="Notifications"
          >
            <FiBell />

            {unreadCount > 0 && (
              <span className="admin-header__badge">{unreadCount}</span>
            )}
          </button>

          {notificationsOpen && (
            <div className="admin-notifications">
              <div className="admin-notifications__header">
                <strong>Notifications</strong>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="admin-notifications__mark-all"
                    onClick={markAllAsRead}
                    disabled={notificationsLoading}
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {notifications.map((item) => (
                <div key={item._id} className="admin-notifications__item">
                  <strong>{NOTIFICATION_LABELS[item.type] || item.subject || item.type}</strong>

                  <small>{relativeTime(item.createdAt)}</small>
                </div>
              ))}

              {notificationsLoading && (
                <div className="admin-notifications__item">
                  <strong>Loading...</strong>
                </div>
              )}

              {!notificationsLoading && notifications.length === 0 && (
                <div className="admin-notifications__item">
                  <strong>No notifications yet</strong>
                </div>
              )}

            </div>
          )}
        </div>

        <div className="admin-user-wrapper" ref={profileRef}>
          <button
            type="button"
            className="admin-user"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-label="User menu"
          >
            <div className="admin-user__avatar">{initials}</div>

            <div className="admin-user__details">
              <strong>{admin?.name || 'Administrator'}</strong>

              <small>{admin?.email}</small>
            </div>
          </button>

          {profileOpen && (
            <div className="admin-profile-menu">
              <div className="admin-profile-menu__header">
                <div className="admin-user__avatar">{initials}</div>

                <div>
                  <strong>{admin?.name || 'Administrator'}</strong>

                  <small>{admin?.email}</small>
                </div>
              </div>

              <button className="admin-profile-menu__item">
                <FiUser />
                Profile
              </button>

              <button className="admin-profile-menu__item">
                <FiSettings />
                Settings
              </button>

              <button
                className="admin-profile-menu__item admin-profile-menu__logout"
                onClick={() => logout()}
              >
                <FiLogOut />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'

import { AdminSidebar } from '../components/admin/layout/AdminSidebar'
import { AdminHeader } from '../components/admin/layout/AdminHeader'
import { AdminBreadcrumb } from '../components/admin/layout/AdminBreadcrumb'

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-layout__overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-layout__sidebar ${sidebarOpen ? 'admin-layout__sidebar--open' : ''}`}
        aria-label="Admin navigation"
      >
        <AdminSidebar closeSidebar={() => setSidebarOpen(false)} />
      </aside>

      <div className="admin-layout__main">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          onMenuToggle={() => setSidebarOpen((prev) => !prev)}
        />

        <div className="admin-layout__body">
          <AdminBreadcrumb />

          <main className="admin-layout__content" id="admin-main-content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
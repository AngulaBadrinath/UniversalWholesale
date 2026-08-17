import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@tabler/core/dist/css/tabler.min.css'
import './index.css'

import './styles/pages/cart.css'
import './styles/pages/checkout.css'
import './styles/pages/product-detail.css'
import './styles/pages/order-detail.css'
import './styles/pages/order-success.css'
import './styles/pages/home.css'
import './styles/pages/orders.css'

import './styles/components/product-card.css'
import './styles/components/order-card.css'
import './styles/components/order-item.css'
import './styles/components/order-timeline.css'

import './styles/modal.css'

import './styles/admin.css'

import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext'
import { setupInterceptors } from './services/api'

// Initialize Axios interceptors immediately at module load time
setupInterceptors()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)

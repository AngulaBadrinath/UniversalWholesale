import { Link } from 'react-router-dom'
import { FiArrowUpRight, FiInstagram, FiLinkedin, FiMapPin, FiPhone, FiTwitter } from 'react-icons/fi'
import { BrandMark } from '../ui/BrandMark'
import { BRAND } from '../../config/brand'
import { useSettingsStore } from '../../stores/useSettingsStore'

const footerLinks = [
  {
    heading: 'Shop',
    links: [
      { label: 'Categories', to: '/categories' },
      { label: 'Products', to: '/products' },
      { label: 'Cart', to: '/cart' },
      { label: 'Orders', to: '/orders' },
    ],
  },
  {
    heading: 'Business',
    links: [
      { label: 'About', to: '/#about' },
      { label: 'Why choose us', to: '/#why-choose-us' },
      { label: 'Contact', to: '/#contact' },
      { label: 'Signup', to: '/signup' },
    ],
  },
]

const socialLinks = [
  { href: 'https://instagram.com', label: 'Instagram', icon: FiInstagram },
  { href: 'https://twitter.com', label: 'X', icon: FiTwitter },
  { href: 'https://linkedin.com', label: 'LinkedIn', icon: FiLinkedin },
]

export function Footer() {
  const settings = useSettingsStore((s) => s.settings)

  const contactLinks = [
    { label: 'Phone', to: `tel:${settings?.storePhone || ''}` },
    { label: 'Email', to: `mailto:${settings?.storeEmail || ''}` },
    { label: 'Address', to: '/#contact' },
    { label: 'Hours', to: '/#contact' },
  ]

  return (
    <footer className="site-footer">
      <div className="shell footer__grid">
        <section className="footer__intro">
          <BrandMark />
          <p>Simple wholesale ordering for local stores and business customers.</p>
          <div className="social-links" aria-label="Social media links">
            {socialLinks.map(({ href, label, icon: Icon }) => (
              <a key={label} href={href} aria-label={label} rel="noopener noreferrer" target="_blank">
                <Icon aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
        {footerLinks.map(({ heading, links }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <ul>
              {links.map(({ label, to }) => (
                <li key={label}>
                  {to.startsWith('http') || to.startsWith('tel:') || to.startsWith('mailto:') ? (
                    <a href={to}>{label}</a>
                  ) : (
                    <Link to={to}>{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>Contact</h2>
          <ul>
            {contactLinks.map(({ label, to }) => (
              <li key={label}>
                <a href={to}>{label}</a>
              </li>
            ))}
          </ul>
        </section>
        <section className="footer__newsletter">
          <h2>Business hours</h2>
          <p>{settings?.storeTimings || 'Mon-Sat: 8:00 AM - 8:00 PM'}</p>
          {settings?.storePhone && (
            <p className="footer__contact-line">
              <FiPhone aria-hidden="true" /> {settings.storePhone}
            </p>
          )}
          {settings?.storeEmail && (
            <p className="footer__contact-line">
              {settings.storeEmail}
            </p>
          )}
          {settings?.storeAddress && (
            <p className="footer__contact-line">
              <FiMapPin aria-hidden="true" /> {settings.storeAddress}
            </p>
          )}
          {settings?.storeEmail && (
            <a className="button button--soft button--sm" href={`mailto:${settings.storeEmail}`}>
              <FiArrowUpRight aria-hidden="true" /> Email us
            </a>
          )}
        </section>
      </div>
      <div className="shell footer__bottom">
        <span>© {new Date().getFullYear()} {settings?.storeName || BRAND.name}</span>
        <span>Wholesale ordering portal for local businesses.</span>
      </div>
    </footer>
  )
}
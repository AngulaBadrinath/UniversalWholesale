import { motion } from 'framer-motion'
import { FiArrowRight, FiClock, FiMapPin, FiShield, FiStar, FiPhone, FiMail } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { CategoryCard, SectionHeader, ProductCard } from '../components/ui'
import { BRAND } from '../config/brand'
import { useCategories } from '../hooks/useCategories'
import { useFeaturedProducts, useProducts } from '../hooks/useProducts'

const whyChooseUs = [
  {
    icon: FiClock,
    title: 'Reliable ordering flow',
    text: 'A simple catalog, clear cart, and COD checkout built for daily use.',
  },
  {
    icon: FiShield,
    title: 'Business-first catalog',
    text: 'Products, categories, live pricing, and stock cues that suit wholesale buyers.',
  },
  { icon: FiStar, title: 'Local support', text: 'Built for existing customers and the manual delivery workflow.' },
]

export function HomePage() {
  const { data: categories = [] } = useCategories()
  const { data: featuredProducts = [] } = useFeaturedProducts()
  const { data: latestData } = useProducts({ page: 1, limit: 8, sort: 'newest' })
  const latestProducts = latestData?.products ?? []

  return (
    <>
      <section className="hero-section">
        <div className="hero-section__orb hero-section__orb--one" />
        <div className="hero-section__orb hero-section__orb--two" />
        <div className="shell hero-section__content">
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {BRAND.name.toUpperCase()}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            Supplying quality products to local businesses.
          </motion.h1>
          <motion.p
            className="hero-section__copy"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
          >
            Reliable. Affordable. Trusted.
            <br />
            Wholesale products delivered to your retail store.
          </motion.p>
          <motion.div
            className="hero-section__actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
          >
            <Link className="button button--primary" to="/categories">
              Browse products <FiArrowRight aria-hidden="true" />
            </Link>
            <a className="button button--soft" href="#contact">
              <FiMapPin aria-hidden="true" /> Contact us
            </a>
          </motion.div>
          <motion.div
            className="hero-section__proof"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            <span className="proof-avatars" aria-hidden="true">● ● ●</span>
            <span>Wholesale ordering for existing retail customers.</span>
            <div className="hero-badges">
              <span className="badge badge--success">COD only</span>
              <span className="badge">Manual delivery</span>
            </div>
          </motion.div>
        </div>
      </section>
      <section className="category-section" id="categories">
        <div className="shell">
          <SectionHeader
            eyebrow="SHOP BY NEED"
            title="Everyday essentials, beautifully easy."
            actionLabel="View all categories"
            actionTo="/categories"
          />
          <div className="category-grid">
            {categories.map((category, index) => (
              <motion.div
                key={category._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <CategoryCard
                  category={{ ...category, label: category.name }}
                  to={`/products?category=${category.slug}`}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="promise-section" id="about">
        <div className="shell promise-section__grid">
          <div className="promise-section__visual" aria-hidden="true">
            <span>{BRAND.shortName}</span>
            <i>✦</i>
            <b>Wholesale ready</b>
          </div>
          <div className="promise-section__content">
            <p className="eyebrow">ABOUT {BRAND.name.toUpperCase()}</p>
            <h2>A practical ordering system for local stores.</h2>
            <p>
              {BRAND.name} supplies products to nearby retail customers with a simple catalog,
              stable checkout, and a clear manual fulfillment workflow.
            </p>
            <div className="trust-grid">
              {whyChooseUs.map(({ icon: Icon, title, text }) => (
                <article key={title}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="offers-section" id="featured-products">
        <div className="shell">
          <SectionHeader
            eyebrow="FEATURED PRODUCTS"
            title="Handpicked items for regular wholesale orders"
            actionLabel="View all products"
            actionTo="/products"
          />
          <div className="product-row">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="best-section" id="latest-products">
        <div className="shell">
          <SectionHeader
            eyebrow="LATEST PRODUCTS"
            title="New items added to the catalog"
            actionLabel="Browse catalog"
            actionTo="/products"
          />
          <div className="product-row">
            {latestProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="recent-section" id="why-choose-us">
        <div className="shell">
          <SectionHeader
            eyebrow="WHY CHOOSE US"
            title="Built for stability, speed, and repeat ordering"
            actionLabel="Contact us"
            actionTo="/#contact"
          />
          <div className="trust-grid">
            {whyChooseUs.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <Icon aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="shell contact-section__grid">
          <div>
            <p className="eyebrow">CONTACT CTA</p>
            <h2>Ready to place a wholesale order?</h2>
            <p>
              Call or email the {BRAND.name} team to discuss availability, stock updates, and
              delivery scheduling.
            </p>
          </div>
          <div className="contact-section__actions">
            <a className="button button--primary" href="tel:+15550123456">
              <FiPhone aria-hidden="true" /> Call us
            </a>
            <a className="button button--soft" href="mailto:orders@universalwholesale.com">
              <FiMail aria-hidden="true" /> Email us
            </a>
          </div>
        </div>
      </section>
    </>
  )
}

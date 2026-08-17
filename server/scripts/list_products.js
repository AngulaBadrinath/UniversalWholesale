import fs from 'fs'

const products = JSON.parse(fs.readFileSync('all_products_dump.json', 'utf8'))
products.slice(0, 41).forEach((p, idx) => {
  console.log(
    `${idx + 1}. [${p.category?.name}] ${p.name} (${p.brand}) - ${p.weight} (SKU: ${p.sku}, ID: ${p._id})`,
  )
})

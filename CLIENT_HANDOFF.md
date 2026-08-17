# Client Handoff & Store Owner Operation Guide

Welcome to your completed **Universal Wholesale** online platform! This guide is written specifically for store owners and business managers. It explains how to access, operate, manage products, handle customer orders, and maintain your website without needing technical computer programming knowledge.

---

## 📌 Quick Access Links

| Platform Section | Purpose | Web Link |
|---|---|---|
| **Customer Storefront** | Where customers browse products, add items to cart, and place orders | [https://universal-wholesale-mu.vercel.app](https://universal-wholesale-mu.vercel.app) |
| **Admin Portal** | Where you manage products, categories, stock, customer orders, and store settings | [https://universal-wholesale-mu.vercel.app/admin/dashboard](https://universal-wholesale-mu.vercel.app/admin/dashboard) |
| **Server Health Check** | Ensures the online database server is actively running | [https://universalwholesale.onrender.com/health](https://universalwholesale.onrender.com/health) |

---

## 🔑 Login Credentials & Access

### Customer Login
- **URL**: `https://universal-wholesale-mu.vercel.app/login`
- **Purpose**: Allows registered retail or wholesale customers to track orders, save delivery addresses, and manage profile details.

### Admin Portal Login
- **URL**: `https://universal-wholesale-mu.vercel.app/admin/dashboard` (or click **Admin** in the header/footer)
- **Role**: Store Owner / Administrator
- **Capabilities**: Complete control over inventory, orders, customer accounts, and settings.

> [!IMPORTANT]
> Keep your Admin password secure. Never share administrative credentials publicly.

---

## 🛍️ Daily Operations & Store Management

### 1. Managing Products & Stock (Inventory)
1. Log into the **Admin Portal**.
2. Click **Products** in the left sidebar menu.
3. **Add a New Product**: Click the green **+ Add Product** button. Fill in the product title, description, category, unit price, wholesale bulk price, stock quantity, and image link.
4. **Edit Product**: Click the **Edit** icon next to any product to update prices or stock counts.
5. **Low Stock Alerts**: Products with stock dropping below 10 units will automatically trigger an alert badge in the **Inventory Alerts** tab.

### 2. Processing Customer Orders
1. Click **Orders** in the Admin sidebar menu.
2. You will see a list of recent customer orders sorted by newest first.
3. Click any order row to view itemized products, total price, delivery address, and customer contact details.
4. **Updating Order Status**:
   - **Pending**: New order received from customer.
   - **Confirmed**: Order reviewed and accepted by store manager.
   - **Processing**: Order items being packed in warehouse.
   - **Shipped**: Order dispatched for courier delivery.
   - **Delivered**: Order successfully delivered to customer.
   - **Cancelled**: Order cancelled (with reason stored).

### 3. Customer Directory
1. Click **Customers** in the Admin sidebar.
2. View registered customers, total orders placed, and registration date.
3. You can enable or disable customer accounts if necessary.

### 4. Managing Categories
1. Click **Categories** in the Admin sidebar.
2. Create product categories (e.g., *Dairy & Eggs*, *Snacks & Beverages*, *Home Care*) to keep the store organized.

---

## 💤 Understanding Render "Free Tier Sleep"

Your backend server is hosted on Render. Render automatically pauses ("sleeps") the server if no customer visits the site for 15 consecutive minutes.

### What happens when the server wakes up?
- If a customer visits the website while the server is asleep, the first page load might take **15 to 30 seconds** while the server wakes up.
- Subsequent pages load **instantly** (under 1 second).

> [!TIP]
> **Pro-Tip for Demos & Busy Days**: Open `https://universalwholesale.onrender.com/health` in your browser 1 minute before showing the site to a client. This wakes up the server ahead of time!

---

## 🔒 Security & Best Practices

1. **Password Safety**: Use a strong admin password containing letters, numbers, and symbols.
2. **Backups**: Database backups are automatically created daily by MongoDB Atlas in the cloud.
3. **SSL / Encryption**: Your site has full HTTPS security enabled on Vercel and Render.

---

## 📞 Technical Support & Feature Requests

If you need updates, new features, custom domain setup, or technical assistance:
- **Email Support**: `universalwholesale2026@gmail.com`
- **Emergency Phone / WhatsApp**: `+91 73966 99324`

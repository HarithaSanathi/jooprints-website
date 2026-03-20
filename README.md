# 🚀 JOOPRINTS — Official Roadmap to Production

This document outlines the steps to take the **JOOPRINTS** project from a local prototype to a fully functional, live e-commerce business using **Supabase**, **Razorpay**, and **Vercel**.

---

## 🗺️ Execution Roadmap

### 📦 Phase 1: Database & Backend (Supabase)
Currently, data is stored in `localStorage` (only on your browser). We need a real database.

1.  **Project Setup:**
    *   Create a project at [Supabase.com](https://supabase.com/).
    *   Add the Supabase SDK to `index.html` and `admin.html`:
        ```html
        <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
        ```
2.  **Table Schema:**
    *   **`products`:** `id`, `name`, `category`, `price`, `oldPrice`, `img_url`, `badge`.
    *   **`orders`:** `id`, `customer_details`, `items` (JSON), `total_amount`, `payment_id`, `status`.
3.  **Integration:**
    *   Modify `app.js` to fetch products using `supabase.from('products').select('*')`.
    *   Update `admin.html` to insert new items directly into the live database.

---

### 💳 Phase 2: Payment Gateway (Razorpay)
Integrate India's most trusted payment system for seamless transactions.

1.  **Razorpay Business Account:**
    *   Sign up at [Razorpay.com](https://razorpay.com/) and go to **Settings > API Keys** to get your Test/Live keys.
2.  **Checkout Implementation:**
    *   Include the Razorpay script in `index.html`:
        ```html
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        ```
    *   Update the `checkout()` function in `app.js` to trigger the **Razorpay Standard Checkout** popup.
3.  **Post-Payment Actions:**
    *   On a successful payment, automatically save the order to your Supabase `orders` table.
    *   Send an "Order Confirmed" toast to the user.

---

### 🛠 Phase 3: Supplier Panel (Admin Management)
Transform the `admin.html` into a professional management dashboard.

1.  **Real-Time Sync:**
    *   Connect the "Supplier Panel" to Supabase so adding a product in the admin immediately reflects on the storefront for all users.
2.  **Order Tracking:**
    *   Build a real-time list of orders coming in from the website.
3.  **Status Updates:**
    *   Add buttons for "Shipped," "Out for Delivery," and "Delivered" to keep track of logistics.

---

### 🌐 Phase 4: Deployment & Domain (Vercel)
Make the website accessible to customers globally via a professional URL.

1.  **GitHub Connection:**
    *   Upload your project to a GitHub repository.
2.  **Vercel Deployment:**
    *   Connect the repo to [Vercel](https://vercel.com/) for instant, free hosting of your static files.
    *   Vercel provides automatic **SSL (HTTPS)** for security.
3.  **Custom Domain:**
    *   Purchase `jooprints.in` (recommended) or `jooprints.com` from GoDaddy or Hostinger.
    *   Point the DNS to Vercel to launch `https://jooprints.in`.

---

## 🛠 Tech Stack Summary
*   **Frontend:** Vanilla HTML, CSS, JavaScript.
*   **Database:** Supabase (PostgreSQL).
*   **Auth (Future):** Supabase Auth (for Customer Accounts).
*   **Payments:** Razorpay.
*   **Hosting:** Vercel.

---

## 📝 Current To-Do List
- [ ] Initialize Supabase project.
- [ ] Connect `app.js` to fetch products from DB.
- [ ] Setup Razorpay Test keys.
- [ ] Link `admin.html` to real catalog sync.
- [ ] Deploy first version to Vercel.

---

*Generated for JOOPRINTS project development.*

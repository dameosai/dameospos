<div align="center">

# 🌿 Sajiwa Dining Operations (`dameospos`)

**All-in-One Restaurant POS Terminal, Kitchen Display System, Table Reservations & Admin Analytics**

Built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **Lucide Icons**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-149eca?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

</div>

---

## ✨ Why Sajiwa Dining Operations?

Sajiwa Dining Operations unifies front-of-house service, back-of-house kitchen coordination, and executive management into one fast, responsive web platform — complete with **light/dark mode**, **real-time order workflows**, and **non-deletable audit trails**.

---

## 🚀 Core Modules

### 🛒 1. Point of Sale (POS) Terminal (`/pos/pos`)
- **Smart Order Catalog & Category Filtering** for rapid item lookup
- **Item Customization Modal** for modifiers, notes, and dietary preferences
- **Table Selector & Cart Breakdown** with instant tax/total calculation
- **Payment Processing & Printable Receipts** (`PosReceipt` & `KitchenReceipt`)

### 🍳 2. Kitchen Display & Live Orders (`/kitchen/orders` & `/pos/orders`)
- **Real-Time Order Status Pipeline:** `Pending` → `Cooking` → `Delivered / Sent`
- **Live Kitchen Timers** & order cancellation controls
- **Dedicated Kitchen Portal** with order history, notifications, profile, and settings

### 🪑 3. Table Reservations & Floor Plan (`/pos/reservation`)
- **Interactive Dining Room Floor Plan** for instant table availability checks
- **Reservation Master Table** & streamlined walk-in seating management

### 📜 4. Immutable Audit History (`/pos/history`)
- **Non-Deletable Order Logs** capturing agent IDs, table numbers, item breakdowns, and timestamps for accountability

### 📊 5. Admin & Analytics Portal (`/admin/dashboard`)
- **Executive Dashboard** with KPI Stat Cards, Sales Analytics, and Category Donut Charts
- **Menu Management** (`/admin/menu`) — add, edit, and organize categories and dishes
- **Staff & User Directory** (`/admin/employees`, `/admin/users`) — role management, account status controls (enable/disable/edit/delete), and profile photo uploads

---

## 🗂️ Project Structure

```text
src/
├── app/
│   ├── admin/          # Dashboard, menu, employees, and user management pages
│   ├── api/            # Next.js API routes (e.g., /api/profile/upload)
│   ├── auth/           # Authentication & password recovery views
│   ├── kitchen/        # Kitchen orders, history, notifications, and settings
│   ├── pos/            # POS terminal, active orders, reservations, and audit logs
│   ├── globals.css     # Tailwind v4 & theme variables
│   ├── layout.js       # Root layout with dark/light theme initialization
│   └── page.js         # Operations hub landing page
└── components/
    ├── admin/          # Charts, layouts, modals, and admin data stores
    ├── auth/           # Login UI and auth state management
    ├── kitchen/        # Kitchen order views, sidebars, and stores
    └── pos/            # POS grid, receipts, reservation manager, and stores
```

---

## 🛠️ Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser to access the Sajiwa Dining Operations hub.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |

---

## ☁️ Deployment (Vercel)

This repository includes a [`vercel.json`](./vercel.json) configured for Next.js on Vercel with baseline security headers. Connect the GitHub repository in the Vercel dashboard and deploy directly from `main`.

---

<div align="center">
  <sub>Crafted by <strong>Talha Abdullah Bangyal</strong> · Published by <a href="https://dameosai.com">DameosAI</a></sub>
</div>

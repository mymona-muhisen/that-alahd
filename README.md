# ذات العهد (That al ahed)

A smart legal contract management platform for the Syrian market — built to simplify creating, reviewing, paying for, and digitally signing contracts entirely online.

---

## ✨ Key Features

- **AI-Assisted Clause Analysis** — Every clause a user writes is sent for automated review (`analyzeAllClauses`), flagging risky or unclear wording before the contract is finalized.
- **Contract Templates** — Ready-made templates for common contract types, editable before signing.
- **Secure Payments** — Paid contract services go through a hosted Stripe Checkout page.
- **Digital Signature Workflow** — From draft → payment → signed, final contract.
- **User Profile & Analytics Dashboard** — Charts (via Recharts) for daily activity, financial history, and usage reports.
- **Role-Based Access** — Separate protected routes for regular users vs. an admin dashboard.
- **RTL Arabic Interface** — Fully designed for a right-to-left, Arabic-first user experience.

---

## 🗂️ App Structure

| Route | Page |
|---|---|
| `/` | Landing / home page |
| `/login`, `/signup` | Authentication |
| `/createContract` | Template selection + contract editor with live clause analysis |
| `/checkout` | Payment step (redirects to Stripe Checkout) and e-signature |
| `/profile` | User profile + analytics dashboard |
| `/change-password` | Account security |
| `/admin-dashboard` | Admin-only management view |

Routing is protected via custom guards (`ProtectedRoute`, `AuthRoute`, `AdminRoute`) that redirect based on authentication and role state.

---

## 🛠️ Tech Stack

- **React 19** + **React Router v7**
- **Vite** — build tooling
- **Axios** — API communication layer
- **Stripe Checkout** — hosted payment page; the backend creates the session and the frontend redirects to it
- **Recharts** — analytics dashboards
- **OGL** — WebGL-based animated background (Aurora component)
- Custom CSS design system (variables, buttons, cards, forms, layout)

> This repository contains the **frontend** only. The contract-analysis and account APIs are consumed via `src/api/`, backed by a separate service.

---

## 🎥 Project Preview

[![Watch the Demo](https://img.youtube.com/vi/5tygPeZeXeM/0.jpg)](https://youtu.be/5tygPeZeXeM)---

---

## ▶️ Running Locally

```bash
git clone https://github.com/mymona-muhisen/that-alahd.git
cd that-alahd
npm install
npm run dev
```

Build for production:
```bash
npm run build
```

---

## 👩‍💻 My Role

I built the complete frontend for this platform — routing and auth guards, the contract editor with live clause-analysis integration, the checkout flow that hands off to Stripe, the analytics dashboard, and the full RTL Arabic UI/UX. I also contributed to the original project proposal and system diagrams alongside a two-person team.

---

## 👩‍💻 Author

**Mymona Muhisen** — Computer Science student, Software Engineering
[GitHub](https://github.com/mymona-muhisen) · [LinkedIn](https://www.linkedin.com/in/mymona-muhisen-812384263)


# 🏠 HostelHub

<p align="center">

<img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" />
<img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" />
<img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" />
<img src="https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma" />
<img src="https://img.shields.io/badge/PostgreSQL-Neon-336791?logo=postgresql" />
<img src="https://img.shields.io/badge/NextAuth.js-Authentication-000000" />
<img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss" />
<img src="https://img.shields.io/badge/Vercel-Deployed-black?logo=vercel" />
<img src="https://img.shields.io/badge/License-MIT-green" />

</p>

<p align="center">

# Hostel Financial Management System

A modern full-stack hostel financial management platform built with **Next.js 16**, **React 19**, **TypeScript**, **Prisma ORM**, **Neon PostgreSQL**, and **NextAuth.js**.

HostelHub streamlines hostel financial operations by managing member contributions, leave records, shared expenses, reimbursements, monthly accounting, and financial reporting through a secure role-based system.

</p>

---

# 🌐 Live Demo

## https://apunlog.vercel.app

---

# ✨ Key Features

## 👥 Member Management

- Secure authentication using NextAuth.js
- Role-based authorization
- Add hostel members
- Activate / Deactivate members
- Member status management
- Admin-only user management

---

## 💰 Monthly Contributions

- Automatic contribution generation
- Contribution calculation based on leave duration
- Full contribution
- Half contribution
- Zero contribution
- Manual payment recording
- Outstanding payment tracking

---

## 🍽 Expense Management

- Record hostel purchases
- Expense categorization
- Edit expenses
- Delete expenses
- Reimbursement tracking
- Pending reimbursement management
- Paid reimbursement history

---

## 🏖 Leave Management

Members can

- Submit leave requests
- View leave history

Administrators and Treasurers can

- Add leave on behalf of members
- Delete leave records
- Manage all hostel leave records

---

## 📊 Financial Dashboard

Real-time financial overview including

- Opening Balance
- Expected Contributions
- Collected Contributions
- Outstanding Contributions
- Total Expenses
- Pending Reimbursements
- Cash On Hand
- Balance After Commitments
- Accounting Status
- Outstanding Members

---

## 📈 Reports

Generate monthly reports containing

- Collection Summary
- Expense Summary
- Outstanding Contributions
- Expense Breakdown
- Monthly Financial Summary
- Closing Balance
- Historical Monthly Snapshots

---

## 🔒 Monthly Accounting Lock

HostelHub implements a month-locking mechanism similar to accounting software.

After closing a month

- Contributions cannot be modified
- Expenses cannot be modified
- Leave records cannot affect calculations
- Financial snapshots become permanent
- Opening balance automatically carries forward

---

# 📸 Application Screenshots

## Login

<p align="center">
<img src="screenshots/login.png" width="900">
</p>

---

## Admin Dashboard

<p align="center">
<img src="screenshots/admin.png" width="900">
</p>

---

## Member Dashboard

<p align="center">
<img src="screenshots/member.png" width="900">
</p>

---

# 📐 System Design

## User (Use Case) Diagram

<p align="center">
<img src="screenshots/user_diagram.png" width="900">
</p>

---

## Entity Relationship Diagram

<p align="center">
<img src="screenshots/er_diagram.png" width="900">
</p>

---

## Activity Diagram

<p align="center">
<img src="screenshots/activity_diagram.png" width="900">
</p>

---

## Monthly Accounting Workflow

<p align="center">
<img src="screenshots/monthly_activity_diagram.png" width="900">
</p>

---

# 🏗 Architecture

```
                    Next.js 16
                         │
        ┌────────────────────────────────┐
        │                                │
 Authentication                 Client Interface
        │                                │
        └──────────────┬─────────────────┘
                       │
                Route Handlers
                       │
                  Prisma ORM
                       │
              Neon PostgreSQL
```

---

# 🛠 Technology Stack

| Category | Technology |
|-----------|------------|
| Frontend | Next.js 16 |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| ORM | Prisma |
| Database | PostgreSQL |
| Cloud Database | Neon |
| Authentication | NextAuth.js |
| Deployment | Vercel |

---

# 👤 User Roles

## 👑 Administrator

- Manage members
- Activate / Deactivate users
- Generate monthly contributions
- Record expenses
- Manage reimbursements
- Add leave for any member
- Delete leave records
- Close accounting months
- View reports

---

## 💼 Treasurer

- Generate contributions
- Record expenses
- Manage reimbursements
- Close accounting months
- View reports
- Add leave records

---

## 👤 Member

- Login
- Submit leave
- View contributions
- View expenses
- Track reimbursements

---

# 📂 Project Structure

```
hostelhub
│
├── app/
│   ├── api/
│   ├── dashboard/
│   ├── members/
│   ├── expenses/
│   ├── contributions/
│   ├── leaves/
│   ├── reports/
│   └── settings/
│
├── lib/
│
├── prisma/
│
├── public/
│
├── scripts/
│
├── types/
│
└── screenshots/
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/mziarehman4353/hostelhub.git

cd hostelhub
```

Install dependencies

```bash
npm install
```

---

# ⚙ Environment Variables

Create a `.env` file

```env
DATABASE_URL=

NEXTAUTH_URL=http://localhost:3000

NEXTAUTH_SECRET=
```

---

# 🗄 Database Setup

Generate Prisma Client

```bash
npx prisma generate
```

Run migrations

```bash
npx prisma migrate deploy
```

or

```bash
npx prisma migrate dev
```

---

# ▶ Run Development Server

```bash
npm run dev
```

Visit

```
http://localhost:3000
```

---

# 🚀 Deployment

HostelHub is production-ready and deployed on **Vercel** with **Neon PostgreSQL**.

Production environment variables

```
DATABASE_URL

NEXTAUTH_URL

NEXTAUTH_SECRET
```

---

# 🔐 Security Features

- Secure Authentication
- Role-Based Access Control
- Protected API Routes
- Server-side Authorization
- Monthly Accounting Lock
- Financial Data Validation
- Input Validation
- Prisma ORM Protection

---

# 📋 Roadmap

- [x] Authentication
- [x] Member Management
- [x] Monthly Contributions
- [x] Leave Management
- [x] Expense Tracking
- [x] Reimbursements
- [x] Financial Dashboard
- [x] Reports
- [x] Accounting Lock
- [x] PostgreSQL Migration
- [x] Vercel Deployment

Future Improvements

- PDF Report Export
- Email Notifications
- Receipt Upload
- Charts & Analytics
- Mobile Responsive Enhancements
- Dark Mode
- Multi-Hostel Support
- Multi-Currency Support

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature/new-feature
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Zia Ul Rehman Zafar**

- GitHub: https://github.com/mziarehman4353
- Live Demo: https://apunlog.vercel.app

---

<p align="center">

⭐ If you find HostelHub useful, please consider giving the repository a star!

</p>

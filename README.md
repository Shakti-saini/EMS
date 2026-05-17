# 🏢 Employee Management System (EMS) — MERN Stack

A full-featured Employee Management System built with **MongoDB, Express, React, Node.js**.

---

## 📦 Modules Included

| Module | Features |
|--------|----------|
| **Auth** | Login, JWT, Roles (Admin/HR/Employee), Forgot/Reset Password |
| **Employees** | Add/Edit/Delete, Profile, Photo Upload, Auto Employee ID |
| **Departments** | CRUD, Assign Head, Employee Count |
| **Attendance** | Check In/Out, Late Tracking, Monthly Report |
| **Leaves** | Apply, Approve/Reject, Balance, Types |
| **Payroll** | Salary Slip, Allowances, Deductions, PDF Download |
| **Tasks** | Assign, Priority, Status, Comments, Progress |
| **Performance** | Ratings, KPIs, Manager Feedback |
| **Notice Board** | Announcements, Pin, Types |
| **Documents** | Upload Aadhaar/PAN/Resume etc., Cloudinary |
| **Holidays** | Calendar by Month/Year, Types |
| **Dashboard** | Stats, Charts, Trends |
| **Chat** | 1-on-1 messaging, Socket.io real-time |
| **Notifications** | In-app, Real-time via Socket |
| **Settings** | Company Info, Attendance Config, SMTP, Payroll |

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account (for file uploads)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run seed        # Seeds demo data + users
npm run dev         # Starts on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start           # Starts on http://localhost:3000
```

---

## 🔑 Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | Admin@123 |
| HR | hr@company.com | Hr@123 |
| Employee | john@company.com | Employee@123 |

---

## 🛠️ Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/employee_management
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=30d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your@email.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=noreply@company.com
FROM_NAME=EMS System

FRONTEND_URL=http://localhost:3000
```

---

## 📁 Project Structure

```
ems/
├── backend/
│   ├── server.js
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API routes
│   ├── controllers/      # Business logic
│   ├── middleware/        # Auth, error handler
│   └── utils/            # Email, Cloudinary, helpers
│
└── frontend/
    ├── src/
    │   ├── pages/        # All page components
    │   ├── components/   # Layout, Topbar, Sidebar
    │   ├── services/     # Axios API calls
    │   ├── store/        # Zustand state management
    │   └── index.css     # Global styles
    └── public/
```

---

## 📡 API Endpoints

| Resource | Endpoints |
|----------|-----------|
| Auth | POST /api/auth/login, /register, /forgot-password |
| Employees | GET/POST/PUT/DELETE /api/employees |
| Departments | GET/POST/PUT/DELETE /api/departments |
| Attendance | POST /api/attendance/checkin, /checkout |
| Leaves | GET/POST /api/leaves, PUT /:id/status |
| Payroll | POST /api/payroll/process, GET /:id/payslip |
| Tasks | GET/POST/PUT/DELETE /api/tasks |
| Performance | GET/POST/PUT /api/performance |
| Notices | GET/POST/DELETE /api/notices |
| Documents | GET/POST/DELETE /api/documents |
| Holidays | GET/POST/DELETE /api/holidays |
| Dashboard | GET /api/dashboard |
| Notifications | GET/PUT /api/notifications |
| Settings | GET/PUT /api/settings |
| Chat | GET/POST /api/chat/chats, /messages |

---

## 🔧 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Socket.io, PDFKit, Cloudinary, Nodemailer

**Frontend:** React 18, React Router v6, Zustand, Axios, Chart.js, React Hot Toast

---

## 📝 Notes

- File uploads require Cloudinary credentials
- Email features require SMTP credentials (Gmail App Password recommended)
- Real-time chat uses Socket.io (auto-configured)
- Run `npm run seed` to populate demo data

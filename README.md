# 🎓 Coaching Institute ERP System

A robust, enterprise-grade Full-Stack ERP built with **Next.js 14**, **Node.js (Express)**, **MongoDB**, **Tailwind CSS**, and **JWT Authentication**. It features modern UI components and incorporates industry-standard software design patterns.

---

## 🏗️ Architecture & Low-Level Design (LLD) Patterns

To ensure clean, maintainable, and extensible code, this project implements key GoF (Gang of Four) Design Patterns across the codebase:

### 🏭 1. Factory Pattern (`backend/services/UserFactory.js`)
*   **Purpose**: Decouples user registration from specific role implementation logic.
*   **Behavior**: Dynamically instantiates the core `User` credentials first, then instantiates and binds the appropriate profile (`Student` or `Teacher`) depending on the selected role.

### 🧭 2. Strategy Pattern (`backend/services/FeeStatusStrategy.js`)
*   **Purpose**: Decouples the logic for calculating student fee payment status, making it easy to swap rules in the future (e.g., adding grace periods or late fee rules).
*   **Behavior**: The `StandardFeeStatusStrategy` dynamically computes statuses (`paid`, `partial`, `overdue`, or `pending`) based on dates and transaction amounts using a unified Context object.

### 🔔 3. Observer Pattern (`backend/services/PaymentObserver.js`)
*   **Purpose**: Automatically triggers notifications and logs when payments occur without tight coupling inside the payment router.
*   **Behavior**: When a payment status updates, the `PaymentSubject` alerts all registered observers (e.g., `ConsoleLoggerObserver` logs transaction records to the terminal, and `ReceiptSimulatorObserver` simulates email receipt dispatch).

### 🛠️ 4. Builder Pattern (`frontend/lib/PayloadBuilders.js`)
*   **Purpose**: Streamlines form field parsing and complex payload construction on the client side.
*   **Behavior**: `ClassPayloadBuilder` and `TeacherPayloadBuilder` construct type-safe API payloads with chainable setters, normalizing string-to-array transformations (e.g., subjects, schedule days) and parsing optional fields safely.

---

## 📁 Project Structure

```
erp-coaching/
├── backend/          ← Express + MongoDB API
│   ├── middleware/   ← JWT Auth & Role Authorization
│   ├── models/       ← Mongoose Schemas (User, Student, Teacher, Class, Fee)
│   ├── routes/       ← REST API Endpoints
│   ├── services/     ← LLD Pattern Implementations (Factory, Strategy, Observer)
│   ├── server.js     ← Express App Entrypoint & Database Connection
│   └── seed.js       ← Mock Dataset Seeder
└── frontend/         ← Next.js 14 Web Application
    ├── app/          ← Pages & Routing (App Router)
    │   ├── classes/  ← Class Scheduling & Allocation Page
    │   ├── students/ ← Student Profiles & Academics (Dynamic [id] profile)
    │   └── teachers/ ← Teacher Directory Page
    ├── components/   ← Shared Reusable UI Components
    └── lib/          ← API Clients, Auth Context & Payload Builders
```

---

## 🚀 Step-by-Step Setup

### Prerequisites
Make sure you have Node.js (v18+), MongoDB (v6+), and Git installed.

### 1. Set Up the Backend
1. Open a terminal in the `backend/` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   # Windows:
   copy .env.example .env
   # Mac/Linux:
   cp .env.example .env
   ```
4. Seed the database with demo data:
   ```bash
   node seed.js
   ```
5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The server runs at `http://localhost:5000`.*

### 2. Set Up the Frontend
1. Open a second terminal in the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   # Windows:
   copy .env.local.example .env.local
   # Mac/Linux:
   cp .env.local.example .env.local
   ```
4. Start the Next.js frontend dev server:
   ```bash
   npm run dev
   ```
   *The application will launch at `http://localhost:3000`.*

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@coaching.com` | `admin123` |
| **Teacher** | `ramesh@coaching.com` | `teacher123` |
| **Student** | `arjun@student.com` | `student123` |

---

## 📌 Role Permissions & Features

### 👤 Admin
*   Full dashboard analytics with statistics and graphs.
*   Add, edit, view, and delete student and teacher profiles.
*   Manage classrooms, courses, subject schedules, and rooms.
*   Record fee payments and manage billing records.

### 👨‍🏫 Teacher
*   Access the student directory.
*   Add student academic performance/exam marks.
*   View scheduled classes and locations.

### 🎓 Student
*   View personal schedule, class information, and assigned rooms.
*   Monitor personal fee records and payment logs.

---

## 🛠️ API Endpoints Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Register a user |
| **POST** | `/api/auth/login` | Public | Authenticate a user |
| **GET** | `/api/auth/me` | Any | Get current session details |
| **GET** | `/api/students` | Admin/Teacher | Paginated student search |
| **GET** | `/api/students/:id` | Any | Get single student details |
| **POST** | `/api/students` | Admin | Create student profile |
| **PUT** | `/api/students/:id` | Admin | Edit student details |
| **DELETE** | `/api/students/:id` | Admin | Delete student |
| **POST** | `/api/students/:id/performance` | Admin/Teacher | Record exam performance |
| **GET** | `/api/teachers` | Admin | List teacher profiles |
| **POST** | `/api/teachers` | Admin | Add new teacher |
| **PUT** | `/api/teachers/:id` | Admin | Edit teacher details |
| **GET** | `/api/classes` | Any | List classes |
| **POST** | `/api/classes` | Admin | Create new class |
| **PUT** | `/api/classes/:id` | Admin | Update class details |
| **GET** | `/api/fees` | Admin | Search fee records |
| **PUT** | `/api/fees/:id` | Admin | Record fee payment transaction |

---

## ❓ Troubleshooting

*   **MongoDB Connection Error**: Make sure your local MongoDB service is running, or double-check the `MONGO_URI` connection string inside `backend/.env`.
*   **Port Collision (5000)**: If port 5000 is occupied, set `PORT=5001` in `backend/.env` and update `NEXT_PUBLIC_API_URL` to `http://localhost:5001/api` inside `frontend/.env.local`.
*   **Login Rejected**: Make sure to run `node seed.js` in the backend folder first to populate credentials.

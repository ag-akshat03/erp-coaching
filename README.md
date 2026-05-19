# 🎓 Coaching Institute ERP System

Full-stack ERP built with Next.js, Node.js (Express), MongoDB, Tailwind CSS & JWT.

---

## 📁 Project Structure

```
erp-coaching/
├── backend/          ← Express + MongoDB API
│   ├── models/       ← Mongoose schemas
│   ├── routes/       ← REST API routes
│   ├── middleware/   ← JWT auth middleware
│   ├── server.js
│   ├── seed.js       ← Demo data seeder
│   └── .env.example
└── frontend/         ← Next.js 14 app
    ├── app/          ← Pages (App Router)
    ├── components/   ← Shared UI components
    └── lib/          ← API client + Auth context
```

---

## ⚙️ Prerequisites

Install these before anything else:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| MongoDB Community | 6+ | https://www.mongodb.com/try/download/community |
| Git | Any | https://git-scm.com |

---

## 🚀 Step-by-Step Setup

### STEP 1 — Install Node.js

1. Go to https://nodejs.org
2. Download the **LTS** version (18.x or higher)
3. Run the installer — keep all defaults
4. Verify installation:
   ```
   node --version     # should print v18.x.x or higher
   npm --version      # should print 9.x.x or higher
   ```

---

### STEP 2 — Install MongoDB

1. Go to https://www.mongodb.com/try/download/community
2. Select **Version 7.0**, your OS, and MSI package
3. Run the installer
4. During install, check **"Install MongoDB as a Service"** — this makes it auto-start
5. Also install **MongoDB Compass** (the GUI) when prompted — optional but useful
6. Verify MongoDB is running:
   ```
   # Windows — open Command Prompt as Administrator:
   net start MongoDB

   # Mac/Linux:
   brew services start mongodb-community
   # OR
   sudo systemctl start mongod
   ```

---

### STEP 3 — Get the Project Files

If you downloaded a ZIP, extract it to a folder like `C:\Projects\erp-coaching` or `~/projects/erp-coaching`.

Then open a terminal (Command Prompt / PowerShell / Terminal) and navigate into it:
```
cd C:\Projects\erp-coaching       # Windows
cd ~/projects/erp-coaching        # Mac/Linux
```

---

### STEP 4 — Set Up the Backend

Open a terminal in the `backend/` folder:

```bash
cd backend
```

**4a. Install dependencies:**
```bash
npm install
```

**4b. Create your environment file:**
```bash
# Windows (Command Prompt):
copy .env.example .env

# Mac/Linux:
cp .env.example .env
```

**4c. Open `.env` and check the values** (defaults work for local dev):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/erp_coaching
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

> ⚠️ Change `JWT_SECRET` to any long random string before deploying to production.

**4d. Seed the database with demo data:**
```bash
node seed.js
```

You should see:
```
✅ MongoDB connected
✅ Admin created
✅ Teachers created
✅ Classes created
✅ Students created
✅ Fee records created
🎉 Seeding complete!
```

**4e. Start the backend server:**
```bash
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5000
```

> Leave this terminal open. The backend must keep running.

---

### STEP 5 — Set Up the Frontend

Open a **second terminal** (keep the first one running the backend), navigate to the `frontend/` folder:

```bash
cd frontend       # from the erp-coaching root
```

**5a. Install dependencies:**
```bash
npm install
```
> This may take 1–2 minutes.

**5b. Create the environment file:**
```bash
# Windows:
copy .env.local.example .env.local

# Mac/Linux:
cp .env.local.example .env.local
```

The file should contain:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**5c. Start the frontend:**
```bash
npm run dev
```

You should see:
```
▲ Next.js 14.0.4
- Local: http://localhost:3000
```

---

### STEP 6 — Open the App

Open your browser and go to:
```
http://localhost:3000
```

You'll be redirected to the login page.

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@coaching.com | admin123 |
| Teacher | ramesh@coaching.com | teacher123 |
| Student | arjun@student.com | student123 |

---

## 📌 What Each Role Can Do

### Admin
- View dashboard with revenue charts & stats
- Add/view/delete students and teachers
- Create and manage classes with schedules
- Create fee records and record payments
- Full access to all features

### Teacher
- View student list
- Add performance/marks for students
- View class schedules

### Student
- View their own class and schedule
- View their own fee records

---

## 🛠️ API Endpoints Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Any | Get current user |
| GET | /api/students | Admin/Teacher | List students |
| POST | /api/students | Admin | Create student |
| DELETE | /api/students/:id | Admin | Delete student |
| GET | /api/teachers | Admin | List teachers |
| POST | /api/teachers | Admin | Create teacher |
| GET | /api/classes | Any | List classes |
| POST | /api/classes | Admin | Create class |
| GET | /api/fees | Admin | List fees |
| POST | /api/fees | Admin | Create fee record |
| PUT | /api/fees/:id | Admin | Record payment |
| GET | /api/dashboard/stats | Admin | Dashboard stats |

---

## ❓ Troubleshooting

**"Cannot connect to MongoDB"**
- Make sure MongoDB service is running (see Step 2)
- Check that `MONGO_URI` in `.env` is correct

**"Port 5000 already in use"**
- Change `PORT=5001` in `.env` and update `NEXT_PUBLIC_API_URL` in `.env.local` to match

**"npm install fails"**
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again

**Frontend shows blank / won't load**
- Make sure the backend is running on port 5000
- Check browser console (F12) for error messages

**Login says "Invalid email or password"**
- Make sure you ran `node seed.js` in the backend folder first

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Charts | Chart.js + react-chartjs-2 |
| HTTP Client | Axios |
| Notifications | react-hot-toast |

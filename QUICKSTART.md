# SmartDCA Quick Start Guide

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Seed the Database
```bash
cd backend
npm run seed
```

This creates:
- 1 Admin user (admin@fedex.com / admin123)
- 4 DCA agencies with users
- 50 sample cases with realistic data

### Step 3: Start the Application

**Option A: Windows Users**
```bash
# From the root directory
START.bat
```

**Option B: Manual Start**
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔑 Login Credentials

### Admin Account
- Email: `admin@fedex.com`
- Password: `admin123`

### DCA Accounts
- Email: `john@stellar.com` | Password: `dca123`
- Email: `sarah@premier.com` | Password: `dca123`
- Email: `mike@elite.com` | Password: `dca123`
- Email: `lisa@rapid.com` | Password: `dca123`

## 📱 Demo Flow for Hackathon

### As Admin:
1. Login with admin credentials
2. View dashboard with all KPIs
3. Click "Create New Case" - fill in customer details
4. See the case appear with auto-calculated priority
5. Click "Assign" on any unassigned case
6. Select a DCA and assign the case

### As DCA:
1. Logout and login with john@stellar.com
2. View your assigned cases and performance metrics
3. Click "Update" on any case
4. Change status, add recovery amount and notes
5. Submit and see your metrics update

## 🔧 Troubleshooting

### MongoDB Connection Error
The app uses a cloud MongoDB instance. If you see connection errors:
- Check your internet connection
- The credentials in `.env` are pre-configured

### Port Already in Use
If port 5000 or 3000 is busy:
```bash
# Change PORT in backend/.env
PORT=5001

# Change port in frontend/vite.config.js
server: { port: 3001 }
```

### Frontend Not Loading
```bash
cd frontend
npm install
npm run dev
```

### Backend API Errors
```bash
cd backend
npm install
node server.js
```

## 📚 Tech Stack

- **Frontend**: React 19 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas (Cloud)
- **Auth**: JWT with bcrypt
- **Charts**: Recharts

## 🎨 Features Showcase

✅ Role-based authentication
✅ AI-driven case prioritization
✅ Real-time SLA tracking
✅ Comprehensive admin dashboard
✅ DCA performance metrics
✅ Case assignment workflow
✅ Status update tracking
✅ Audit trail logging
✅ Responsive design with pastel UI
✅ Search and filter functionality

## 📊 Sample Data Included

- 50 cases across different statuses
- 4 active DCA agencies
- 5 user accounts (1 admin + 4 DCAs)
- Realistic amounts, aging, and priority scores
- Pre-assigned cases for testing DCA portal

## 💡 Pro Tips

1. **For Demo**: Use admin account first to show case creation and assignment
2. **For Impact**: Show how priority score auto-calculates from formula
3. **For WOW Factor**: Demonstrate SLA breach warnings in real-time
4. **For Polish**: Show the pastel design and smooth animations

## 🚨 Important Notes

- All MongoDB credentials are included and working
- No additional setup required beyond npm install
- Sample data is reset each time you run `npm run seed`
- Frontend auto-refreshes on code changes (Vite HMR)

---

**Ready to impress? Start the app and demo away! 🎯**

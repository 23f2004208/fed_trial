# SmartDCA - FedEx Debt Collection Management System

🎯 **Hackathon-Ready Solution** for digitally managing Debt Collection Agencies (DCAs)

## 📋 Overview

SmartDCA replaces manual Excel and email-based DCA management with a centralized, AI-assisted, workflow-driven platform. Built specifically for FedEx to streamline the management of thousands of overdue customer accounts via external DCAs.

## 🧱 Tech Stack

- **Frontend**: React 19 + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB (Cloud-hosted on Atlas)
- **Authentication**: JWT-based
- **Charts**: Recharts
- **Styling**: Custom CSS with pastel design system

## 🎨 Design System

- **Background**: Warm pastel yellow (#FFE596)
- **Success/Positive**: Tea Green (#C3DAC3)
- **Neutral**: Ash Grey (#A1B0AB), Grey Olive (#929487)
- **Primary**: Deep Black (#050505) for sidebar, text, and CTAs
- **Style**: Minimal, soft, friendly with rounded corners and smooth shadows

## 👥 User Roles

1. **Admin (FedEx Team)**
   - View comprehensive dashboard with KPIs
   - Create and manage cases
   - Assign cases to DCAs
   - Monitor DCA performance
   - Track SLA compliance

2. **DCA User**
   - View assigned cases
   - Update case status and remarks
   - Record recovery amounts
   - Track personal performance metrics

## 🚀 Features Implemented

### 1️⃣ Authentication & Authorization
- Secure JWT-based login
- Role-based access control (Admin / DCA)
- Protected routes
- Auto-redirect based on role

### 2️⃣ Case Management
- Create overdue cases with full details
- AI-driven priority scoring: `(amount * 0.4) + (agingDays * 0.3) + (riskScore * 0.3)`
- Automatic priority-based sorting
- Case assignment to DCAs
- Status tracking (Open, In-Progress, Closed, Recovered, Written-Off)

### 3️⃣ Workflow & SLA Tracking
- Automatic SLA timer on assignment
- SLA breach flagging
- Escalation status for delayed cases
- Full audit trail of case updates

### 4️⃣ Admin Dashboard
- Total overdue amount
- Recovery rate calculation
- SLA compliance percentage
- High-priority case count
- Case aging distribution
- DCA performance metrics
- Real-time case filtering and search

### 5️⃣ DCA Portal
- Personal performance metrics
- Assigned cases view
- Case status update interface
- Recovery amount tracking
- SLA breach alerts

### 6️⃣ Security & Governance
- Password hashing with bcrypt
- JWT token validation
- Role-based API middleware
- Complete audit trail in CaseUpdates and SLALogs

## 📊 KPIs Displayed

- **Recovery Rate**: Percentage of amount recovered vs total overdue
- **SLA Compliance**: Percentage of cases resolved within SLA
- **DCA Success Rate**: Individual DCA performance metrics
- **Case Aging**: Distribution of cases by age buckets
- **Priority Distribution**: High/Medium/Low priority cases

## 🗂️ Project Structure

```
smartdca/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   ├── User.js               # User schema with auth
│   │   ├── DCA.js                # DCA agency schema
│   │   ├── Case.js               # Case schema with priority calc
│   │   ├── CaseUpdate.js         # Audit trail for updates
│   │   └── SLALog.js             # SLA tracking
│   ├── controllers/
│   │   ├── authController.js     # Login, register, getMe
│   │   ├── caseController.js     # CRUD + assign + status update
│   │   ├── dcaController.js      # DCA management
│   │   └── dashboardController.js # Admin & DCA metrics
│   ├── middleware/
│   │   └── auth.js               # JWT & role validation
│   ├── routes/
│   │   ├── auth.js
│   │   ├── cases.js
│   │   ├── dcas.js
│   │   └── dashboard.js
│   ├── .env                      # Environment variables
│   ├── server.js                 # Express app entry point
│   ├── seed.js                   # Sample data generator
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx       # Navigation sidebar
    │   │   ├── Sidebar.css
    │   │   └── ProtectedRoute.jsx # Route guard
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state
    │   ├── pages/
    │   │   ├── Login.jsx         # Authentication page
    │   │   ├── AdminDashboard.jsx # Admin interface
    │   │   ├── AdminDashboard.css
    │   │   └── DCADashboard.jsx  # DCA interface
    │   ├── api.js                # Axios API calls
    │   ├── App.jsx               # Router setup
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account (provided credentials work out of the box)
- npm or yarn

### Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Seed the database with sample data
npm run seed

# Start the backend server
npm start
```

Backend will run on `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend folder (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend will run on `http://localhost:3000`

## 🔑 Demo Credentials

### Admin Account
- **Email**: admin@fedex.com
- **Password**: admin123
- **Access**: Full system management, create cases, assign DCAs, view all metrics

### DCA Accounts
- **Email**: john@stellar.com | **Password**: dca123
- **Email**: sarah@premier.com | **Password**: dca123
- **Email**: mike@elite.com | **Password**: dca123
- **Email**: lisa@rapid.com | **Password**: dca123
- **Access**: View and update assigned cases only

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Cases
- `GET /api/cases` - Get all cases (Protected, filtered by role)
- `GET /api/cases/:id` - Get single case with updates
- `POST /api/cases` - Create new case (Admin only)
- `PUT /api/cases/:id` - Update case (Admin only)
- `DELETE /api/cases/:id` - Delete case (Admin only)
- `PUT /api/cases/:id/assign` - Assign case to DCA (Admin only)
- `PUT /api/cases/:id/status` - Update case status (Protected)

### DCAs
- `GET /api/dcas` - Get all DCAs (Protected)
- `GET /api/dcas/:id` - Get single DCA
- `POST /api/dcas` - Create DCA (Admin only)
- `PUT /api/dcas/:id` - Update DCA (Admin only)
- `DELETE /api/dcas/:id` - Deactivate DCA (Admin only)

### Dashboard
- `GET /api/dashboard/admin` - Admin dashboard metrics (Admin only)
- `GET /api/dashboard/dca` - DCA dashboard metrics (DCA only)

## 🎯 Key Features Demo Flow

### For Hackathon Judges:

1. **Login as Admin** (admin@fedex.com / admin123)
   - View comprehensive dashboard with 5+ KPIs
   - See case aging distribution
   - Check DCA performance metrics

2. **Create a New Case**
   - Click "+ Create New Case"
   - Fill in customer details, amount, aging days, risk score
   - Case automatically calculates priority score
   - Submit and see it appear in the table

3. **Assign Case to DCA**
   - Find an "Unassigned" case in the table
   - Click "Assign" button
   - Select a DCA from the dropdown (shows success rates)
   - Assign and watch the SLA timer start

4. **Login as DCA** (john@stellar.com / dca123)
   - View personalized dashboard with your metrics
   - See assigned cases with priority and SLA status
   - Click "Update" on any case
   - Change status, add recovery amount, notes
   - Submit and see metrics update in real-time

5. **Track SLA Breaches**
   - Cases that exceed SLA days show ⚠️ warning
   - Admin can see compliance percentage
   - Automated escalation tracking

## 🔧 Configuration

### Environment Variables (backend/.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://mayurapallavi_db_user:YoLDdiIL7K9Pck7N@cluster0.lo1de2w.mongodb.net/smartdca?retryWrites=true&w=majority
JWT_SECRET=smartdca_jwt_secret_key_fedex_2026
JWT_EXPIRE=7d
```

### API Proxy (frontend/vite.config.js)
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    }
  }
}
```

## 📈 Scalability Considerations

- **Database**: MongoDB indexes on frequently queried fields
- **API**: Pagination ready (can be added to case queries)
- **Caching**: Redis can be integrated for dashboard metrics
- **File Uploads**: Multer/S3 integration ready for recovery documents
- **Real-time**: Socket.io can be added for live updates
- **Microservices**: Services can be split (auth, cases, analytics)

## 🛡️ Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens with expiration
- Role-based middleware protection
- CORS enabled for frontend communication
- Input validation on all endpoints
- MongoDB injection protection via Mongoose

## 🚦 Production Deployment Checklist

- [ ] Set strong JWT_SECRET in production
- [ ] Enable HTTPS/SSL
- [ ] Add rate limiting (express-rate-limit)
- [ ] Implement request validation (express-validator)
- [ ] Add comprehensive error logging (Winston/Morgan)
- [ ] Set up MongoDB backup strategy
- [ ] Configure environment-specific configs
- [ ] Add health check endpoints
- [ ] Implement API documentation (Swagger)
- [ ] Set up monitoring (PM2, New Relic)

## 📝 Future Enhancements

- **AI-Powered Insights**: ML model for case priority prediction
- **Communication Hub**: In-app messaging between Admin and DCAs
- **Document Management**: Upload payment receipts, legal docs
- **Automated Notifications**: Email/SMS for SLA breaches
- **Advanced Analytics**: Trend analysis, forecasting
- **Mobile App**: React Native version for field DCAs
- **Bulk Operations**: Import/export cases via CSV
- **Custom Reports**: Generate PDF reports with charts

## 🤝 Contributing

This is a hackathon demo project. For production use, please:
1. Review security configurations
2. Add comprehensive test coverage
3. Implement proper error boundaries
4. Add API documentation
5. Set up CI/CD pipelines

## 📄 License

MIT License - Built for FedEx DCA Management Hackathon 2026

## 👨‍💻 Support

For issues or questions:
- Check backend logs in terminal
- Check browser console for frontend errors
- Verify MongoDB connection
- Ensure all dependencies are installed

---

**Built with ❤️ for FedEx Hackathon 2026**

*Transforming debt collection from chaos to clarity*

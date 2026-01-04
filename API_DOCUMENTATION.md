# SmartDCA API Documentation

Base URL: `http://localhost:5000/api`

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 📍 Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/auth/register`
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "admin" | "dca",
  "dcaId": "optional-dca-id-for-dca-users"
}
```

**Response (201):**
```json
{
  "_id": "user-id",
  "name": "John Doe",
  "email": "user@example.com",
  "role": "admin",
  "dcaId": null,
  "token": "jwt-token-here"
}
```

---

#### POST `/auth/login`
Login to get JWT token.

**Request Body:**
```json
{
  "email": "admin@fedex.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "_id": "user-id",
  "name": "FedEx Admin",
  "email": "admin@fedex.com",
  "role": "admin",
  "dcaId": null,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

#### GET `/auth/me`
Get current user information.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "_id": "user-id",
  "name": "FedEx Admin",
  "email": "admin@fedex.com",
  "role": "admin",
  "dcaId": null,
  "active": true,
  "createdAt": "2026-01-04T10:00:00.000Z"
}
```

---

### Case Routes (`/api/cases`)

#### GET `/cases`
Get all cases (filtered by role).

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status (Open, In-Progress, Closed, Recovered)
- `assignedDCA` (optional): Filter by DCA ID
- `search` (optional): Search by case number or customer name

**Example:** `/cases?status=Open&search=Acme`

**Response (200):**
```json
[
  {
    "_id": "case-id",
    "caseNumber": "FDX-1704362400000-00001",
    "customerName": "Acme Corporation #1",
    "customerEmail": "contact1@acmecorporation.com",
    "customerPhone": "+1-555-1234",
    "amountDue": 15000,
    "agingDays": 45,
    "riskScore": 75,
    "priorityScore": 45.5,
    "status": "In-Progress",
    "assignedDCA": {
      "_id": "dca-id",
      "name": "Stellar Recovery Services",
      "contactPerson": "John Smith"
    },
    "assignedAt": "2026-01-01T10:00:00.000Z",
    "slaDays": 30,
    "slaBreached": true,
    "escalated": false,
    "recoveredAmount": 0,
    "closedAt": null,
    "remarks": "Follow-up in progress",
    "createdBy": "user-id",
    "createdAt": "2025-12-15T10:00:00.000Z",
    "updatedAt": "2026-01-01T10:00:00.000Z"
  }
]
```

---

#### GET `/cases/:id`
Get single case with update history.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "case": {
    "_id": "case-id",
    "caseNumber": "FDX-1704362400000-00001",
    // ... full case details
  },
  "updates": [
    {
      "_id": "update-id",
      "caseId": "case-id",
      "updatedBy": {
        "_id": "user-id",
        "name": "John Smith",
        "email": "john@stellar.com"
      },
      "previousStatus": "Open",
      "newStatus": "In-Progress",
      "remarks": "Started collection process",
      "recoveryAmount": 0,
      "actionTaken": "Called customer, left voicemail",
      "nextFollowUpDate": null,
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

---

#### POST `/cases`
Create a new case (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "customerName": "Acme Corporation",
  "customerEmail": "billing@acme.com",
  "customerPhone": "+1-555-1234",
  "amountDue": 25000,
  "agingDays": 60,
  "riskScore": 80,
  "slaDays": 30,
  "remarks": "High priority account"
}
```

**Response (201):**
```json
{
  "_id": "new-case-id",
  "caseNumber": "FDX-1704362400000-00051",
  "customerName": "Acme Corporation",
  // ... full case details
  "priorityScore": 58.0,
  "status": "Open",
  "createdAt": "2026-01-04T10:00:00.000Z"
}
```

---

#### PUT `/cases/:id/assign`
Assign case to a DCA (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "dcaId": "dca-id-here"
}
```

**Response (200):**
```json
{
  "_id": "case-id",
  "caseNumber": "FDX-1704362400000-00001",
  // ... full case details
  "assignedDCA": {
    "_id": "dca-id",
    "name": "Stellar Recovery Services"
  },
  "assignedAt": "2026-01-04T10:00:00.000Z",
  "status": "In-Progress"
}
```

---

#### PUT `/cases/:id/status`
Update case status (All authenticated users).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "Recovered",
  "remarks": "Full payment received",
  "recoveryAmount": 25000,
  "actionTaken": "Customer paid via wire transfer",
  "nextFollowUpDate": null
}
```

**Response (200):**
```json
{
  "_id": "case-id",
  "caseNumber": "FDX-1704362400000-00001",
  // ... updated case details
  "status": "Recovered",
  "recoveredAmount": 25000,
  "closedAt": "2026-01-04T10:00:00.000Z"
}
```

---

#### PUT `/cases/:id`
Update case details (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "customerName": "Updated Name",
  "amountDue": 30000,
  "remarks": "Updated remarks"
}
```

---

#### DELETE `/cases/:id`
Delete a case (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Case deleted successfully"
}
```

---

### DCA Routes (`/api/dcas`)

#### GET `/dcas`
Get all active DCAs.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
[
  {
    "_id": "dca-id",
    "name": "Stellar Recovery Services",
    "contactPerson": "John Smith",
    "email": "john@stellar.com",
    "phone": "+1-555-0101",
    "location": "Memphis, TN",
    "performanceRating": 4.5,
    "totalAssignedCases": 45,
    "totalRecoveredCases": 32,
    "totalRecoveredAmount": 125000,
    "successRate": "71.11",
    "active": true,
    "createdAt": "2025-12-01T10:00:00.000Z"
  }
]
```

---

#### GET `/dcas/:id`
Get single DCA details.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "_id": "dca-id",
  "name": "Stellar Recovery Services",
  // ... full DCA details
}
```

---

#### POST `/dcas`
Create a new DCA (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "New DCA Agency",
  "contactPerson": "Jane Doe",
  "email": "jane@newdca.com",
  "phone": "+1-555-9999",
  "location": "New York, NY"
}
```

**Response (201):**
```json
{
  "_id": "new-dca-id",
  "name": "New DCA Agency",
  // ... full DCA details
  "totalAssignedCases": 0,
  "totalRecoveredCases": 0,
  "totalRecoveredAmount": 0
}
```

---

#### PUT `/dcas/:id`
Update DCA details (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "contactPerson": "Updated Contact",
  "phone": "+1-555-8888"
}
```

---

#### DELETE `/dcas/:id`
Deactivate a DCA (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "DCA deactivated successfully"
}
```

---

### Dashboard Routes (`/api/dashboard`)

#### GET `/dashboard/admin`
Get admin dashboard metrics (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "summary": {
    "totalCases": 50,
    "totalOverdueAmount": 850000,
    "totalRecoveredAmount": 450000,
    "recoveryRate": "34.62",
    "slaCompliance": "75.00",
    "highPriorityCases": 15
  },
  "casesByStatus": [
    { "_id": "Open", "count": 12 },
    { "_id": "In-Progress", "count": 20 },
    { "_id": "Closed", "count": 8 },
    { "_id": "Recovered", "count": 10 }
  ],
  "agingDistribution": [
    { "_id": 30, "count": 15, "totalAmount": 250000 },
    { "_id": 60, "count": 20, "totalAmount": 400000 },
    { "_id": 90, "count": 10, "totalAmount": 150000 }
  ],
  "topDCAs": [
    {
      "_id": "dca-id",
      "name": "Elite Debt Solutions",
      "totalRecoveredCases": 41,
      "totalAssignedCases": 52,
      "totalRecoveredAmount": 156000
    }
  ],
  "recentCases": [
    // ... array of recent cases
  ]
}
```

---

#### GET `/dashboard/dca`
Get DCA dashboard metrics (DCA only).

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "dca": {
    "_id": "dca-id",
    "name": "Stellar Recovery Services",
    // ... DCA details
  },
  "summary": {
    "openCases": 13,
    "recoveredCases": 32,
    "totalAssignedCases": 45,
    "totalRecoveredAmount": 125000,
    "totalAssignedAmount": 850000,
    "slaBreached": 3,
    "successRate": "71.11"
  },
  "assignedCases": [
    // ... array of assigned cases (max 20)
  ]
}
```

---

## 🔒 Authentication Flow

1. **Login**: POST to `/auth/login` with credentials
2. **Receive Token**: Get JWT token in response
3. **Store Token**: Save to localStorage
4. **Use Token**: Include in Authorization header for all requests
5. **Auto-Refresh**: Frontend checks token on mount via `/auth/me`

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "message": "Not authorized, no token"
}
```

### 403 Forbidden
```json
{
  "message": "Access denied. Admin only."
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Error message",
  "error": "Detailed error (dev mode only)"
}
```

---

## 📊 Priority Score Calculation

The AI-driven priority score is calculated as:

```javascript
priorityScore = (amountDue * 0.4) + (agingDays * 0.3) + (riskScore * 0.3)
```

**Example:**
- Amount Due: $25,000
- Aging Days: 90
- Risk Score: 80

**Calculation:**
```
(25000 * 0.4) + (90 * 0.3) + (80 * 0.3)
= 10000 + 27 + 24
= 10051
```

Priority ranges:
- **High**: ≥ 60
- **Medium**: 30-59
- **Low**: < 30

---

## 🔄 Case Status Flow

```
Open → In-Progress → Recovered/Closed/Written-Off
```

- **Open**: Newly created, not assigned
- **In-Progress**: Assigned to DCA, actively working
- **Recovered**: Payment received
- **Closed**: Resolved without recovery
- **Written-Off**: Uncollectable

---

## 🕐 SLA Tracking

1. SLA timer starts when case is assigned (`assignedAt`)
2. Default SLA is 30 days (configurable per case)
3. `slaBreached` flag set if current time exceeds deadline
4. SLALog created on assignment, updated on resolution

---

## 🧪 Testing with cURL

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fedex.com","password":"admin123"}'
```

### Get Cases (with token)
```bash
curl -X GET http://localhost:5000/api/cases \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Case
```bash
curl -X POST http://localhost:5000/api/cases \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName":"Test Corp",
    "customerEmail":"test@corp.com",
    "amountDue":15000,
    "agingDays":45,
    "riskScore":70
  }'
```

---

## 🔌 Postman Collection

Import this into Postman for quick testing:

**Environment Variables:**
- `baseUrl`: http://localhost:5000/api
- `token`: (set after login)

**Pre-request Script for Auth:**
```javascript
pm.request.headers.add({
  key: 'Authorization',
  value: 'Bearer ' + pm.environment.get('token')
});
```

---

**Need help? Check the backend terminal for detailed error logs!**

# 🥛 Dairy Management System — Backend

Spring Boot 3.2 · MySQL · JWT · REST API

---

## 📁 Project Structure

```
dairy-backend/
├── pom.xml
├── schema.sql                         ← Run this first in MySQL
├── src/main/
│   ├── resources/
│   │   └── application.properties    ← Set DB credentials here
│   └── java/com/dairy/
│       ├── DairyApplication.java
│       ├── config/
│       │   ├── SecurityConfig.java   ← JWT + role guards + CORS
│       │   ├── JwtAuthFilter.java    ← Reads Bearer token
│       │   └── WebMvcConfig.java     ← Serves /uploads/** files
│       ├── entity/                   ← 13 JPA entities
│       ├── repository/               ← 13 JPA repositories
│       ├── dto/
│       │   ├── request/              ← Request body classes
│       │   └── response/             ← ApiResponse, LoginResponse
│       ├── service/                  ← AuthService, SuperAdminService,
│       │                                AdminService, OwnerService, FarmerService
│       ├── controller/               ← 5 REST controllers
│       ├── util/
│       │   ├── JwtUtil.java          ← Token generation + validation
│       │   └── FileUtil.java         ← Saves uploaded files to disk
│       └── exception/
│           ├── AppException.java
│           └── GlobalExceptionHandler.java
```

---

## ⚡ Quick Start

### 1. Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.x

### 2. Database Setup
```sql
-- In MySQL:
source /path/to/schema.sql
```

### 3. Configure Database
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/dairy_db?...
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### 4. Run
```bash
cd dairy-backend
mvn spring-boot:run
```
Server starts at: `http://localhost:8080`

---

## 🔐 Authentication

All protected endpoints require:
```
Authorization: Bearer <token>
```

**Default Super Admin:**
```
Email:    admin@dairy.com
Password: Admin@123
```

**Token is valid for 24 hours. No refresh tokens needed.**

---

## 👥 Roles & Access

| Role                 | URL Prefix       | Token Role value        |
|----------------------|------------------|--------------------------|
| Super Admin          | `/api/super-admin` | `SUPER_ADMIN`          |
| Dairy Company Admin  | `/api/admin`       | `DAIRY_COMPANY_ADMIN`  |
| Dairy Owner          | `/api/owner`       | `DAIRY_OWNER`          |
| Farmer               | `/api/farmer`      | `FARMER`               |

---

## 📡 API Endpoints

### 🔓 Public — No Token Required
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Submit registration (any user type) |
| POST | `/api/auth/login` | Login → returns JWT token |
| POST | `/api/auth/forgot-password` | Reset password via security Q&A |
| GET | `/api/auth/companies` | List active companies (for registration dropdown) |
| GET | `/api/auth/companies/{id}/cities` | Cities under a company |
| GET | `/api/auth/companies/{id}/cities/{city}/dairies` | Dairies in a city (for farmer signup) |

---

### 🔴 Super Admin — `Authorization: Bearer <token>`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/super-admin/stats` | Dashboard: total companies/admins/owners/farmers |
| POST | `/api/super-admin/companies` | Create new dairy company |
| PUT | `/api/super-admin/companies/{id}` | Update company name/cities |
| DELETE | `/api/super-admin/companies/{id}` | Soft-delete company |
| POST | `/api/super-admin/companies/{id}/subscription` | Add subscription period |
| GET | `/api/super-admin/pending-admins` | Pending company admin registrations |
| POST | `/api/super-admin/approve-admin/{tempId}` | Approve → creates admin + sends code |
| POST | `/api/super-admin/reject-admin/{tempId}` | Reject with reason |
| GET | `/api/super-admin/admins` | All active company admins |
| GET | `/api/super-admin/owners` | All active dairy owners |
| GET | `/api/super-admin/farmers` | All active farmers |

---

### 🟠 Dairy Company Admin — `/api/admin`
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/admin/profile` | Update own profile |
| POST | `/api/admin/prices` | Set milk price (fat+SNF per kg, closes previous) |
| GET | `/api/admin/prices` | Price history for this company |
| GET | `/api/admin/pending-owners` | Pending dairy owner registrations |
| POST | `/api/admin/approve-owner/{tempId}` | Approve → creates owner + sends code |
| POST | `/api/admin/reject-owner/{tempId}` | Reject with reason |
| DELETE | `/api/admin/owners/{id}` | Deactivate owner |
| POST | `/api/admin/owner-payments` | Record payment to owner (multipart + proof image) |
| GET | `/api/admin/milk-collections` | All collections for company (filter: ?year=&month=&ownerId=) |
| GET | `/api/admin/milk-collections/export` | Download as CSV (filter: ?year=&month=) |
| GET | `/api/admin/notifications` | Notifications inbox |

---

### 🟡 Dairy Owner — `/api/owner`
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/owner/profile` | Update own profile |
| GET | `/api/owner/pending-farmers` | Pending farmer registrations for this dairy |
| POST | `/api/owner/approve-farmer/{tempId}` | Approve → creates farmer + sends code |
| POST | `/api/owner/reject-farmer/{tempId}` | Reject with reason |
| DELETE | `/api/owner/farmers/{id}` | Deactivate farmer (blocked if unpaid dues exist) |
| GET | `/api/owner/farmers/search?q=` | Autocomplete search by name/code |
| GET | `/api/owner/farmers/{id}/profile` | Full farmer profile |
| POST | `/api/owner/milk-collections` | Submit milk entry (auto-calculates amount) |
| GET | `/api/owner/milk-collections` | View collections (filter: ?farmerId=&date=&year=&month=) |
| GET | `/api/owner/milk-collections/export` | Download CSV (filter: ?year=&month=) |
| POST | `/api/owner/farmer-payments` | Record payment to farmer (multipart + proof image) |
| GET | `/api/owner/farmer-payments` | All payments made to farmers |
| GET | `/api/owner/notifications` | Notifications inbox |

---

### 🟢 Farmer — `/api/farmer`
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/farmer/profile` | Update own profile |
| GET | `/api/farmer/milk-collections` | Own milk history (filter: ?date=&year=&month=&cattleType=) |
| GET | `/api/farmer/payments` | Payments received from dairy owner |
| GET | `/api/farmer/prices` | Current + historical milk prices |
| GET | `/api/farmer/notifications` | Notifications inbox |

---

## 📝 Request/Response Samples

### Login
```json
POST /api/auth/login
{
    "emailOrPhone": "admin@dairy.com",
    "password": "Admin@123"
}

Response:
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "eyJhbGciOiJIUzI1NiJ9...",
        "role": "SUPER_ADMIN",
        "userId": 1,
        "name": "Super Admin",
        "companyId": null
    }
}
```

### Register (Farmer)
```json
POST /api/auth/register
{
    "name": "Ramesh Kumar",
    "phone": "9876543210",
    "password": "pass123",
    "securityQuestion": "What is your mother's name?",
    "securityAnswer": "Sita",
    "userType": "farmer",
    "companyId": 1,
    "ownerId": 3,
    "city": "Ludhiana",
    "cattleDetails": "{\"hasCow\":true,\"cowCount\":5,\"hasBuffalo\":false}"
}
```

### Set Milk Price
```json
POST /api/admin/prices
Authorization: Bearer <admin_token>
{
    "cattleType": "cow",
    "fatPrice": 6.50,
    "snfPrice": 3.80
}
```

### Submit Milk Collection
```json
POST /api/owner/milk-collections
Authorization: Bearer <owner_token>
{
    "farmerId": 5,
    "collectionDate": "2025-08-10",
    "session": "morning",
    "entries": [
        {
            "cattleType": "cow",
            "quantityLiters": 12.5,
            "fat": 4.2,
            "snf": 8.6,
            "waterQty": 0
        }
    ]
}
```

### Record Farmer Payment (multipart)
```
POST /api/owner/farmer-payments
Authorization: Bearer <owner_token>
Content-Type: multipart/form-data

farmerId=5
paymentDate=2025-08-10
amount=2500.00
paymentMode=upi
proof=<file>
```

---

## 🛡️ Error Responses

All errors follow this format:
```json
{
    "success": false,
    "error": "INVALID_CREDENTIALS",
    "message": "Invalid credentials",
    "status": 401
}
```

Common error codes:
| Code | HTTP | Meaning |
|------|------|---------|
| `UNAUTHORIZED` | 401 | Wrong email/phone or password |
| `FORBIDDEN` | 403 | Account inactive or wrong role |
| `NOT_FOUND` | 404 | Entity does not exist |
| `ALREADY_PROCESSED` | 400 | Registration already approved/rejected |
| `FARMER_HAS_DUES` | 400 | Cannot deactivate farmer with unpaid dues |
| `NO_PRICE` | 400 | No active milk price set for that cattle type |
| `VALIDATION_ERROR` | 400 | Missing/invalid request fields |

---

## 🗄️ Code Generation Pattern

Codes are auto-generated on approval:

| Role | Format | Example |
|------|--------|---------|
| Company Admin | `ADM{companyId:03d}{count:04d}` | `ADM0010003` |
| Dairy Owner | `OWN{companyId:03d}{count:04d}` | `OWN0010012` |
| Farmer | `FRM{companyId:03d}{count:04d}` | `FRM0010047` |

---

## 💡 Milk Amount Calculation

```
amount = (quantity × fat  × fatPricePerKg)
       + (quantity × snf  × snfPricePerKg)
```
Price used = the active price at time of collection date.

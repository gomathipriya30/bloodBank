# LifeLine — Blood Bank Management System

A full-stack blood bank management system:
- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Java (Spring Boot) REST API
- **Database:** MongoDB

Features a login/registration flow for two roles (clinical **staff/doctors** and **donors/patients**), a dashboard with live stock levels, a donor registry with eligibility tracking, blood inventory management, and a blood request workflow (request → fulfill/reject, with automatic stock deduction).

---

## 1. Prerequisites

- Java 17+
- Maven 3.8+
- MongoDB running locally (or a connection string to a remote instance)
- Any static file server for the frontend (or just open the HTML files directly)

## 2. Backend setup

```bash
cd backend
```

Edit `src/main/resources/application.properties`:

```properties
spring.data.mongodb.uri=mongodb://localhost:27017/lifeline_blood_bank
app.jwt.secret=REPLACE_WITH_A_LONG_RANDOM_SECRET
app.cors.allowed-origins=http://localhost:5500
```

- `app.jwt.secret` must be at least 32 characters — generate one with `openssl rand -base64 48`.
- `app.cors.allowed-origins` should match wherever you serve the frontend from (see below).

Run it:

```bash
mvn spring-boot:run
```

The API starts on **http://localhost:8080**. MongoDB will auto-create the `lifeline_blood_bank` database and collections on first write, and the inventory service seeds all 8 blood types (A+, A-, B+, B-, AB+, AB-, O+, O-) with 0 units on startup.

## 3. Frontend setup

The frontend is plain static HTML/CSS/JS — no build step required.

**Option A — VS Code Live Server** (recommended): right-click `frontend/index.html` → "Open with Live Server" (typically runs on `http://localhost:5500`).

**Option B — Python's built-in server:**
```bash
cd frontend
python3 -m http.server 5500
```
Then visit `http://localhost:5500`.

If your frontend runs on a different port/origin, update both:
1. `app.cors.allowed-origins` in `application.properties`
2. `API_BASE` in `frontend/js/api.js` (or set `window.LIFELINE_API_BASE` before the script loads)

## 4. Using the app

1. Open the frontend — you'll land on the **Sign in** page.
2. Click **Register here** to create an account. Choose **Staff/Doctor** (manages inventory, donors, and requests) or **Donor/Patient** (submits requests, tracked as a donor).
3. After signing in you'll reach the **Dashboard**, with the sidebar giving access to:
   - **Overview** — key stats and a live blood-type inventory visualization
   - **Blood Inventory** — adjust stock per blood type (±1 / +10), with low/critical stock indicators
   - **Donors** — register donors, search, toggle eligibility, remove records
   - **Requests** — submit a blood request; staff can mark requests fulfilled (auto-deducts inventory) or rejected

## 5. Project structure

```
blood-bank-management/
├── frontend/
│   ├── index.html          # Login
│   ├── register.html       # Registration
│   ├── dashboard.html      # Overview / stats
│   ├── inventory.html      # Stock management
│   ├── donors.html         # Donor registry
│   ├── requests.html       # Blood requests
│   ├── css/style.css       # Shared design system
│   └── js/                 # api.js, auth.js, nav.js, and one file per page
└── backend/
    ├── pom.xml
    └── src/main/java/com/bloodbank/
        ├── model/          # User, Donor, BloodInventory, BloodRequest
        ├── repository/     # Spring Data MongoDB repositories
        ├── dto/            # Request/response payloads
        ├── service/        # Business logic
        ├── controller/     # REST endpoints
        ├── security/       # JWT generation + filter
        └── config/         # Security/CORS config, global exception handler
```

## 6. API reference (summary)

| Method | Endpoint                          | Auth | Description |
|--------|------------------------------------|------|--------------|
| POST   | `/api/auth/register`              | No   | Create a STAFF or DONOR account |
| POST   | `/api/auth/login`                 | No   | Returns `{ token, user }` |
| GET    | `/api/dashboard/summary`          | Yes  | Aggregate stats |
| GET    | `/api/inventory`                  | Yes  | List stock per blood type |
| PATCH  | `/api/inventory/{type}/adjust`    | Yes  | Body: `{ unitsDelta }` |
| GET    | `/api/donors`                     | Yes  | List donors |
| POST   | `/api/donors`                     | Yes  | Register a donor |
| PATCH  | `/api/donors/{id}/eligibility`    | Yes  | Body: `{ eligible }` |
| POST   | `/api/donors/{id}/donate`         | Yes  | Body: `{ date }` (optional) |
| DELETE | `/api/donors/{id}`                | Yes  | Remove a donor |
| GET    | `/api/requests`                   | Yes  | List blood requests |
| POST   | `/api/requests`                   | Yes  | Submit a request |
| PATCH  | `/api/requests/{id}/status`       | Yes  | Body: `{ status: FULFILLED\|REJECTED\|PENDING }` |

All authenticated endpoints expect `Authorization: Bearer <token>`.

## 7. Notes for production

- Rotate `app.jwt.secret` and never commit real secrets.
- Add role-based authorization (currently any authenticated user can hit any endpoint — the frontend hides staff-only actions from donors, but the API itself should also enforce this with `@PreAuthorize` before going live).
- Add HTTPS termination and set `spring.data.mongodb.uri` to your managed MongoDB instance (e.g. Atlas) with credentials.

# RedSync 🩸
### A Blood Donation Coordination and Blood Availability Management Platform

RedSync is a web application designed to connect blood donors, hospitals and people seeking blood. It brings key blood-donation activities into one place: finding available blood at approved hospitals, submitting blood requests, coordinating eligible donors, managing hospital blood inventory and organising donation camps.

The goal is to make it easier for people to discover blood availability and for hospitals to coordinate requests, donors, stock and donation activities through a shared platform.

---

## 🚨 Problem Statement

When a patient needs blood, families may have to contact multiple hospitals or blood banks to find the required blood group and component. At the same time, hospitals need to maintain stock records, respond to urgent requests and coordinate with suitable donors.

Donation camps and donor availability also need to be organised and communicated.

When these activities are handled separately, it can be difficult to get a clear view of blood availability and coordinate the people involved quickly.

## 💡 Our Solution

RedSync provides a shared platform with separate experiences for donors, hospitals and administrators, alongside public-facing blood discovery and request features.

- **For the public:** Search approved hospitals and their reported blood stock, view blood availability, discover upcoming donation camps and submit a blood request.
- **For donors:** Register and sign in using mobile OTP verification, maintain a donor profile, manage availability, view relevant requests, respond to requests and participate in donation camps.
- **For hospitals:** Manage blood requests and stock, view and coordinate with donors, organise donation camps, record camp attendance and monitor activity.
- **For administrators:** Review hospital applications and approve or reject facilities.

---

## ✨ Key Features

### 1. Public Blood Discovery
- Search approved hospitals by city, hospital name or PIN code.
- Filter hospital searches by blood group.
- View blood stock information reported by hospitals.
- View overall blood availability by blood group.
- Filter blood availability by city.
- Discover upcoming blood donation camps.
- Submit blood requests as a patient or family member.

### 2. Donor Services
- Donor registration and login using OTP verification.
- Donor profile management.
- Blood group and location information.
- Donor availability management.
- View available blood requests.
- Respond to blood requests.
- View and register for donation camps.
- Review donation history.
- Notification preferences for SMS and WhatsApp alerts.

### 3. Hospital Management
- Hospital registration and login.
- Hospital application approval workflow.
- Hospital dashboard.
- View donors in the hospital's city.
- Create and manage blood requests.
- Set request urgency and required-by information.
- Review donor responses.
- Manage blood stock by blood group and component.
- Record stock received, issued and discarded.
- Track stock batches and expiry dates.
- Set stock targets.
- Review stock movement records.
- Create, update and cancel donation camps.
- Manage camp registrations and donor attendance.

### 4. Administrator Dashboard
- Administrator login.
- View platform summary information.
- Review hospital applications.
- Approve or reject hospital applications.
- Access uploaded hospital licence documents.
- Issue facility codes to approved hospitals.

### 5. Notifications and Security
- In-app notification records.
- OTP verification with expiry and attempt limits.
- Public blood request submission limits.
- Role-based access for donors and hospitals.
- Blood stock quantity validation.
- Expiry-aware stock management.

> **Note:** RedSync is a coordination and information platform. Blood stock information is based on records entered by participating hospitals and should be confirmed directly with the hospital before a patient travels or treatment decisions are made. The application does not replace medical advice, blood-bank screening or clinical compatibility checks.

---

## 🔄 How RedSync Works

### 1. Finding Blood
1. A visitor opens the RedSync website.
2. The visitor searches by location and optionally by blood group.
3. RedSync displays matching approved hospitals and their recorded stock information.
4. The visitor contacts the hospital to confirm current availability.

### 2. Submitting a Blood Request
1. A patient or family member submits the required blood request details.
2. The request includes blood group, component, units, urgency, city and contact information.
3. The request is stored in the application.
4. Hospitals in the selected city can view and review the request.
5. Hospitals coordinate the next steps through their dashboard.

### 3. Donor Participation
1. A donor registers on the platform.
2. The donor verifies their mobile number using OTP.
3. The donor manages their profile and availability.
4. The donor views relevant blood requests and responds.
5. The donor can also register for available donation camps.
6. Donation activity and history can be reviewed through the donor dashboard.

### 4. Hospital Coordination
1. A hospital submits its registration details.
2. An administrator reviews the hospital application.
3. Once approved, the hospital can access its dashboard.
4. Hospital staff manage blood stock and blood requests.
5. Staff coordinate donor responses.
6. Hospitals organise donation camps and record attendance.

### 5. Administration
1. An administrator signs in.
2. The administrator reviews pending hospital applications.
3. Supporting licence documents can be accessed for verification.
4. The administrator approves or rejects applications.
5. Approved hospitals receive a facility code.

---

## 📁 Project Structure

The repository contains separate frontend and backend applications.

```text
RedSync/
└── RedSync_App/
    ├── redsync-frontend/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── context/
    │   │   ├── data/
    │   │   ├── lib/
    │   │   └── pages/
    │   ├── package.json
    │   └── vite.config.js
    │
    └── redsync-backend/
        ├── app/
        │   ├── routers/
        │   ├── main.py
        │   ├── models.py
        │   ├── models_more.py
        │   ├── schemas.py
        │   └── schemas_more.py
        ├── scripts/
        ├── tests/
        └── requirements.txt
```

---

## ⚙️ Requirements

Before running RedSync, make sure the following are installed:

- Python
- Node.js
- npm
- Git

---

## 🚀 Installation and Setup

Follow these steps to run RedSync locally.

### Step 1: Clone the Repository

```bash
git clone https://github.com/shyam9631/RedSync.git
```

Navigate to the application directory:

```bash
cd RedSync/RedSync_App
```

If you downloaded the project as a ZIP, extract it and open the `RedSync_App` directory.

### Step 2: Backend Setup

Open a terminal and navigate to the backend:

```bash
cd redsync-backend
```

Create a Python virtual environment:

**Windows:**

```bash
py -m venv .venv
```

Activate the environment using PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Or using Command Prompt:

```cmd
.venv\Scripts\activate.bat
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the required dependencies:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Step 3: Backend Environment Configuration

The backend supports environment variables and an optional `.env` file inside the `redsync-backend` directory.

For local development, the application has defaults:

- Database: SQLite (`redsync.db`).
- SMS provider: Console.
- Development mode: Enabled.
- API signing key: Development-only default.

You can create a `.env` file with the following example configuration:

```env
SECRET_KEY=replace-with-a-long-random-development-secret
DATABASE_URL=sqlite:///./redsync.db
DEV_MODE=true
SMS_PROVIDER=console
```

**OTP configuration:**

With `SMS_PROVIDER=console`, OTP messages are printed in the backend terminal rather than sent as real SMS messages. In development mode, the OTP may also be returned in the API response. This is intended for local testing.

To use a real SMS provider, configure the required credentials for a supported provider such as Fast2SMS, MSG91 or Twilio and set `SMS_PROVIDER` accordingly.

**Security Warning:**

- Never upload `.env` files or API credentials to GitHub.
- Never commit private keys or real user data.
- Use a strong, unique `SECRET_KEY` in production.
- Set `DEV_MODE=false` in deployed environments.

### Step 4: Run the Backend Server

From the `redsync-backend` directory, execute:

```bash
uvicorn app.main:app --reload
```

The backend will run at:

```text
http://localhost:8000
```

Useful backend URLs:

| Service | URL |
|---|---|
| API Root | http://localhost:8000/ |
| Health Check | http://localhost:8000/health |
| API Documentation | http://localhost:8000/docs |

The application creates missing database tables when the backend starts.

### Step 5: Frontend Setup

Open a **second terminal**.

Navigate to the frontend directory:

```bash
cd RedSync/RedSync_App/redsync-frontend
```

Install the dependencies:

```bash
npm install
```

The frontend uses `http://localhost:8000` as its default backend address.

If you need to change the backend address, create a `.env` file inside `redsync-frontend`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### Step 6: Run the Frontend

Execute:

```bash
npm run dev
```

The frontend development server will start.

Normally, the application will be accessible at:

```text
http://localhost:5173
```

Open the displayed address in your browser.

### Step 7: Run the Complete Application

Keep both terminal windows running:

| Component | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

The frontend communicates with the backend through API requests.

If you change the backend address or port, update `VITE_API_BASE_URL` and ensure the backend CORS configuration allows the frontend origin.

---

## 🧪 Running Backend Tests

The backend includes automated tests.

From the `redsync-backend` directory, install the development dependencies:

```bash
pip install -r requirements-dev.txt
```

Run the tests:

```bash
pytest
```

---

## 🛠️ Useful Commands

### Frontend

```bash
npm run dev
```
Starts the frontend development server.

```bash
npm run build
```
Creates a production build.

```bash
npm run preview
```
Previews the production build locally.

```bash
npm run lint
```
Runs the frontend linter.

### Backend

```bash
uvicorn app.main:app --reload
```
Starts the backend server with automatic reload.

```bash
pytest
```
Runs backend tests.

---

## 🔮 Future Enhancements

Possible future improvements for RedSync include:

- Integration of verified, live stock updates across participating blood banks.
- More advanced location-based donor matching.
- Improved notification delivery and delivery-status tracking.
- Analytics for blood demand, donations, camp participation and stock trends.
- Deployment monitoring and automated database backups.
- Improved accessibility and support for additional languages.

These are proposed improvements and are not claims that they are already implemented.

---

## 👥 Contributors

Add your project team members here:

- **[Shyam Nagadi]** — [Full Stack Developer]


---

## 📌 Repository

GitHub Repository:

https://github.com/shyam9631/RedSync

---

### RedSync ❤️
**Bringing blood donors, hospitals and people in need closer together.**
# Life Admin Autopilot

Local-first, offline-first web app for tracking household tasks from documents, photos, and notes.

**Features:**
- User login with email/password
- Create households and add family members
- Upload PDFs, images, or text notes → auto-extract dates and amounts
- OCR-powered document parsing (tesseract.js)
- Automatic task creation with priority scoring
- "What do I need to do today?" summary
- Offline-first with IndexedDB sync when online
- Reminder notifications and email stubs
- Accessible UI with large buttons and mobile-first design

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + IndexedDB (offline sync)
- **Backend:** Node.js + Express + SQLite + JWT auth
- **OCR:** tesseract.js + pdf-parse
- **Email:** Nodemailer stub (ready for real SMTP config)
- **Deployment:** Local-first, works offline

## Quick Start

**1. Install & seed backend:**
```bash
npm install
npm run seed
npm start
```

Server runs on `http://localhost:4000`
- Health check: `GET http://localhost:4000/api/health`
- Demo user: `test@example.com` / `password`

**2. Start frontend (separate terminal):**
```bash
cd web
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

**3. Run tests:**
```bash
npm test
```

## How It Works

1. **Login/Register** with email & password (JWT auth, bcrypt-hashed)
2. **Create a household** to group tasks and family
3. **Upload document** (PDF/image) or write notes
   - App extracts dates (YYYY-MM-DD), amounts, names
   - Creates tasks with priority scores
4. **View Today page** - sorted by urgency
   - Overdue tasks (red)
   - Due today (orange)
   - Due this week (blue)
5. **Offline mode** - edits queue in IndexedDB, sync when back online
6. **Reminders** - background job checks for upcoming tasks every hour, sends emails & in-app notifications

## Configuration

### Production Email Setup

Replace email stub in `server/services/emailStub.js`:

```javascript
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendEmail(to, subject, body) {
  const result = await transporter.sendMail({
    from: 'noreply@lifeadmin.local',
    to,
    subject,
    html: body
  });
  return result;
}
```

Set env vars:
```bash
export SMTP_USER=your-email@gmail.com
export SMTP_PASS=your-app-password
```

### JWT Secret

For production, set `JWT_SECRET` env var (default: 'devsecret' for demo)

## Project Structure

```
Life Admin Autopilot/
├── server/
│   ├── index.js                 # Express app entry
│   ├── db.js                    # SQLite helpers
│   ├── schema.sql               # Database schema
│   ├── models.js                # DB queries
│   ├── seed.js                  # Demo data
│   ├── routes/
│   │   ├── auth.js              # Login/register
│   │   ├── household.js         # Household management
│   │   ├── uploads.js           # Document upload & parsing
│   │   ├── tasks.js             # Task CRUD & listing
│   │   ├── ocr.js               # OCR extraction
│   │   └── notifications.js     # Email & notifications
│   ├── services/
│   │   ├── parse.js             # PDF/image → text + extraction
│   │   ├── priority.js          # Task priority scoring
│   │   ├── emailStub.js         # Email stubs (wire up nodemailer)
│   │   └── reminders.js         # Hourly reminder job
│   ├── __tests__/
│   │   └── api.test.js          # Basic health test
│   └── data.sqlite              # SQLite DB (generated on seed)
├── web/
│   ├── src/
│   │   ├── App.jsx              # Main app layout + nav
│   │   ├── main.jsx             # React entry
│   │   ├── styles.css           # Tailwind entry
│   │   ├── services/
│   │   │   ├── api.js           # API client + offline queue
│   │   │   └── indexedDb.js     # Local DB for offline sync
│   │   └── pages/
│   │       ├── LoginPage.jsx    # Auth UI
│   │       ├── TodayPage.jsx    # Main "What to do today?" view
│   │       ├── UploadPage.jsx   # Document upload UI
│   │       ├── SettingsPage.jsx # Household & user settings
│   │       └── HouseholdPage.jsx# Household details
│   ├── index.html               # Vite entry HTML
│   ├── package.json             # Frontend deps
│   └── vite.config.js           # (optional, vite defaults used)
├── package.json                 # Backend deps
└── README.md                    # This file
```

## API Endpoints

### Auth
- `POST /api/auth/register` - { email, password, name }
- `POST /api/auth/login` - { email, password }

### Households
- `POST /api/households` - { owner_id, name }
- `POST /api/households/:id/members` - { name, dob }

### Tasks
- `POST /api/tasks` - { household_id, title, description, due_date, amount, metadata }
- `GET /api/tasks/household/:id` - List tasks

### Uploads & OCR
- `POST /api/uploads` - multipart: file OR body: { text, household_id, uploader_id }
- `POST /api/ocr/extract` - { base64 } - Extract text from image base64

### Notifications & Reminders
- `POST /api/notifications/create` - { user_id, task_id, kind, message }
- `GET /api/notifications/pending` - List unsent notifications
- `POST /api/notifications/send-email/:taskId` - { email, subject, body }

Reminders run automatically every hour (checks tasks due in next 3 days, sends emails).

## Development Notes

- **Offline mode:** UI uses IndexedDB when offline, queues changes, syncs on reconnect
- **Priority scoring:** Days until due + amount + health risk flag = score
- **OCR:** Tesseract.js runs in-browser or can use file upload to server
- **No dark patterns:** Large buttons, clear language, accessibility first
- **Multilingual ready:** Set up `i18n` in `web/src/services/i18n.js` (stub included)

## Next Steps

- Wire real email (replace emailStub.js with nodemailer config)
- Add family member sharing (permissions model)
- Add file storage (S3/cloud) instead of tmp folder
- Mobile app (React Native)
- Multilingual UI
- Two-factor auth
- Document OCR improvements (layout parsing, form detection)


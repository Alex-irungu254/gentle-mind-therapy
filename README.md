# 🌿 Gentle Mind Therapy — Full-Stack Website

A professional therapy website with booking, live streaming, community chat, and content management.

## Tech Stack
- **Backend:** Django 4.x + Django REST Framework
- **Frontend:** React 18 + Custom CSS
- **Database:** SQLite (dev) → PostgreSQL (production)
- **Real-time:** Django Channels (WebSocket) for chat

---

## Project Structure
```
gentle-mind-therapy/
├── backend/              # Django API
│   ├── config/           # Django settings, urls
│   ├── therapy/          # Main app: models, views, serializers
│   └── manage.py
└── frontend/             # React SPA
    ├── src/
    │   ├── components/   # All UI components
    │   ├── api.js        # Axios API helpers
    │   └── App.js        # Router / page switcher
    └── package.json
```

---

## Quick Start

### Backend (Terminal 1)
```bash
cd backend
pip install django djangorestframework django-cors-headers pillow
python manage.py migrate
python manage.py createsuperuser   # Create admin account
python manage.py runserver
# API available at http://localhost:8000/api/
# Admin panel at http://localhost:8000/admin/
```

### Frontend (Terminal 2)
```bash
cd frontend
npm install
npm start
# Website available at http://localhost:3000/
```

---

## Features

### 1. 🎫 Booking System (FIFO Queue)
- Clients fill name, email, phone + optional concern
- Auto-assigns ticket number (e.g. #1001, #1002...)
- FIFO queue — first-booked, first-served
- Confirmation email sent automatically
- Admin allocates session time from Django Admin
- Client notified by email when time is set

**API Endpoints:**
- `POST /api/bookings/` — Create booking
- `GET /api/bookings/queue/` — View FIFO queue
- `PATCH /api/bookings/{id}/allocate_time/` — Assign time slot

### 2. 📺 Live Sessions
- Admin creates live sessions from Django Admin
- Supports TikTok, YouTube, or custom stream URLs
- Embedded stream player or external link
- Real-time community chat (polls every 3 seconds)
- Clients join chat with just their name

**API Endpoints:**
- `GET /api/live/active/` — Current live session
- `POST /api/live/{id}/start/` — Go live
- `POST /api/live/{id}/end/` — End session

### 3. 📁 Content (Posts)
- Admin posts text, images, audio, videos
- Clients browse without logging in
- View counter per post
- Filter by content type

**API Endpoints:**
- `GET /api/posts/` — All posts
- `GET /api/posts/by_type/?type=video` — Filter by type

### 4. 🧑‍💻 Admin Panel
Access at `/admin/` with superuser credentials.
- Manage bookings queue (FIFO visible)
- Allocate session times
- Create/manage live sessions
- Post media content
- View and respond to chat

---

## Admin: How to Allocate Session Times (FIFO)
1. Go to `/admin/therapy/bookingticket/`
2. Tickets are ordered by creation time (FIFO)
3. Click a ticket → set `Allocated Time`
4. Save → client receives email with their scheduled time

## Admin: How to Go Live
1. Create a Live Session in `/admin/therapy/livesession/`
2. Set stream URL (TikTok, YouTube, or custom)
3. Set `is_active = True`
4. Clients see it at `/live` immediately

---

## Production Deployment

### Environment Variables
```env
DEBUG=False
SECRET_KEY=your-strong-secret-key
DATABASE_URL=postgres://user:pass@host/db
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your@email.com
EMAIL_HOST_PASSWORD=app-password
DEFAULT_FROM_EMAIL=noreply@gentlemindtherapy.com
ALLOWED_HOSTS=gentlemindtherapy.com,www.gentlemindtherapy.com
```

### Email Setup (Gmail)
1. Enable 2FA on Gmail account
2. Generate App Password (Security → App Passwords)
3. Update `EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'`
4. Set EMAIL_HOST_USER and EMAIL_HOST_PASSWORD

### Frontend Build
```bash
cd frontend
REACT_APP_API_URL=https://api.gentlemindtherapy.com npm run build
# Deploy build/ folder to Netlify / Vercel / Nginx
```

---

## Social Media Integration
Update links in `frontend/src/components/Navbar.jsx` and `Footer.jsx`:
- TikTok: `https://www.tiktok.com/@gentlemindtherapy`
- Instagram: `https://instagram.com/gentlemindtherapy`
- Facebook: `https://facebook.com/gentlemindtherapy`
- YouTube: `https://youtube.com/@gentlemindtherapy`

---

## Support & Crisis Line
The footer includes Kenya's Befrienders crisis line: **0722 178 177**


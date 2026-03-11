# CloudVault Safe 🔐

> A complete full-stack secure cloud storage web application built with React + Node.js

![CloudVault Safe](https://img.shields.io/badge/CloudVault-Safe-6366f1?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb)

---

## 🚀 Features

- **JWT Authentication** — Secure register/login with bcrypt password hashing
- **Drag & Drop Upload** — Multi-file upload with real-time progress bars
- **File Management** — Grid/list views, search, rename, delete, favourites
- **Folder System** — Nested folders with breadcrumb navigation
- **Storage Tracking** — Real-time storage usage with animated bar
- **Cloudinary CDN** — Files served from global CDN
- **Rate Limiting** — Brute-force protection on auth & upload routes
- **Dark Minimal UI** — Built with Tailwind + Framer Motion animations

---

## 📁 Project Structure

```
cloudvault-safe/
├── backend/
│   ├── config/          # DB + Cloudinary config
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, rate limiter, file validation, error handler
│   ├── models/          # Mongoose schemas (User, File, Folder)
│   ├── routes/          # Express routes
│   ├── server.js        # Entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/  # Sidebar, Navbar, FileCard, FolderCard, UploadModal…
    │   ├── context/     # AuthContext (global auth state)
    │   ├── hooks/       # useFiles, useFolders
    │   ├── pages/       # Landing, Login, Signup, Dashboard, Files, Folders…
    │   ├── utils/       # Axios instance, helper functions
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites

- **Node.js** v18+
- **MongoDB Atlas** account (free tier works)
- **Cloudinary** account (free tier works — 25GB free)

---

### 1. Clone / Navigate to the project

```bash
cd "E com saran"
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy .env file
copy .env.example .env
```

Edit `backend/.env` with your credentials:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/cloudvault

JWT_SECRET=your_super_secret_key_here_at_least_32_chars
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

MAX_FILE_SIZE=52428800
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
# Development (with nodemon auto-reload)
npm run dev

# Production
npm start
```

The API will be running at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be running at: **http://localhost:5173**

---

## 🌐 API Endpoints

### Auth Routes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| PUT | `/api/auth/profile` | Update name | ✅ |
| PUT | `/api/auth/password` | Change password | ✅ |

### File Routes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/files/upload` | Upload files (multipart) | ✅ |
| GET | `/api/files` | List files (search, sort, paginate) | ✅ |
| GET | `/api/files/:id` | Get file by ID | ✅ |
| DELETE | `/api/files/:id` | Delete file | ✅ |
| PUT | `/api/files/rename/:id` | Rename file | ✅ |
| PUT | `/api/files/move/:id` | Move to folder | ✅ |
| PUT | `/api/files/favorite/:id` | Toggle favourite | ✅ |

### Folder Routes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/folders` | Create folder | ✅ |
| GET | `/api/folders` | List folders | ✅ |
| PUT | `/api/folders/:id` | Rename folder | ✅ |
| DELETE | `/api/folders/:id` | Delete folder (+ contents) | ✅ |

---

## 🔒 Security Features

- Passwords hashed with **bcrypt** (12 salt rounds)
- **JWT tokens** (7-day expiry, HS256)
- **Rate limiting** — 10 req/15min on auth, 30 req/hr on uploads, 100 req/15min general
- **MIME type accentlist** — Only allowed file types accepted
- **File size limit** — 50MB max per file
- **CORS** — Only allows configured frontend URL

---

## ☁️ Deployment Guide

### Backend → Render.com

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo → select the `backend` folder as root
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables (from `.env`) in the Render dashboard
7. Deploy!

Your backend URL will be something like: `https://cloudvault-backend.onrender.com`

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Connect your GitHub repo
3. Set **Root Directory** to `frontend`
4. Set **Framework preset** to `Vite`
5. Add environment variable (if needed): `VITE_API_URL=https://cloudvault-backend.onrender.com`
6. Update `frontend/vite.config.js` proxy target to your Render URL
7. Deploy!

> **Note:** After deploying, update `CLIENT_URL` in your backend `.env` to your Vercel URL to fix CORS.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Icons | Lucide React |
| HTTP Client | Axios (with JWT interceptors) |
| Routing | React Router v6 |
| File Drop | react-dropzone |
| Toast | react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT + bcryptjs |
| File Upload | Multer + Cloudinary |
| Rate Limiting | express-rate-limit |
| Validation | express-validator |

---

## 📋 .env Example

```env
# backend/.env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/cloudvault
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=abc123xyz
MAX_FILE_SIZE=52428800
CLIENT_URL=http://localhost:5173
```

---

## 📝 License

MIT — feel free to use and modify for your own projects.

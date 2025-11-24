# Ecotrackify - Carbon Footprint Tracking App

A full-stack MERN application for tracking carbon footprint and sustainability goals.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or MongoDB Atlas connection string)
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
# Backend
cd server
npm install

# Frontend  
cd ../client
npm install
```

2. **Configure environment variables:**
```bash
# Backend - Copy .env.example to .env and update values
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
```

3. **Start MongoDB:**
```bash
# If using local MongoDB, ensure it's running:
# Windows: Check Services or run mongod
# macOS/Linux: brew services start mongodb-community (or equivalent)
```

### Running the Application

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```
Backend runs on: http://localhost:5000

**Terminal 2 - Frontend Client:**
```bash
cd client
npm run dev
```
Frontend runs on: http://localhost:5173

### Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/v1
- **Health Check:** http://localhost:5000/health

### Seed Database (Optional)

```bash
cd server
npm run seed
```

This creates a test user:
- Email: `test@ecotrackify.com`
- Password: `Password123!`

## 📁 Project Structure

```
Ecotackify/
├── server/          # Express.js backend
│   ├── src/
│   │   ├── config/   # Database & environment config
│   │   ├── controllers/
│   │   ├── models/   # Mongoose schemas
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── middleware/
│   └── package.json
├── client/          # React frontend
│   ├── src/
│   │   ├── api/     # API client & endpoints
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/   # Zustand state management
│   │   └── theme/   # Material-UI theme
│   └── package.json
└── docs/            # Architecture documentation
```

## 🔑 Features

- ✅ User authentication (register, login, password reset)
- ✅ Carbon footprint tracking (transportation, energy, waste, food)
- ✅ Sustainability goals with progress tracking
- ✅ Community tips sharing
- ✅ Notifications & reminders
- ✅ Business analytics dashboard
- ✅ Material Design UI with accessibility
- ✅ Input validation (frontend & backend)
- ✅ Scheduled reminder jobs

## 🛠️ Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Agenda
- **Frontend:** React, Vite, Material-UI, React Query, Zustand, React Hook Form, Zod
- **Validation:** Joi (backend), Zod (frontend)
- **Styling:** Material Design 3, Custom CSS

## 📝 Environment Variables

See `server/.env.example` for required environment variables:
- `MONGO_URI` - MongoDB connection string
- `JWT_ACCESS_SECRET` - JWT secret for access tokens
- `JWT_REFRESH_SECRET` - JWT secret for refresh tokens
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` - Email configuration
- `CLIENT_URL` - Frontend URL for email links

## 🧪 Testing

```bash
cd server
npm test
```

## 📄 License

MIT


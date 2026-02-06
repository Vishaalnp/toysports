# 🚀 ToySports - Quick Start Guide

## Prerequisites
- Node.js (v18+)
- MongoDB Atlas account
- npm or yarn

## Installation

### 1. Clone the Repository
```bash
cd d:\first-review\toysports-main
```

### 2. Install Dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd client
npm install
```

### 3. Environment Setup

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://toy-store:vishaal@toy-store.ghakplj.mongodb.net/toy-store
JWT_SECRET=supersecret_jwt_key_change_this
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## Running the Application

### Option 1: Separate Terminals

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
Server will start on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
Client will start on: http://localhost:5173 (or next available port)

### Option 2: PowerShell (Both at once)
```powershell
# Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\first-review\toysports-main\server'; npm run dev"

# Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\first-review\toysports-main\client'; npm run dev"
```

## Verification

### Check Backend
```bash
# Health check
curl http://localhost:5000/health

# Get products
curl http://localhost:5000/api/products
```

### Check Frontend
Open browser: http://localhost:5173

## Test Accounts

### Admin Account
- Email: `admin@toysports.com`
- Password: `Admin@123`
- Access: Full admin dashboard at `/admin`

### Regular User
- Email: `alex@example.com`
- Password: `User@123`
- Access: Regular user features

## Key URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/health
- **Admin Panel**: http://localhost:5173/admin
- **User Dashboard**: http://localhost:5173/dashboard

## Troubleshooting

### Server won't start
1. Check MongoDB connection string in `.env`
2. Verify MongoDB Atlas IP whitelist includes your IP
3. Check port 5000 is not in use

### Client won't start
1. Check if port 5173 is available
2. Vite will auto-select next available port
3. Clear node_modules and reinstall if needed

### Database connection fails
1. Verify MongoDB URI is correct
2. Check network access in MongoDB Atlas
3. Ensure IP is whitelisted (or use 0.0.0.0/0 for testing)

### Authentication issues
1. Clear browser localStorage
2. Check browser console for errors
3. Verify backend server is running
4. Check network tab for API responses

## Features to Test

### Public Features
- ✅ Browse products
- ✅ Search products
- ✅ View product details
- ✅ Add to wishlist
- ✅ View cart

### Authenticated Features
- ✅ User registration
- ✅ User login
- ✅ Add to cart
- ✅ Checkout
- ✅ View orders
- ✅ Update profile
- ✅ Write reviews

### Admin Features
- ✅ Dashboard statistics
- ✅ Product management (CRUD)
- ✅ Order management
- ✅ User management
- ✅ Inventory tracking

## Development Commands

### Backend
```bash
npm run dev          # Start with nodemon (auto-reload)
npm start            # Start production mode
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## Project Structure

```
toysports-main/
├── client/              # Frontend React app
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (state)
│   │   └── utils/       # Utility functions
│   └── public/          # Static assets
│
└── server/              # Backend Node.js app
    ├── controllers/     # Route controllers
    ├── models/          # MongoDB models
    ├── routes/          # API routes
    └── middleware/      # Custom middleware
```

## Need Help?

Check the full verification report: `VERIFICATION_REPORT.md`

## Status

✅ **All systems operational**
- Backend: Running
- Frontend: Running
- Database: Connected
- Authentication: Working
- All pages: Verified

**Last Verified**: January 22, 2026

# Gainer App - Quick Start Guide

Get the Gainer fitness app running in 5 minutes! 🚀

## ⚡ Quick Setup (TL;DR)

```bash
# 1. Start MongoDB
mongod
# Or with Docker: docker run -d -p 27017:27017 --name mongodb mongo

# 2. Start Backend (Terminal 1)
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# 3. Start Frontend (Terminal 2)
cd frontend
yarn install
yarn start

# 4. Open Browser
# Visit: http://localhost:3000
```

## 📱 Access on Mobile

1. Install **Expo Go** app from App Store or Google Play
2. Scan QR code from terminal
3. App loads on your phone!

## ✅ Verify It's Working

- Backend API: http://localhost:8001/api/
- Frontend: http://localhost:3000
- Should see: TDEE Calculator screen with dark theme

## 🆘 Common Issues

**Backend won't start?**
```bash
# Activate virtual environment first
source venv/bin/activate
```

**Frontend errors?**
```bash
# Clear cache and restart
yarn start --clear
```

**MongoDB connection error?**
```bash
# Make sure MongoDB is running
mongod
# Or: docker start mongodb
```

## 📖 Full Documentation

For detailed instructions, troubleshooting, and more info, see [README.md](README.md)

---

That's it! You're ready to track your fitness journey. 💪

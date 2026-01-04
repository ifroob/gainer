# Gainer - Fitness & TDEE Calculator App

A minimal fitness app with scientific TDEE (Total Daily Energy Expenditure) calculations to support your fitness goals - maintain, bulk, or shed weight. Features daily weight tracking with morning reminders.

## 📱 Features

- **TDEE Calculator**: Science-based metabolism calculations using the Mifflin-St Jeor formula
- **Activity Levels**: 5 detailed activity levels with explanations (Sedentary to Extra Active)
- **Goal Planning**: Support for Cut, Maintain, Lean Bulk, and Bulk goals
- **Weight Tracker**: Daily weight logging with history
- **Unit System**: Toggle between Metric (kg, cm) and Imperial (lbs, ft/in)
- **Mobile-First**: Optimized for mobile devices with native app feel
- **Tab Navigation**: Easy access to Calculator, Goal Plan, Weight Log, and Profile

## 🛠️ Tech Stack

- **Frontend**: Expo (React Native) - Cross-platform mobile app
- **Backend**: FastAPI (Python) - RESTful API
- **Database**: MongoDB - Data persistence
- **Navigation**: Expo Router with React Navigation

## 📋 Prerequisites

Before running this app locally, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify: `node --version`

2. **Yarn** (v1.22 or higher)
   - Install: `npm install -g yarn`
   - Verify: `yarn --version`

3. **Python** (v3.11 or higher)
   - Download from [python.org](https://python.org/)
   - Verify: `python --version` or `python3 --version`

4. **MongoDB** (v4.5 or higher)
   - Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Or use Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`
   - Verify: `mongod --version`

5. **Expo CLI** (optional, for additional features)
   - Install: `npm install -g expo-cli`
   - Or use npx: `npx expo`

## 🚀 Installation & Setup

### 1. Clone/Download the Project

```bash
# If using git
git clone <repository-url>
cd gainer

# Or navigate to the gainer directory
cd /path/to/gainer
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create a virtual environment (recommended)
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Verify .env file exists (should already be present)
# It should contain:
# MONGO_URL="mongodb://localhost:27017"
# DB_NAME="test_database"

# If .env doesn't exist, create it with the above content
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install Node.js dependencies
yarn install

# Verify .env file exists
# It should contain configuration for Expo
# Example:
# EXPO_TUNNEL_SUBDOMAIN=gainer-app-v2
# EXPO_PACKAGER_HOSTNAME=http://localhost:3000
# EXPO_PUBLIC_BACKEND_URL=http://localhost:8001
```

### 4. Start MongoDB

Ensure MongoDB is running before starting the backend:

```bash
# If MongoDB is installed locally
mongod

# Or if using Docker
docker start mongodb
# Or create new container
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Verify MongoDB is running
# Should see it listening on port 27017
```

## 🎯 Running the Application

You'll need to run both the backend and frontend services. Open two separate terminal windows/tabs:

### Terminal 1: Start Backend (FastAPI)

```bash
# Navigate to backend directory
cd backend

# Activate virtual environment (if not already activated)
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate  # Windows

# Start the FastAPI server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# You should see:
# INFO:     Uvicorn running on http://0.0.0.0:8001
# INFO:     Application startup complete.
```

### Terminal 2: Start Frontend (Expo)

```bash
# Navigate to frontend directory
cd frontend

# Start Expo development server
yarn start

# Or use npx
npx expo start

# You should see:
# Metro waiting on exp://localhost:19000
# Scan the QR code above with Expo Go (Android) or Camera app (iOS)
```

## 📱 Accessing the App

### Option 1: Web Browser (Development)
- Open your browser and navigate to: **http://localhost:3000**
- Best viewed in mobile device mode (F12 → Toggle device toolbar)

### Option 2: Mobile Device (Expo Go App)

1. **Install Expo Go**:
   - iOS: Download from [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: Download from [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Connect to App**:
   - Ensure your mobile device is on the same WiFi network as your computer
   - Open Expo Go app
   - Scan the QR code shown in your terminal
   - The app will load on your device

### Option 3: iOS Simulator (macOS only)

```bash
# From the frontend directory
yarn ios

# Or press 'i' in the Expo terminal
```

### Option 4: Android Emulator

```bash
# From the frontend directory
yarn android

# Or press 'a' in the Expo terminal
# Requires Android Studio and emulator setup
```

## 🔍 Verifying Everything Works

### Check Backend API
```bash
# Test the backend is responding
curl http://localhost:8001/api/

# Should return:
# {"message": "Hello World"}
```

### Check Frontend
- Open http://localhost:3000 in your browser
- You should see the TDEE Calculator screen with:
  - "How We Calculate" section
  - Gender selection (Male/Female)
  - Age, Weight, and Height inputs
  - Bottom tab navigation

### Check MongoDB
```bash
# Connect to MongoDB
mongosh

# Or use MongoDB Compass GUI tool
# Connection string: mongodb://localhost:27017
```

## 📂 Project Structure

```
gainer/
├── backend/
│   ├── server.py           # FastAPI application
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Backend environment variables
├── frontend/
│   ├── app/               # Expo Router app directory
│   │   ├── (tabs)/       # Tab-based screens
│   │   │   ├── calculator.tsx
│   │   │   ├── goal-planner.tsx
│   │   │   ├── tracker.tsx
│   │   │   └── profile.tsx
│   │   ├── _layout.tsx   # Root layout
│   │   └── index.tsx     # Entry point
│   ├── assets/           # Images and fonts
│   ├── package.json      # Node.js dependencies
│   ├── app.json          # Expo configuration
│   ├── tsconfig.json     # TypeScript config
│   └── .env             # Frontend environment variables
├── README.md            # This file
└── test_result.md       # Testing documentation
```

## 🐛 Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError` when starting backend
```bash
# Solution: Ensure virtual environment is activated and dependencies are installed
source venv/bin/activate
pip install -r requirements.txt
```

**Problem**: `pymongo.errors.ServerSelectionTimeoutError`
```bash
# Solution: MongoDB is not running
# Start MongoDB:
mongod
# Or check if MongoDB service is running
```

**Problem**: Port 8001 already in use
```bash
# Solution: Kill the process using the port
# On macOS/Linux:
lsof -ti:8001 | xargs kill -9
# On Windows:
netstat -ano | findstr :8001
taskkill /PID <PID> /F
```

### Frontend Issues

**Problem**: `Unable to resolve module` errors
```bash
# Solution: Clear cache and reinstall
cd frontend
rm -rf node_modules .expo .metro-cache
yarn install
yarn start --clear
```

**Problem**: Port 3000 already in use
```bash
# Solution: Either kill the process or specify a different port
yarn start --port 3001
```

**Problem**: QR code not working on mobile device
```bash
# Solution: Ensure both devices are on same WiFi network
# Or use tunnel mode:
yarn start --tunnel
```

**Problem**: Metro bundler freezing
```bash
# Solution: Restart with cache clearing
yarn start --reset-cache
```

### MongoDB Issues

**Problem**: MongoDB won't start
```bash
# On macOS:
brew services start mongodb-community

# On Linux:
sudo systemctl start mongod

# On Windows:
net start MongoDB
```

**Problem**: Connection refused to MongoDB
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Check MongoDB logs
tail -f /var/log/mongodb/mongod.log
```

## 🔧 Environment Variables

### Backend (.env)
```bash
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
```

### Frontend (.env)
```bash
EXPO_TUNNEL_SUBDOMAIN=gainer-app-v2
EXPO_PACKAGER_HOSTNAME=http://localhost:3000
EXPO_PUBLIC_BACKEND_URL=http://localhost:8001
EXPO_USE_FAST_RESOLVER="1"
```

**Note**: Do not commit `.env` files to version control. Add them to `.gitignore`.

## 📝 Development Tips

### Hot Reload
Both backend and frontend support hot reload:
- **Backend**: FastAPI will auto-reload on file changes (due to `--reload` flag)
- **Frontend**: Metro bundler will auto-refresh on file saves

### Debugging

**Backend Logs**:
```bash
# Logs appear in the terminal where uvicorn is running
# Add print statements or use Python debugger
```

**Frontend Logs**:
```bash
# View logs in Expo Dev Tools
# Open browser to: http://localhost:19002
# Or check terminal output
```

**React Native Debugger**:
- Press `j` in Expo terminal to open debugger
- Or shake device and select "Debug Remote JS"

### Testing API Endpoints

Use curl or Postman to test backend endpoints:

```bash
# Test root endpoint
curl http://localhost:8001/api/

# Test with POST (example)
curl -X POST http://localhost:8001/api/status \
  -H "Content-Type: application/json" \
  -d '{"client_name": "test"}'
```

## 🚢 Building for Production

### iOS Build (requires macOS and Xcode)
```bash
cd frontend
eas build --platform ios
```

### Android Build
```bash
cd frontend
eas build --platform android
```

**Note**: Requires [Expo Application Services (EAS)](https://expo.dev/eas) account and configuration.

## 📄 License

This project is for educational and personal use.

## 🤝 Contributing

This is a minimal fitness app. Feel free to fork and extend with additional features such as:
- Push notifications for daily weigh-ins
- Data visualization charts
- Meal planning integration
- Exercise tracking
- Progress photos
- Social features

## 📞 Support

If you encounter any issues:
1. Check the Troubleshooting section above
2. Ensure all prerequisites are correctly installed
3. Verify all services (MongoDB, Backend, Frontend) are running
4. Check console logs for error messages

## 🎯 Next Steps

After getting the app running:
1. Calculate your TDEE using the Calculator tab
2. Set your fitness goal in the Goal Plan tab
3. Start tracking daily weight in the Weight Log tab
4. Monitor your progress and adjust calories as needed

---

**Built with**: Expo, FastAPI, MongoDB, React Native, TypeScript

**Version**: 1.0.0

Happy tracking! 💪

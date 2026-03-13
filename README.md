# 🚦 Highway Blackspot Tracking System

A comprehensive MERN stack web application for tracking and visualizing highway accident blackspots in real-time. The system helps authorities monitor high-risk areas, field officers report accidents with GPS tracking, and the public stay informed about dangerous road segments.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Three Role-Based Portals

#### 1. **Admin Portal** 👨‍💼
- **Dashboard Overview**: Real-time statistics and critical blackspot monitoring
- **Interactive Map**: View all blackspots and accidents with severity indicators
- **Data Management**: Full access to accident and blackspot data
- **Excel Export**: Export accidents, blackspots, or comprehensive reports to XLSX
- **User Management**: Create and manage field officer accounts
- **Real-time Updates**: Instant notifications for new accidents

#### 2. **Field Officer Portal** 👮
- **GPS-Based Reporting**: Automatic location capture using device GPS
- **Accident Form**: Comprehensive accident reporting with:
  - Vehicle details (type, count)
  - Victim information (total, fatalities, injuries, age groups)
  - Environmental conditions (weather, road conditions)
  - Severity assessment
- **Report History**: Track all submitted accident reports
- **Map View**: Visualize existing blackspots while on duty
- **Mobile-Friendly**: Optimized for smartphone use in the field

#### 3. **Public Portal** 🌐
- **Interactive Blackspot Map**: Explore dangerous road segments
- **Detailed Statistics**: View accident trends and severity distribution
- **Blackspot List**: Browse all identified high-risk areas
- **Safety Information**: Access safety tips and recommendations
- **Limited Data Access**: Only verified, public-safe information

### Core Functionality

- **Automatic Blackspot Detection**: System automatically identifies blackspots based on:
  - Minimum 5 accidents within 500m radius
  - Configurable time period (default: 365 days)
  - Severity calculation based on fatalities and accident count

- **Real-Time Updates**: Socket.io integration for instant data synchronization

- **Geospatial Analysis**: MongoDB geospatial queries for location-based operations

- **Interactive Mapping**: Leaflet + OpenStreetMap for map visualization with:
  - Color-coded severity indicators
  - Clickable markers with detailed popups
  - Radius circles showing blackspot zones
  - Accident clusters on zoom

## 🛠 Tech Stack

### Frontend
- **React** 18.2.0 - UI framework
- **React Router** 6.18.0 - Navigation
- **Leaflet** + **React-Leaflet** - Interactive maps
- **Socket.io Client** - Real-time updates
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Recharts** - Data visualization

### Backend
- **Node.js** + **Express** - Server framework
- **MongoDB** + **Mongoose** - Database
- **Socket.io** - WebSocket communication
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **XLSX** - Excel export
- **Express Validator** - Input validation

### Maps
- **Leaflet** - Map library
- **OpenStreetMap** - Free map tiles (no API key required)

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
├──────────────┬──────────────────┬─────────────────────────┤
│ Admin Portal │ Field Officer    │ Public Portal           │
│              │ Portal           │                         │
└──────────────┴──────────────────┴─────────────────────────┘
                         │
                         │ HTTP/WebSocket
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend API (Node.js + Express)                 │
├──────────────┬──────────────────┬─────────────────────────┤
│ Auth Routes  │ Accident Routes  │ Blackspot Routes        │
│ User Routes  │ Export Routes    │ Socket.io Events        │
└──────────────┴──────────────────┴─────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   MongoDB Database                           │
├──────────────┬──────────────────┬─────────────────────────┤
│ Users        │ Accidents        │ Blackspots              │
│ (3 roles)    │ (geospatial)     │ (auto-calculated)       │
└──────────────┴──────────────────┴─────────────────────────┘
```

## 📦 Installation

### Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

### Clone the Repository

```bash
git clone <repository-url>
cd Blackspot
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/blackspot_db
JWT_SECRET=your_secure_random_secret_key_here
CLIENT_URL=http://localhost:3000
BLACKSPOT_RADIUS=500
MIN_ACCIDENTS_FOR_BLACKSPOT=5
BLACKSPOT_TIME_PERIOD_DAYS=365
```

5. Seed the database with default users:
```bash
npm run seed
```

This creates three default users:
- **Admin**: admin@blackspot.com / admin123
- **Field Officer**: officer@blackspot.com / officer123
- **Public User**: user@blackspot.com / user123

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

5. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## ⚙️ Configuration

### Environment Variables

#### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/blackspot_db |
| JWT_SECRET | Secret key for JWT tokens | (required) |
| CLIENT_URL | Frontend URL for CORS | http://localhost:3000 |
| BLACKSPOT_RADIUS | Radius in meters for blackspot detection | 500 |
| MIN_ACCIDENTS_FOR_BLACKSPOT | Minimum accidents to form a blackspot | 5 |
| BLACKSPOT_TIME_PERIOD_DAYS | Time period for accident aggregation | 365 |

#### Frontend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| REACT_APP_API_URL | Backend API URL | http://localhost:5000/api |
| REACT_APP_SOCKET_URL | Socket.io server URL | http://localhost:5000 |

### Database Indexes

The application automatically creates the following indexes:

- **Accidents**: Geospatial 2dsphere index on `location`
- **Blackspots**: Geospatial 2dsphere index on `center`
- Additional indexes on frequently queried fields

## 🚀 Deployment

This repository is configured for a full Vercel deployment from the repository root.

- **Frontend**: served from the React production build
- **Backend**: served from Vercel serverless functions under `/api`

See [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md) for the complete GitHub + Vercel setup steps and required environment variables.

> **Note:** Socket.io real-time updates are disabled in the Vercel deployment path because Vercel serverless functions do not maintain persistent WebSocket connections reliably.

## 🚀 Usage

### 1. Admin Portal

**Login**: http://localhost:3000/login
- Email: `admin@blackspot.com`
- Password: `admin123`

**Features**:
- View dashboard with real-time statistics
- Explore interactive map
- Manage blackspots and accidents
- Export data to Excel
- Create field officer accounts

### 2. Field Officer Portal

**Login**: http://localhost:3000/login
- Email: `officer@blackspot.com`
- Password: `officer123`

**Reporting an Accident**:
1. Click "Report Accident"
2. Click "Capture My Location" (allow location access)
3. Fill in accident details:
   - Vehicles involved
   - Victim information
   - Weather and road conditions
   - Additional description
4. Submit the report

The system will:
- Automatically determine if a blackspot should be created/updated
- Send real-time notifications to admins
- Update the map instantly

### 3. Public Portal

**Login**: http://localhost:3000/login
- Email: `user@blackspot.com`
- Password: `user123`

Or register a new account: http://localhost:3000/register

**Features**:
- Browse interactive blackspot map
- View detailed statistics
- Read safety tips
- Filter by severity

## 📡 API Documentation

### Authentication

#### POST /api/auth/register
Register new public user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

#### POST /api/auth/login
Login user
```json
{
  "email": "admin@blackspot.com",
  "password": "admin123"
}
```

#### GET /api/auth/me
Get current user profile (requires authentication)

### Accidents

#### GET /api/accidents
Get all accidents (with pagination and filters)
- Query params: `page`, `limit`, `severity`, `status`, `startDate`, `endDate`

#### POST /api/accidents
Create new accident report (Field Officer/Admin only)
```json
{
  "coordinates": [77.5946, 12.9716],
  "address": "NH-44 near Bangalore",
  "highway": {
    "name": "National Highway 44",
    "number": "NH-44"
  },
  "dateTime": "2024-02-12T10:30:00",
  "vehiclesInvolved": [
    { "type": "Car", "count": 2 }
  ],
  "totalVehicles": 2,
  "victims": {
    "total": 3,
    "fatalities": 1,
    "injuries": 2
  },
  "severity": "Severe",
  "weather": "Clear",
  "roadCondition": "Dry",
  "description": "Head-on collision"
}
```

### Blackspots

#### GET /api/blackspots
Get all blackspots

#### GET /api/blackspots/:id
Get single blackspot with accidents

#### GET /api/blackspots/statistics/summary
Get blackspot statistics (Admin/Field Officer only)

### Export

#### GET /api/export/accidents
Export accidents to XLSX (Admin only)

#### GET /api/export/blackspots
Export blackspots to XLSX (Admin only)

#### GET /api/export/comprehensive
Export comprehensive report (Admin only)

### Real-time Events (Socket.io)

- `new-accident`: Emitted when a new accident is reported
- `accident-updated`: Emitted when an accident is updated
- `blackspot-updated`: Emitted when a blackspot is updated
- `blackspot-deactivated`: Emitted when a blackspot is deactivated

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Role-Based Access Control**: Three-tier permission system
- **Input Validation**: Express-validator for API inputs
- **CORS Protection**: Configured CORS policies
- **MongoDB Injection Prevention**: Mongoose schema validation

## 📱 Mobile Support

The application is fully responsive and optimized for mobile devices, especially the Field Officer portal which is designed for on-site accident reporting using smartphone GPS.

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🚢 Deployment

### Backend Deployment (e.g., Heroku, AWS, DigitalOcean)

1. Set environment variables
2. Ensure MongoDB is accessible
3. Run `npm start`

### Frontend Deployment (e.g., Netlify, Vercel)

1. Build the React app: `npm run build`
2. Deploy the `build` folder
3. Set environment variables

### Docker Deployment

```bash
# Build images
docker-compose build

# Start services
docker-compose up
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- OpenStreetMap for free map tiles
- Leaflet for excellent mapping library
- MERN stack community

## 📞 Support

For support, email support@blackspot.com or open an issue in the repository.

---

**⚠️ Important Security Note**: 
- Change all default passwords before deploying to production
- Use strong JWT secrets
- Configure proper CORS policies
- Use HTTPS in production
- Regularly update dependencies

**🔧 Default Credentials** (Change immediately in production):
- Admin: admin@blackspot.com / admin123
- Field Officer: officer@blackspot.com / officer123
- Public User: user@blackspot.com / user123

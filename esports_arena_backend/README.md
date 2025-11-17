# Esports Arena Backend API

Backend API for Esports Arena tournament platform built with Node.js, Express, and MongoDB.

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start MongoDB (if running locally):
```bash
mongod
```

4. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone
- `POST /api/auth/verify-otp` - Verify OTP and login/signup
- `POST /api/auth/admin-login` - Admin login

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Tournaments
- `GET /api/tournaments` - Get all tournaments
- `GET /api/tournaments/:id` - Get tournament details
- `GET /api/tournaments/user/joined` - Get user's joined tournaments

### Wallet
- `GET /api/wallet/balance` - Get wallet balance
- `POST /api/wallet/add-money` - Add money to wallet
- `GET /api/wallet/history` - Get transaction history

### Participants
- `POST /api/participants/join/:tournamentId` - Join tournament
- `POST /api/participants/upload-screenshot/:tournamentId` - Upload screenshot
- `GET /api/participants/leaderboard/:tournamentId` - Get leaderboard

### Withdraw
- `POST /api/withdraw/request` - Create withdrawal request
- `GET /api/withdraw/my-requests` - Get user's withdrawal requests

### Admin
- `GET /api/admin/stats` - Get dashboard stats
- `POST /api/admin/tournaments` - Create tournament
- `PUT /api/admin/tournaments/:id` - Update tournament
- `DELETE /api/admin/tournaments/:id` - Delete tournament
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/participants/screenshots` - Get screenshots for verification
- `PUT /api/admin/participants/:id/verify` - Verify participant kills
- `GET /api/admin/withdrawals` - Get all withdrawal requests
- `PUT /api/admin/withdrawals/:id` - Approve/reject withdrawal
- `GET /api/admin/transactions` - Get payment logs

## Authentication

All protected routes require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Default Admin Credentials
- Username: `admin`
- Password: Check `ADMIN_SECRET` in `.env` file

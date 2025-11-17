const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Simulated OTP storage (in production, use Redis or similar)
const otpStore = new Map();

// Send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || phone.length !== 10) {
      return res.status(400).json({ error: 'Valid 10-digit phone number required' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP with 5 minute expiry
    otpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });

    // In production, send OTP via SMS service (Twilio, Firebase, etc.)
    console.log(`OTP for ${phone}: ${otp}`);

    res.json({ 
      success: true, 
      message: 'OTP sent successfully',
      // For demo purposes only - remove in production
      otp: otp 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify OTP and Login/Signup
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, name, gameId } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone and OTP required' });
    }

    // Verify OTP
    const storedOtpData = otpStore.get(phone);
    
    if (!storedOtpData) {
      return res.status(400).json({ error: 'OTP not found or expired' });
    }

    if (storedOtpData.expiresAt < Date.now()) {
      otpStore.delete(phone);
      return res.status(400).json({ error: 'OTP expired' });
    }

    if (storedOtpData.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // OTP verified, remove from store
    otpStore.delete(phone);

    // Check if user exists
    let user = await User.findOne({ phone });

    if (!user) {
      // New user - signup
      if (!name || !gameId) {
        return res.status(400).json({ 
          error: 'Name and Game ID required for new users',
          isNewUser: true 
        });
      }

      // Generate unique UID
      const uid = `EA${Date.now()}${Math.floor(Math.random() * 1000)}`;

      user = new User({
        phone,
        name,
        uid,
        gameId
      });

      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, phone: user.phone },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        uid: user.uid,
        gameId: user.gameId,
        walletBalance: user.walletBalance
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Login
router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Simple admin authentication (in production, use proper user management)
    if (username === 'admin' && password === process.env.ADMIN_SECRET) {
      const token = jwt.sign(
        { role: 'admin', username },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        success: true,
        token,
        admin: { username, role: 'admin' }
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

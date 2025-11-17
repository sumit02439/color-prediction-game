const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const WithdrawRequest = require('../models/WithdrawRequest');
const User = require('../models/User');

// Create withdraw request
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { amount, upiId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    if (!upiId) {
      return res.status(400).json({ error: 'UPI ID required' });
    }

    const user = await User.findById(req.userId);

    if (user.walletBalance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    if (amount < 100) {
      return res.status(400).json({ error: 'Minimum withdrawal amount is ₹100' });
    }

    // Check for pending requests
    const pendingRequest = await WithdrawRequest.findOne({
      userId: req.userId,
      status: 'pending'
    });

    if (pendingRequest) {
      return res.status(400).json({ error: 'You already have a pending withdrawal request' });
    }

    const withdrawRequest = new WithdrawRequest({
      userId: req.userId,
      amount,
      upiId
    });
    await withdrawRequest.save();

    res.json({ 
      success: true, 
      message: 'Withdrawal request submitted successfully',
      request: withdrawRequest 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's withdraw requests
router.get('/my-requests', authMiddleware, async (req, res) => {
  try {
    const requests = await WithdrawRequest.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

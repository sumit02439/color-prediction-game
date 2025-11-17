const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { v4: uuidv4 } = require('uuid');

// Get wallet balance
router.get('/balance', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({ 
      success: true, 
      balance: user.walletBalance 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add money to wallet
router.post('/add-money', authMiddleware, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // In production, integrate with payment gateway (Razorpay, Stripe, etc.)
    // For demo, directly add money

    const user = await User.findById(req.userId);
    user.walletBalance += amount;
    await user.save();

    // Create transaction record
    const transaction = new Transaction({
      userId: req.userId,
      type: 'deposit',
      amount,
      status: 'completed',
      description: 'Money added to wallet',
      transactionId: `TXN${uuidv4()}`
    });
    await transaction.save();

    res.json({ 
      success: true, 
      balance: user.walletBalance,
      transaction 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get transaction history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../middleware/auth');
const Tournament = require('../models/Tournament');
const User = require('../models/User');
const Participant = require('../models/Participant');
const WithdrawRequest = require('../models/WithdrawRequest');
const Transaction = require('../models/Transaction');
const { v4: uuidv4 } = require('uuid');

// Get dashboard stats
router.get('/stats', adminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTournaments = await Tournament.countDocuments();
    const pendingWithdrawals = await WithdrawRequest.countDocuments({ status: 'pending' });
    const totalRevenue = await Transaction.aggregate([
      { $match: { type: 'tournament_entry', status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTournaments,
        pendingWithdrawals,
        totalRevenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create tournament
router.post('/tournaments', adminMiddleware, async (req, res) => {
  try {
    const tournament = new Tournament(req.body);
    await tournament.save();
    res.json({ success: true, tournament });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tournament
router.put('/tournaments/:id', adminMiddleware, async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json({ success: true, tournament });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete tournament
router.delete('/tournaments/:id', adminMiddleware, async (req, res) => {
  try {
    await Tournament.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Tournament deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user status
router.put('/users/:id/status', adminMiddleware, async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get participants with screenshots
router.get('/participants/screenshots', adminMiddleware, async (req, res) => {
  try {
    const participants = await Participant.find({ screenshot: { $ne: '' } })
      .populate('userId', 'name uid gameId')
      .populate('tournamentId', 'title game')
      .sort({ joinedAt: -1 });

    res.json({ success: true, participants });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify participant kills
router.put('/participants/:id/verify', adminMiddleware, async (req, res) => {
  try {
    const { kills, verified } = req.body;
    const participant = await Participant.findByIdAndUpdate(
      req.params.id,
      { kills, verified },
      { new: true }
    );
    res.json({ success: true, participant });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all withdraw requests
router.get('/withdrawals', adminMiddleware, async (req, res) => {
  try {
    const requests = await WithdrawRequest.find()
      .populate('userId', 'name phone uid')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Approve/Reject withdrawal
router.put('/withdrawals/:id', adminMiddleware, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const withdrawRequest = await WithdrawRequest.findById(req.params.id);

    if (!withdrawRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (withdrawRequest.status !== 'pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    withdrawRequest.status = status;
    withdrawRequest.adminNote = adminNote || '';
    withdrawRequest.processedAt = new Date();

    if (status === 'approved') {
      // Deduct from user wallet
      const user = await User.findById(withdrawRequest.userId);
      user.walletBalance -= withdrawRequest.amount;
      await user.save();

      // Create transaction
      const transaction = new Transaction({
        userId: withdrawRequest.userId,
        type: 'withdraw',
        amount: withdrawRequest.amount,
        status: 'completed',
        description: 'Withdrawal approved',
        transactionId: `TXN${uuidv4()}`
      });
      await transaction.save();
      withdrawRequest.transactionId = transaction._id;
    }

    await withdrawRequest.save();

    res.json({ success: true, request: withdrawRequest });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get payment logs
router.get('/transactions', adminMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('userId', 'name phone uid')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

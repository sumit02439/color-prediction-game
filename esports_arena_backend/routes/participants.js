const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Tournament = require('../models/Tournament');
const Participant = require('../models/Participant');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { v4: uuidv4 } = require('uuid');

// Join tournament
router.post('/join/:tournamentId', authMiddleware, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId);

    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    if (tournament.status !== 'upcoming') {
      return res.status(400).json({ error: 'Tournament is not open for registration' });
    }

    if (tournament.currentParticipants >= tournament.maxParticipants) {
      return res.status(400).json({ error: 'Tournament is full' });
    }

    // Check if already joined
    const existingParticipant = await Participant.findOne({
      userId: req.userId,
      tournamentId: tournament._id
    });

    if (existingParticipant) {
      return res.status(400).json({ error: 'Already joined this tournament' });
    }

    // Check wallet balance
    const user = await User.findById(req.userId);
    if (user.walletBalance < tournament.entryFee) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Deduct entry fee
    user.walletBalance -= tournament.entryFee;
    await user.save();

    // Create transaction
    const transaction = new Transaction({
      userId: req.userId,
      type: 'tournament_entry',
      amount: tournament.entryFee,
      status: 'completed',
      description: `Entry fee for ${tournament.title}`,
      transactionId: `TXN${uuidv4()}`
    });
    await transaction.save();

    // Create participant
    const participant = new Participant({
      userId: req.userId,
      tournamentId: tournament._id
    });
    await participant.save();

    // Update tournament participant count
    tournament.currentParticipants += 1;
    await tournament.save();

    res.json({ 
      success: true, 
      message: 'Successfully joined tournament',
      participant,
      balance: user.walletBalance
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload screenshot
router.post('/upload-screenshot/:tournamentId', authMiddleware, upload.single('screenshot'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const participant = await Participant.findOne({
      userId: req.userId,
      tournamentId: req.params.tournamentId
    });

    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    const { kills } = req.body;
    participant.screenshot = `/uploads/${req.file.filename}`;
    participant.kills = kills || 0;
    await participant.save();

    res.json({ 
      success: true, 
      message: 'Screenshot uploaded successfully',
      participant 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get leaderboard for a tournament
router.get('/leaderboard/:tournamentId', authMiddleware, async (req, res) => {
  try {
    const participants = await Participant.find({ 
      tournamentId: req.params.tournamentId,
      verified: true 
    })
      .populate('userId', 'name uid gameId')
      .sort({ kills: -1, joinedAt: 1 })
      .limit(100);

    res.json({ success: true, leaderboard: participants });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

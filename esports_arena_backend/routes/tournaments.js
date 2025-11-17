const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Tournament = require('../models/Tournament');
const Participant = require('../models/Participant');

// Get all tournaments
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { game, status } = req.query;
    const filter = {};

    if (game) filter.game = game;
    if (status) filter.status = status;

    const tournaments = await Tournament.find(filter).sort({ matchTime: 1 });
    res.json({ success: true, tournaments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tournament by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Check if user has joined
    const participant = await Participant.findOne({
      userId: req.userId,
      tournamentId: tournament._id
    });

    res.json({ 
      success: true, 
      tournament,
      hasJoined: !!participant,
      participant: participant || null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's joined tournaments
router.get('/user/joined', authMiddleware, async (req, res) => {
  try {
    const participants = await Participant.find({ userId: req.userId })
      .populate('tournamentId')
      .sort({ joinedAt: -1 });

    res.json({ success: true, tournaments: participants });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

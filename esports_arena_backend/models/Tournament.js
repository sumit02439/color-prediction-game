const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  game: {
    type: String,
    required: true,
    enum: ['Free Fire', 'BGMI']
  },
  entryFee: {
    type: Number,
    required: true
  },
  prizePool: {
    type: Number,
    required: true
  },
  matchTime: {
    type: Date,
    required: true
  },
  maxParticipants: {
    type: Number,
    required: true,
    default: 100
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  roomId: {
    type: String,
    default: ''
  },
  roomPassword: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  map: {
    type: String,
    default: 'Bermuda'
  },
  type: {
    type: String,
    default: 'Solo'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tournament', tournamentSchema);

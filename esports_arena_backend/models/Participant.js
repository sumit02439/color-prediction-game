const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true
  },
  kills: {
    type: Number,
    default: 0
  },
  screenshot: {
    type: String,
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  },
  position: {
    type: Number,
    default: 0
  },
  prize: {
    type: Number,
    default: 0
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
});

participantSchema.index({ userId: 1, tournamentId: 1 }, { unique: true });

module.exports = mongoose.model('Participant', participantSchema);

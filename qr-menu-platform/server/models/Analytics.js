const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  scannedAt: {
    type: Date,
    default: Date.now
  },
  userAgent: {
    type: String,
    default: ''
  },
  ipHash: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for faster queries
analyticsSchema.index({ restaurantId: 1, scannedAt: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);

const mongoose = require('mongoose');

const waitlistSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tickets: {
      type: Number,
      required: true,
      min: [1, 'Waitlist request must be for at least 1 ticket'],
    },
    status: {
      type: String,
      enum: ['waiting', 'promoted', 'cancelled'],
      default: 'waiting',
    },
    promotedBooking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    promotedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

waitlistSchema.index({ event: 1, status: 1, createdAt: 1 });
waitlistSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Waitlist', waitlistSchema);

const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    seatId: { type: String, required: true, trim: true },
    row: { type: String, required: true, trim: true },
    number: { type: Number, required: true },
    tier: { type: String, enum: ['VIP', 'Standard'], default: 'Standard' },
    status: { type: String, enum: ['available', 'booked'], default: 'available' },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Event code cannot exceed 30 characters'],
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: [140, 'Event name cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1200, 'Description cannot exceed 1200 characters'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [140, 'Venue cannot exceed 140 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true,
      enum: {
        values: ['concert', 'conference', 'sports', 'theatre', 'festival', 'workshop'],
        message: 'Category must be concert, conference, sports, theatre, festival, or workshop',
      },
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time is required'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    vipPrice: {
      type: Number,
      min: [0, 'VIP ticket price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: true,
      min: [0, 'Total seats cannot be negative'],
    },
    seatsAvailable: {
      type: Number,
      required: [true, 'Seats available is required'],
      min: [0, 'Seats available cannot be negative'],
    },
    seatLayout: {
      rows: { type: Number, default: 0 },
      cols: { type: Number, default: 10 },
      seats: { type: [seatSchema], default: [] },
    },
    accentColor: {
      type: String,
      default: 'indigo',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

eventSchema.index({ dateTime: 1, category: 1 });
eventSchema.index({ name: 'text', venue: 'text', eventCode: 'text' });

module.exports = mongoose.model('Event', eventSchema);

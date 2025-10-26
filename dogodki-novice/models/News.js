const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  publishedAt: { type: Date, default: Date.now },

  // Dodamo polje za letališče
  airport: { type: String, required: false },

  createdBy: {
    userId: { type: Number, required: true }, // povezava na user-service
    email: { type: String, required: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('News', NewsSchema);

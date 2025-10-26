const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  location: String,
  weatherForecast: String,  // tukaj lahko dodaš vremensko napoved

  createdBy: {
    userId: { type: Number, required: true }, // ID iz user-service (Postgres)
    email: { type: String, required: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);

// models/License.js
const mongoose = require('mongoose');

const LicenseSchema = new mongoose.Schema(
  {
    // ID uporabnika iz user-service (Postgres). Shranimo številko.
    userId: { type: Number, required: true, index: true },
    userEmail: { type: String }, // neobvezno, za hiter prikaz v adminih

    licenseType: { type: String, required: true },
    validUntil: { type: Date, required: true },

    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('License', LicenseSchema);

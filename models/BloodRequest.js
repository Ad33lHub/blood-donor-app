const mongoose = require('mongoose');

const BloodRequestSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true },
  bloodGroup: {
    type: String, required: true,
    enum: ['A+','A-','B+','B-','O+','O-','AB+','AB-']
  },
  unitsNeeded: { type: Number, required: true, min: 1 },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  city: { type: String, required: true, trim: true },
  urgency: {
    type: String, enum: ['normal','urgent','critical'], default: 'normal'
  },
  status: {
    type: String, enum: ['open','fulfilled','cancelled'], default: 'open'
  },
  contactPhone: { type: String, required: true },
  note: { type: String, maxlength: 500 },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BloodRequest', BloodRequestSchema);

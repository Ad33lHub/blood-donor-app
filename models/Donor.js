const mongoose = require('mongoose');

const DonorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  bloodGroup: { 
    type: String, 
    required: true, 
    enum: ['A+','A-','B+','B-','O+','O-','AB+','AB-'] 
  },
  age: { type: Number, required: true, min: 18, max: 65 },
  city: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  email: { type: String, trim: true },
  isAvailable: { type: Boolean, default: true },
  lastDonated: { type: Date },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

DonorSchema.index({ bloodGroup: 1, city: 1 });

module.exports = mongoose.model('Donor', DonorSchema);

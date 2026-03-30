const mongoose = require('mongoose');
const User = require('../models/User');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const Hospital = require('../models/Hospital');
require('dotenv').config();

const hospitals = [
  { name: 'City Central Hospital', city: 'Lahore', address: '123 Main St, Lahore', phone: '042-111-222' },
  { name: 'National Medical Center', city: 'Karachi', address: '456 Jinnah Ave, Karachi', phone: '021-333-444' },
  { name: 'Shifa International', city: 'Islamabad', address: '789 Blue Area, Islamabad', phone: '051-555-666' }
];

const donors = [
  { name: 'Ali Khan', bloodGroup: 'O+', age: 25, city: 'Lahore', phone: '03001234567', isAvailable: true },
  { name: 'Sara Ahmed', bloodGroup: 'A-', age: 30, city: 'Karachi', phone: '03111234567', isAvailable: true },
  { name: 'Usman Tariq', bloodGroup: 'B+', age: 28, city: 'Islamabad', phone: '03211234567', isAvailable: false },
  { name: 'Ayesha Bibi', bloodGroup: 'AB+', age: 35, city: 'Lahore', phone: '03331234567', isAvailable: true },
  { name: 'Zain Raza', bloodGroup: 'O-', age: 22, city: 'Karachi', phone: '03441234567', isAvailable: true },
  { name: 'Fatima N.', bloodGroup: 'A+', age: 40, city: 'Islamabad', phone: '03009876543', isAvailable: true },
  { name: 'Bilal Hayat', bloodGroup: 'B-', age: 27, city: 'Lahore', phone: '03119876543', isAvailable: true },
  { name: 'Hira Shah', bloodGroup: 'AB-', age: 31, city: 'Karachi', phone: '03219876543', isAvailable: false },
  { name: 'Omer Farooq', bloodGroup: 'O+', age: 29, city: 'Islamabad', phone: '03339876543', isAvailable: true },
  { name: 'Sana Malik', bloodGroup: 'A+', age: 26, city: 'Lahore', phone: '03449876543', isAvailable: true }
];

const reqs = [
  { patientName: 'Nabeel Qadi', bloodGroup: 'O+', unitsNeeded: 2, city: 'Lahore', urgency: 'critical', contactPhone: '03001112222' },
  { patientName: 'Kamran Ali', bloodGroup: 'A-', unitsNeeded: 1, city: 'Karachi', urgency: 'urgent', contactPhone: '03111112222' },
  { patientName: 'Amna Batool', bloodGroup: 'B+', unitsNeeded: 3, city: 'Islamabad', urgency: 'normal', contactPhone: '03211112222' },
  { patientName: 'Rashid Minhas', bloodGroup: 'AB+', unitsNeeded: 2, city: 'Lahore', urgency: 'critical', contactPhone: '03331112222' },
  { patientName: 'Waqas Gul', bloodGroup: 'O-', unitsNeeded: 1, city: 'Karachi', urgency: 'normal', contactPhone: '03441112222' }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    await User.deleteMany({});
    await Hospital.deleteMany({});
    await Donor.deleteMany({});
    await BloodRequest.deleteMany({});

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@blood.com',
      password: 'admin123',
      role: 'admin'
    });

    const createdHospitals = await Hospital.insertMany(hospitals);

    const readyDonors = donors.map((d, index) => ({
      ...d,
      registeredBy: adminUser._id,
      hospital: createdHospitals[index % createdHospitals.length]._id
    }));
    await Donor.insertMany(readyDonors);

    const readyReqs = reqs.map((r, index) => ({
      ...r,
      postedBy: adminUser._id,
      hospital: createdHospitals[index % createdHospitals.length]._id
    }));
    await BloodRequest.insertMany(readyReqs);

    console.log('Seeding complete');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Report from './models/Report.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_lost_found';

const sampleReports = [
  {
    itemName: 'Matte Black Hydro Flask (32 oz)',
    description:
      'Covered with a small mountain sticker and a faded CS Club decal near the base. Cap has a black straw lid.',
    location: 'Central Library, 2nd Floor Study Hall',
    date: new Date('2026-12-17'),
    reportType: 'Lost',
  },
  {
    itemName: 'Silver Scientific Calculator (fx-991EX)',
    description:
      'Casio ClassWiz left inside its slide-on hard cover with initials "R.K." written on the inside flap in pencil.',
    location: 'Science Block, Room 204',
    date: new Date('2026-12-18'),
    reportType: 'Found',
  },
  {
    itemName: 'Navy Blue Canvas Backpack',
    description:
      'Contains a spiral notebook for Organic Chemistry, a pencil pouch, and a pair of reading glasses. No laptop inside.',
    location: 'Student Union Cafeteria, North Booths',
    date: new Date('2026-12-16'),
    reportType: 'Found',
  },
  {
    itemName: 'Wireless Earbuds Charging Case',
    description:
      'White pebble-shaped charging case with a tiny dent on the hinge and a clear silicone sleeve attached to a brass ring.',
    location: 'Engineering Quad Benches',
    date: new Date('2026-12-19'),
    reportType: 'Lost',
  },
  {
    itemName: 'Brass Dorm Keychain (3 Keys)',
    description:
      'Three keys on a woven burgundy lanyard along with a small brass tag stamped "H-12". Handed in at the security desk.',
    location: 'East Hostel Main Walkway',
    date: new Date('2026-12-18'),
    reportType: 'Found',
  },
  {
    itemName: 'Hardcover Discrete Mathematics Textbook',
    description:
      'Rosen 8th edition with sticky-tab bookmarks on Chapters 4 and 6. Name lightly penciled on the top edge of pages.',
    location: 'Main Auditorium, Balcony Row C',
    date: new Date('2026-12-15'),
    reportType: 'Lost',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    const existingCount = await Report.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} report(s). Skipping seed.`);
    } else {
      await Report.insertMany(sampleReports);
      console.log(`Seeded ${sampleReports.length} sample campus reports into MongoDB.`);
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();

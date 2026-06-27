const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const FAQ = require('../models/FAQ');
const User = require('../models/User');
const CAPSTONE_FAQS = require('./capstoneFaqs');

const getAdminUser = async () => {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@campus.edu';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Campus Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
  }
  return admin;
};

const upsertFaq = async ({ question, answer, category, keywords }, adminId) => {
  const normalizedKeywords = (keywords || [])
    .map((k) => String(k).trim().toLowerCase())
    .filter(Boolean);

  return FAQ.findOneAndUpdate(
    { question: question.trim() },
    {
      $set: {
        answer: answer.trim(),
        category,
        keywords: normalizedKeywords,
        isActive: true,
        createdBy: adminId,
      },
    },
    { upsert: true, new: true }
  );
};

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 8000,
    });
    console.log('Connected to MongoDB');
  } catch (primaryErr) {
    if (process.env.NODE_ENV === 'production') throw primaryErr;

    console.warn(`Primary MongoDB unavailable (${primaryErr.message})`);
    console.warn('Starting in-memory MongoDB for import...');

    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('Connected to in-memory MongoDB');
  }

  const admin = await getAdminUser();

  let upserted = 0;
  for (const item of CAPSTONE_FAQS) {
    await upsertFaq(item, admin._id);
    upserted += 1;
  }

  console.log(`Imported/updated ${upserted} FAQs from capstone dataset.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Import failed:', err.message);
  process.exit(1);
});


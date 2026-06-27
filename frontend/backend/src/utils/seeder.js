const mongoose = require('mongoose');
const User = require('../models/User');
const FAQ = require('../models/FAQ');
const logger = require('./logger');
const CAPSTONE_FAQS = require('./capstoneFaqs');

const FAQ_DATA = [
  {
    question: 'What is the last date to pay semester fees?',
    answer: 'The last date to pay semester fees is typically 30 days after the start of each semester. Late payment incurs a fine of Rs. 50 per day. Please check the official notice board for exact dates.',
    category: 'fees',
    keywords: ['fee', 'semester fee', 'payment deadline', 'last date', 'due date'],
  },
  {
    question: 'How can I get a fee concession or waiver?',
    answer: 'Fee concessions are available for SC/ST/OBC students and economically weaker sections. Visit the Student Welfare Office with your income certificate, caste certificate, and previous marksheet to apply.',
    category: 'fees',
    keywords: ['fee concession', 'waiver', 'sc', 'st', 'obc', 'income certificate'],
  },
  {
    question: 'When are the semester examinations scheduled?',
    answer: 'Semester examinations are held twice a year — in November/December for odd semesters and April/May for even semesters. The exact date sheet is released 30 days before exams on the official portal.',
    category: 'exams',
    keywords: ['exam schedule', 'date sheet', 'semester exam', 'examination'],
  },
  {
    question: 'How do I get my hall ticket or admit card?',
    answer: 'Hall tickets are issued online through the student portal 10 days before examinations. Log in with your enrollment number and download your admit card. Ensure all dues are cleared before downloading.',
    category: 'exams',
    keywords: ['hall ticket', 'admit card', 'download', 'enrollment'],
  },
  {
    question: 'What scholarships are available for students?',
    answer: 'Available scholarships include: (1) Merit Scholarship for top 10% students, (2) National Scholarship Portal (NSP) for SC/ST/OBC/Minority students, (3) State Government scholarships, (4) Institution merit-cum-means scholarship. Visit the Student Welfare Office for application details.',
    category: 'scholarships',
    keywords: ['scholarship', 'merit', 'nsp', 'state scholarship', 'financial aid'],
  },
  {
    question: 'How do I apply for a scholarship?',
    answer: 'To apply for scholarships: 1) Register on the National Scholarship Portal (scholarships.gov.in), 2) Fill the application form, 3) Upload required documents (income certificate, marksheet, bank passbook, Aadhaar), 4) Submit before the deadline. The institution verifies and forwards your application.',
    category: 'scholarships',
    keywords: ['apply scholarship', 'nsp', 'documents', 'application form'],
  },
  {
    question: 'Where can I find the class timetable?',
    answer: 'The class timetable is posted on the department notice board at the start of each semester. It is also available on the student portal under "Academic Schedule". Contact your class coordinator for any timetable changes.',
    category: 'timetable',
    keywords: ['timetable', 'class schedule', 'lecture timing', 'class coordinator'],
  },
  {
    question: 'How do I get a bonafide certificate?',
    answer: 'To get a bonafide certificate: 1) Submit a written application to the Administrative Office, 2) Attach your ID card copy, 3) Specify the purpose (bank loan, passport, etc.), 4) Collect within 3 working days. No fee is charged for the first copy.',
    category: 'admin',
    keywords: ['bonafide', 'certificate', 'application', 'administrative'],
  },
  {
    question: 'What is the procedure for getting a migration certificate?',
    answer: 'For migration certificate: 1) Clear all dues, 2) Submit application to the Examination Cell, 3) Attach original marksheets and ID proof, 4) Pay the prescribed fee, 5) Collect within 7 working days after verification.',
    category: 'admin',
    keywords: ['migration certificate', 'transfer', 'examination cell'],
  },
  {
    question: 'What are the admission requirements?',
    answer: 'Admission requirements vary by program. Generally: 1) Complete 10+2 with required subjects, 2) Qualify entrance exam if applicable, 3) Submit application form with documents (marksheets, transfer certificate, character certificate, photos, Aadhaar), 4) Pay admission fee within the stipulated time.',
    category: 'admissions',
    keywords: ['admission', 'requirements', 'documents', 'eligibility', 'application'],
  },
];

const ALL_FAQS = [...FAQ_DATA, ...CAPSTONE_FAQS];

const insertSeedData = async (adminEmail, adminPassword) => {
  await User.deleteMany({ role: 'admin' });
  await FAQ.deleteMany({});

  const admin = await User.create({
    name: 'Campus Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
  });

  const faqs = ALL_FAQS.map((f) => ({ ...f, createdBy: admin._id }));
  await FAQ.insertMany(faqs);

  return admin;
};

const seedInMemory = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@campus.edu';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const admin = await insertSeedData(adminEmail, adminPassword);
    logger.info(`In-memory seed complete. Admin: ${admin.email}`);
  } catch (error) {
    logger.error(`In-memory seeding failed: ${error.message}`);
  }
};

const seedData = async () => {
  require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@campus.edu';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const admin = await insertSeedData(adminEmail, adminPassword);

    console.log(`\nSeeding complete!`);
    console.log(`${ALL_FAQS.length} FAQs seeded`);
    console.log(`Admin Login: ${admin.email} / ${adminPassword}`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = { seedInMemory };

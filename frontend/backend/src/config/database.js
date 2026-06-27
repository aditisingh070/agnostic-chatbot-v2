const mongoose = require('mongoose');
const logger = require('../utils/logger');

let memoryServer = null;

const startMemoryServer = async () => {
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    logger.info('In-memory MongoDB started successfully');
    return uri;
  } catch (err) {
    logger.warn(`Could not start in-memory MongoDB: ${err.message}`);
    return null;
  }
};

const connectDB = async () => {
  const primaryUri = process.env.MONGODB_URI;

  try {
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 8000,
    });
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);
    return;
  } catch (primaryError) {
    logger.warn(`Primary MongoDB unavailable (${primaryError.message})`);
  }

  if (process.env.NODE_ENV !== 'production') {
    logger.info('Trying in-memory MongoDB for development...');
    const memUri = await startMemoryServer();

    if (memUri) {
      try {
        await mongoose.connect(memUri);
        logger.info('Connected to in-memory MongoDB');

        try {
          const { seedInMemory } = require('../utils/seeder');
          await seedInMemory();
        } catch (seedErr) {
          logger.warn(`Auto-seed skipped: ${seedErr.message}`);
        }
        return;
      } catch (memError) {
        logger.error(`In-memory MongoDB connection failed: ${memError.message}`);
      }
    }
  }

  logger.warn(
    'Running WITHOUT database. Chat will work using built-in FAQs. ' +
    'To enable full features, install MongoDB or set MONGODB_URI to a valid Atlas connection string.'
  );
};

module.exports = connectDB;

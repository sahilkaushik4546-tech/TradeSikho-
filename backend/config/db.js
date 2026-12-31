const { PrismaClient } = require('@prisma/client');

const prisma =
  globalThis.__prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

/**
 * Verifies the Prisma PostgreSQL connection on server startup.
 */
async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL is not set; PostgreSQL features will be unavailable.');
    return;
  }

  await prisma.$connect();
  console.log('PostgreSQL connected via Prisma ORM.');

  try {
    const { ensureAdminSeed } = require('../models/userModel');
    const { seedChaptersIfEmpty } = require('../models/chapterModel');
    await ensureAdminSeed();
    await seedChaptersIfEmpty();
  } catch (seedErr) {
    console.warn('Auto-seed warning:', seedErr.message);
  }
}

async function shutdownDb() {
  try {
    await prisma.$disconnect();
  } catch (err) {
    console.error('Error disconnecting Prisma:', err.message);
  }
}

process.once('SIGINT', async () => {
  await shutdownDb();
  process.exit(0);
});

process.once('SIGTERM', async () => {
  await shutdownDb();
  process.exit(0);
});

module.exports = { prisma, initDb, shutdownDb };

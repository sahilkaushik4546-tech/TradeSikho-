const { prisma } = require('../config/db');
const { CHAPTERS_SEED } = require('../data/chaptersSeed');

async function seedChaptersIfEmpty() {
  for (const ch of CHAPTERS_SEED) {
    await prisma.chapter.upsert({
      where: {
        testNumber_chapterNumber: {
          testNumber: ch.testNumber,
          chapterNumber: ch.chapterNumber,
        },
      },
      update: {
        title: ch.title,
        summary: ch.summary,
        content: ch.content,
        diagramType: ch.diagramType,
        diagramData: ch.diagramData,
        translations: ch.translations,
        difficulty: ch.difficulty,
        isPro: ch.isPro,
      },
      create: ch,
    });
  }
}

async function ensureChaptersSeeded() {
  const existing = await prisma.chapter.findFirst({
    where: { chapterNumber: 6 },
    select: { diagramType: true, translations: true },
  });

  const totalCount = await prisma.chapter.count();
  if (totalCount < CHAPTERS_SEED.length || !existing?.diagramType || !existing?.translations) {
    await seedChaptersIfEmpty();
  }
}

async function getChapters({ testNumber } = {}) {
  await ensureChaptersSeeded();

  const where = testNumber ? { testNumber: Number(testNumber) } : {};
  return prisma.chapter.findMany({
    where,
    orderBy: [{ chapterNumber: 'asc' }, { id: 'asc' }],
  });
}

async function getChapterById(idOrNumber) {
  await ensureChaptersSeeded();

  const num = Number(idOrNumber);
  if (Number.isNaN(num) || num <= 0) return null;

  const byId = await prisma.chapter.findUnique({ where: { id: num } });
  if (byId) return byId;

  return prisma.chapter.findFirst({ where: { chapterNumber: num } });
}

module.exports = { SEED_CHAPTERS: CHAPTERS_SEED, seedChaptersIfEmpty, getChapters, getChapterById };

const { prisma } = require('../config/db');

/**
 * Fetches Quick Notes for a specific user via Prisma.
 */
async function getNote(userId) {
  const note = await prisma.note.findUnique({
    where: { userId },
    select: { id: true, content: true, updatedAt: true },
  });

  if (!note) {
    return { content: '', updated_at: null };
  }

  return {
    id: note.id,
    content: note.content || '',
    updated_at: note.updatedAt,
  };
}

/**
 * Upserts Quick Notes for a specific user via Prisma.
 */
async function upsertNote(userId, content) {
  const note = await prisma.note.upsert({
    where: { userId },
    update: { content, updatedAt: new Date() },
    create: { userId, content },
    select: { id: true, content: true, updatedAt: true },
  });

  return {
    id: note.id,
    content: note.content || '',
    updated_at: note.updatedAt,
  };
}

module.exports = { getNote, upsertNote };

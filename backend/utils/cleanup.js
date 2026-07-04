import Room from '../models/Room.js';

/**
 * Periodically removes rooms with no online members that have been
 * inactive beyond the configured threshold. Keeps the database tidy
 * without needing an external cron service.
 */
export const startCleanupJob = () => {
  const minutes = Number(process.env.ROOM_INACTIVE_CLEANUP_MINUTES) || 120;
  const intervalMs = 15 * 60 * 1000; // run every 15 minutes

  setInterval(async () => {
    try {
      const cutoff = new Date(Date.now() - minutes * 60 * 1000);
      const result = await Room.deleteMany({
        lastActivityAt: { $lt: cutoff },
        members: { $not: { $elemMatch: { isOnline: true } } },
      });
      if (result.deletedCount > 0) {
        console.log(`🧹 Cleaned up ${result.deletedCount} inactive room(s).`);
      }
    } catch (err) {
      console.error('Cleanup job error:', err.message);
    }
  }, intervalMs);
};

export default startCleanupJob;

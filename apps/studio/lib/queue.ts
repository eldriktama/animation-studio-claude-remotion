import { Queue } from 'bullmq';
const u = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
const connection = { host: u.hostname, port: Number(u.port || 6379), ...(u.username ? { username: decodeURIComponent(u.username) } : {}), ...(u.password ? { password: decodeURIComponent(u.password) } : {}) };
export const renderQueue = new Queue('video-render', { connection });

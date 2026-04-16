'use server';
import { timingSafeEqual } from 'crypto';
import db from '../utils/db.js'
import { sendEventNotifications } from '../utils/email.js'

function safeCompare(a, b) {
    try {
        const aBuf = Buffer.from(a);
        const bBuf = Buffer.from(b);
        if (aBuf.length !== bBuf.length) return false;
        return timingSafeEqual(aBuf, bBuf);
    } catch {
        return false;
    }
}

export default async function handler(req, res) {
    const authHeader = req.headers['authorization'] || '';
    const expected = `Bearer ${process.env.CRON_SECRET}`;

    if (!safeCompare(authHeader, expected)) {
        return res.status(401).end('Unauthorized');
    }

    await removeExpiredEvents();

    res.status(200).end('Cron tasks completed successfully');
}

async function removeExpiredEvents() {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

    const query = `
        DELETE FROM events
        WHERE last_claimed < $1;
    `;
    const values = [twoHoursAgo];

    try {
        const result = await db.query(query, values);
        return { success: true, deletedCount: result.rowCount };
    } catch (err) {
        console.error('Database error during cron cleanup:', err);
        return { success: false, message: 'Database error occurred.' };
    }
}

import webpush from 'web-push';
import db from './db.js';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_CONTACT = process.env.VAPID_CONTACT || 'mailto:support@freeneu.com';
let isVapidConfigured = false;

function ensureVapid() {
    if (isVapidConfigured) return true;
    if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
        webpush.setVapidDetails(VAPID_CONTACT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
        isVapidConfigured = true;
        return true;
    } else {
        console.warn('VAPID keys not configured for push sender. Notifications will not work.');
        return false;
    }
}

function parseSubscription(raw) {
    if (typeof raw === 'string') {
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }
    return raw;
}

async function removeStaleSubscription(userId) {
    try {
        await db.query(
            `UPDATE users SET enabled = false, subscription = NULL WHERE user_id = $1`,
            [userId]
        );
    } catch (dbError) {
        console.error('Failed to remove stale subscription:', dbError);
    }
}

export async function sendPushToAll(payload) {
    if (!ensureVapid()) return;

    let subscribers = [];
    try {
        const result = await db.query(
            `SELECT user_id, subscription FROM users WHERE enabled = true AND subscription IS NOT NULL`
        );
        subscribers = result.rows;
    } catch (dbError) {
        console.error('Failed to fetch subscribers from DB:', dbError);
        return;
    }

    if (subscribers.length === 0) return;

    const sendPromises = subscribers.map(async (user) => {
        const subscription = parseSubscription(user.subscription);
        if (!subscription) {
            await removeStaleSubscription(user.user_id);
            return { userId: user.user_id, status: 'invalid' };
        }
        try {
            await webpush.sendNotification(subscription, JSON.stringify(payload));
            return { userId: user.user_id, status: 'success' };
        } catch (error) {
            if (error.statusCode === 410 || error.statusCode === 404) {
                await removeStaleSubscription(user.user_id);
                return { userId: user.user_id, status: 'stale' };
            } else {
                console.error('Failed to send push notification:', error.body || error.message);
                return { userId: user.user_id, status: 'failed' };
            }
        }
    });

    await Promise.all(sendPromises);
}

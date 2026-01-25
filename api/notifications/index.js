import db from '../../utils/db.js';
import webpush from 'web-push';
import { SubscriptionSchema } from '../../utils/schemas.js';
import { z } from 'zod';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_CONTACT = process.env.VAPID_CONTACT || 'mailto:no-reply@your-website.com';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(VAPID_CONTACT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
} else {
    console.warn('VAPID keys not configured. Push notifications will not work.');
}

export default async function handler(req, res) {
    try {
        switch (req.method) {
            case 'POST':
                return await handlePost(req, res);
            case 'DELETE':
                return await handleDelete(req, res);
            case 'GET':
                return await handleGet(req, res);
            default:
                res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
                return res.status(405).end(`Method ${req.method} Not Allowed`);
        }
    } catch (err) {
        console.error('Notifications API handler error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

async function handlePost(req, res) {
    const validation = SubscriptionSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: validation.error.format()
        });
    }

    const { userId, subscription, name, email } = validation.data;
    const response = await subscribePush(userId, subscription, name, email);
    return response.success ? res.status(200).json(response) : res.status(500).json(response);
}

async function handleDelete(req, res) {
    // Validate userId
    const userSchema = z.object({
        userId: z.string().min(1, 'User ID is required')
    });

    const validation = userSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: validation.error.format()
        });
    }

    const { userId } = validation.data;

    const response = await unsubscribePush(userId);
    return response.success ? res.status(200).json(response) : res.status(500).json(response);
}

async function handleGet(req, res) {
    if (req.query.vapid === 'public') {
        if (!VAPID_PUBLIC_KEY) {
            return res.status(500).json({ success: false, message: 'VAPID public key not configured.' });
        }
        return res.status(200).json({ publicKey: VAPID_PUBLIC_KEY });
    }
    res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
    return res.status(405).end(`Method GET Not Allowed for this route (unless for VAPID key)`);
}

async function subscribePush(userId, subscription, name, email) {
    // Upsert based on user_id
    const query = `
        INSERT INTO users (user_id, email, name, subscription, notifications, emails)
        VALUES ($1, $2, $3, $4, true, false)
            ON CONFLICT (user_id) DO UPDATE
                                       SET subscription = EXCLUDED.subscription,
                                       notifications = true,
                                       name = COALESCE(users.name, EXCLUDED.name),
                                       email = COALESCE(users.email, EXCLUDED.email)
                                       RETURNING *
    `;
    // If name/email are undefined, they will be inserted as NULL (which is fine)
    const values = [userId, email || null, name || null, JSON.stringify(subscription)];
    try {
        const result = await db.query(query, values);
        return { success: true, message: 'Push subscription saved', user: result.rows[0] };
    } catch (error) {
        console.error('Database error (subscribePush):', error);
        return { success: false, message: 'Database error occurred while saving push subscription' };
    }
}

async function unsubscribePush(userId) {
    const query = `
        UPDATE users 
        SET notifications = false
        WHERE user_id = $1
        RETURNING *
    `;
    const values = [userId];
    try {
        const result = await db.query(query, values);
        if (result.rowCount > 0) {
            return { success: true, message: 'User unsubscribed from push notifications' };
        } else {
            return { success: true, message: 'User not found.' }; // Considered success for idempotency often, but message says found.
        }
    } catch (error) {
        console.error('Database query error (unsubscribePush):', error);
        return { success: false, message: 'Database error occurred' };
    }
}
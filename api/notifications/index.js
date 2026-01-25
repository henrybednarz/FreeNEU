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

    const { email, subscription, name } = validation.data;
    const response = await subscribePush(email, subscription, name);
    return response.success ? res.status(200).json(response) : res.status(500).json(response);
}

async function handleDelete(req, res) {
    // Validate email
    const emailSchema = z.object({
        email: z.string().email('Invalid email address')
    });

    const validation = emailSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: validation.error.format()
        });
    }

    const { email } = validation.data;

    const response = await unsubscribePush(email);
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

async function subscribePush(email, subscription, name = null) {
    const query = `
        INSERT INTO users (email, name, subscription, notifications, emails)
        VALUES ($1, $2, $3, true, false)
            ON CONFLICT (email) DO UPDATE
                                       SET subscription = EXCLUDED.subscription,
                                       notifications = true,
                                       name = COALESCE(users.name, EXCLUDED.name)
                                       RETURNING *
    `;
    const values = [email, name, JSON.stringify(subscription)];
    try {
        const result = await db.query(query, values);
        return { success: true, message: 'Push subscription saved', user: result.rows[0] };
    } catch (error) {
        console.error('Database error (subscribePush):', error);
        return { success: false, message: 'Database error occurred while saving push subscription' };
    }
}

async function unsubscribePush(email) {
    const query = `
        UPDATE users 
        SET notifications = false
        WHERE email = $1
        RETURNING *
    `;
    const values = [email];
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
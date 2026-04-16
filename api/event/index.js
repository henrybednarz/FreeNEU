import db from '../../utils/db.js'
import { sendPushToAll } from '../../utils/push-notification.js'
import { EventSchema } from '../../utils/schemas.js'

const BASE_URL = process.env.BASE_URL;

export default async function handler(req, res) {
    try {
        if (req.method === 'GET') {
            const eventData = await getEvent()
            return res.status(200).json(eventData)
        } else if (req.method === 'POST') {
            // Validation
            const validation = EventSchema.safeParse(req.body);
            if (!validation.success) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: validation.error.format()
                });
            }

            const response = await postEvent(validation.data)

            if (response.success) {
                return res.status(201).json(response)
            } else {
                return res.status(500).json(response)
            }
        } else if (req.method === 'PUT') {
            // Authentication
            const authHeader = req.headers['authorization'];
            if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
                return res.status(401).json({ success: false, message: 'Unauthorized' });
            }

            const eventId = req.body.id
            if (!eventId) {
                return res.status(400).json({ success: false, message: 'Event ID is required.' })
            }
            const response = await updateLastClaimed(eventId)
            if (response.success) {
                return res.status(200).json(response)
            } else {
                return res.status(500).json(response)
            }
        } else if (req.method === 'DELETE') {
            // Authentication
            const authHeader = req.headers['authorization'];
            if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
                return res.status(401).json({ success: false, message: 'Unauthorized' });
            }

            const { id } = req.body
            if (!id) {
                return res.status(400).json({ success: false, message: 'Event ID is required.' })
            }
            const query = `DELETE
                           FROM events
                           WHERE id = $1`
            const values = [id]
            try {
                const result = await db.query(query, values)
                if (result.rowCount > 0) {
                    return res.status(200).json({ success: true, message: 'Event deleted successfully.' })
                } else {
                    return res.status(404).json({ success: false, message: 'Event not found.' })
                }
            } catch (error) {
                return res.status(500).json({ success: false, message: 'Database error occurred.' })
            }
        }

        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
        res.status(405).end(`Method ${req.method} Not Allowed`)
    } catch (err) {
        console.error('Handler error:', err)
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

async function getEvent() {
    const query = `SELECT * FROM events ORDER BY last_claimed DESC LIMIT 100`
    const { rows } = await db.query(query, [])
    return rows
}

async function postEvent(event) {
    const query = `
        INSERT INTO events (name, type, description, latitude, longitude, last_claimed, address)
        VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `
    const values = [
        event.name,
        event.type,
        event.description,
        event.latitude,
        event.longitude,
        event.last_claimed || null,
        event.address
    ]
    try {
        const result = await db.query(query, values)
        if (result.rowCount > 0) {
            const insertedEvent = result.rows[0]

            if (BASE_URL) {
                await sendPushToAll({
                    title: `Free ${event.type} Spotted!`,
                    body: `${event.name} at ${event.address}`,
                    data: {
                        eventId: insertedEvent.id,
                        url: BASE_URL
                    }
                })
            } else {
                console.warn('BASE_URL is not set; push notification URLs will be missing.')
                await sendPushToAll({
                    title: `Free ${event.type} Spotted!`,
                    body: `${event.name} at ${event.address}`,
                    data: { eventId: insertedEvent.id }
                })
            }

            return { success: true, message: 'Event saved successfully!', event: insertedEvent }
        } else {
            return { success: false, message: 'Failed to save event.' }
        }
    } catch (err) {
        console.error('Database error:', err)
        return { success: false, message: 'Database error occurred.' }
    }
}

async function updateLastClaimed(eventId) {
    const query = `
        UPDATE events
        SET last_claimed = NOW()
        WHERE id = $1`
    const values = [eventId]
    try {
        const result = await db.query(query, values)
        if (result.rowCount > 0) {
            return { success: true, message: 'Last claimed date updated successfully!' }
        } else {
            return { success: false, message: 'Event not found or failed to update.' }
        }
    } catch (err) {
        console.error('Database error:', err)
        return { success: false, message: 'Database error occurred.' }
    }
}

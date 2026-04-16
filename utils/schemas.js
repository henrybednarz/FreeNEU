import { z } from 'zod';

const EVENT_TYPES = ['Food', 'Drink', 'Item', 'Event', 'Other'];

export const EventSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    type: z.enum(EVENT_TYPES, { error: `Type must be one of: ${EVENT_TYPES.join(', ')}` }),
    description: z.string().optional(),
    latitude: z.number({ required_error: 'Latitude is required' }).min(-90).max(90),
    longitude: z.number({ required_error: 'Longitude is required' }).min(-180).max(180),
    address: z.string().min(1, 'Address is required'),
    last_claimed: z.string().datetime().optional().nullable(),
});

export const SubscriptionSchema = z.object({
    email: z.string().email('Invalid email address').optional(),
    name: z.string().optional(),
    userId: z.string().min(1, 'User ID is required'),
    subscription: z.object({
        endpoint: z.string().url(),
        keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
        }),
    }, { required_error: 'Subscription object is required' }),
});

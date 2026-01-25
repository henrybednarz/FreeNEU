import { z } from 'zod';

export const EventSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    type: z.string().min(1, 'Type is required'), // Could be an enum if types are known
    description: z.string().optional(),
    latitude: z.number({ required_error: 'Latitude is required' }),
    longitude: z.number({ required_error: 'Longitude is required' }),
    address: z.string().min(1, 'Address is required'),
    // last_claimed is typically handled by the server on creation, or updated separately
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

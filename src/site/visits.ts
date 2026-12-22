// Count page views with Vercel Web Analytics. It sets no cookies, and local work is not counted.
import { inject } from '@vercel/analytics';

if (import.meta.env.PROD) inject({ mode: 'production' });

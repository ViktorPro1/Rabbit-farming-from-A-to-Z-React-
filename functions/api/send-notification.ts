// Cloudflare Pages Function: /api/send-notification
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/send-notification.js';

export const onRequest = fromVercel(handler);

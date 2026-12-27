// Cloudflare Pages Function: /api/notify-subscription-cancelled
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/notify-subscription-cancelled.js';

export const onRequest = fromVercel(handler);

// Cloudflare Pages Function: /api/notify-subscription-activated
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/notify-subscription-activated.js';

export const onRequest = fromVercel(handler);

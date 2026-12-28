// Cloudflare Pages Function: /api/send-notification
// Додано: на Cloudflare web-push не працює, тому відправку замінено в push-setup.
import '../_lib/push-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/send-notification.js';

export const onRequest = fromVercel(handler);

// Cloudflare Pages Function: /api/daily-reminders
// Додано: на Cloudflare web-push не працює, тому відправку замінено в push-setup.
import '../_lib/push-setup.js';
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/daily-reminders.js';

export const onRequest = fromVercel(handler);

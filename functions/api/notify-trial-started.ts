// Cloudflare Pages Function: /api/notify-trial-started
// Додано 2026-12-28: обгортка для відправки листа про початок пробного періоду через mail-setup (cloudflare:sockets).
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/notify-trial-started.js';

export const onRequest = fromVercel(handler);

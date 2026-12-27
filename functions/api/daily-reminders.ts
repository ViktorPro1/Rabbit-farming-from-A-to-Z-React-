// Cloudflare Pages Function: /api/daily-reminders
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/daily-reminders.js';

export const onRequest = fromVercel(handler);

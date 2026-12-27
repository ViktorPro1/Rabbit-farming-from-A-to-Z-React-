// Cloudflare Pages Function: /api/send-email
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/send-email.js';

export const onRequest = fromVercel(handler);

// Cloudflare Pages Function: /api/welcome-email
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/welcome-email.js';

export const onRequest = fromVercel(handler);

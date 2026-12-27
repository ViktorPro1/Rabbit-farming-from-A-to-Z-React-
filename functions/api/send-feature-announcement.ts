// Cloudflare Pages Function: /api/send-feature-announcement
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/send-feature-announcement.js';

export const onRequest = fromVercel(handler);

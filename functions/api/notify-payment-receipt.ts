// Cloudflare Pages Function: /api/notify-payment-receipt
import '../_lib/mail-setup.js';
import { fromVercel } from '../_lib/vercel.js';
import handler from '../../api/notify-payment-receipt.js';

export const onRequest = fromVercel(handler);

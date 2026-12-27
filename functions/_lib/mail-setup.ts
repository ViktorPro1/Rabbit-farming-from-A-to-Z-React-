// Налаштування листів для Cloudflare: з'єднання з Gmail і вбудовані шаблони.
import { connect } from 'node:tls';
import nodemailer from 'nodemailer';
import { transporter } from '../../api/_lib/email.js';
import { registerTemplate } from '../../api/_lib/email-templates.js';
import t1 from '../../api/_lib/email-templates/lyst-anons_novogo_funktsionalu.html';
import t2 from '../../api/_lib/email-templates/lyst-deactivated_invite_code.html';
import t3 from '../../api/_lib/email-templates/lyst-kvytantsiya_pro_oplatu.html';
import t4 from '../../api/_lib/email-templates/lyst-limit-nablyzhennya.html';
import t5 from '../../api/_lib/email-templates/lyst-limit-perevyshcheno.html';
import t6 from '../../api/_lib/email-templates/lyst-nagaduvannya_pro_avtoprodovzhennya.html';
import t7 from '../../api/_lib/email-templates/lyst-nagaduvannya_z_kabinetu.html';
import t8 from '../../api/_lib/email-templates/lyst-nevdala_oplata.html';
import t9 from '../../api/_lib/email-templates/lyst-pidpyska_aktyvovana.html';
import t10 from '../../api/_lib/email-templates/lyst-pidpyska_skasovana.html';
import t11 from '../../api/_lib/email-templates/lyst-pidtverdzhennya_zminy_danykh.html';
import t12 from '../../api/_lib/email-templates/lyst-povernennya_pislya_skasuvannya.html';
import t13 from '../../api/_lib/email-templates/lyst-probnyi_period_rozpochato.html';
import t14 from '../../api/_lib/email-templates/lyst-probnyi_period_zaversheno_pidpyska.html';
import t15 from '../../api/_lib/email-templates/lyst-probnyi_period_zavershuyetsya_skoro.html';
import t16 from '../../api/_lib/email-templates/lyst-reaktyvatsiya_neaktyvnykh.html';
import t17 from '../../api/_lib/email-templates/lyst-skydannya_parolya.html';
import t18 from '../../api/_lib/email-templates/lyst-vidguk_pislya_probnogo.html';
import t19 from '../../api/_lib/email-templates/lyst-vitannya_pislya_reyestratsii.html';

registerTemplate('lyst-anons_novogo_funktsionalu.html', t1);
registerTemplate('lyst-deactivated_invite_code.html', t2);
registerTemplate('lyst-kvytantsiya_pro_oplatu.html', t3);
registerTemplate('lyst-limit-nablyzhennya.html', t4);
registerTemplate('lyst-limit-perevyshcheno.html', t5);
registerTemplate('lyst-nagaduvannya_pro_avtoprodovzhennya.html', t6);
registerTemplate('lyst-nagaduvannya_z_kabinetu.html', t7);
registerTemplate('lyst-nevdala_oplata.html', t8);
registerTemplate('lyst-pidpyska_aktyvovana.html', t9);
registerTemplate('lyst-pidpyska_skasovana.html', t10);
registerTemplate('lyst-pidtverdzhennya_zminy_danykh.html', t11);
registerTemplate('lyst-povernennya_pislya_skasuvannya.html', t12);
registerTemplate('lyst-probnyi_period_rozpochato.html', t13);
registerTemplate('lyst-probnyi_period_zaversheno_pidpyska.html', t14);
registerTemplate('lyst-probnyi_period_zavershuyetsya_skoro.html', t15);
registerTemplate('lyst-reaktyvatsiya_neaktyvnykh.html', t16);
registerTemplate('lyst-skydannya_parolya.html', t17);
registerTemplate('lyst-vidguk_pislya_probnogo.html', t18);
registerTemplate('lyst-vitannya_pislya_reyestratsii.html', t19);

// Cloudflare не дозволяє з'єднуватися з Gmail за IP-адресою, тому відкриваємо з'єднання за іменем сервера.
// Це той самий спосіб, з яким лист уже доходив із Cloudflare.
const gmail = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
    getSocket(_options, callback) {
        const socket = connect({ host: 'smtp.gmail.com', port: 465, servername: 'smtp.gmail.com' });
        const onError = (err: Error) => callback(err, false);
        socket.once('error', onError);
        socket.once('secureConnect', () => {
            socket.removeListener('error', onError);
            callback(null, { connection: socket, secured: true });
        });
    },
});

// Листи з api/_lib надсилаються через це з'єднання.
// Таймер не дає Cloudflare обірвати функцію, поки вона чекає на Gmail.
transporter.sendMail = (async (mail: Parameters<typeof gmail.sendMail>[0]) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            gmail.sendMail(mail),
            new Promise<never>((_resolve, reject) => {
                timer = setTimeout(() => reject(new Error('Gmail не відповів за 20 секунд')), 20000);
            }),
        ]);
    } finally {
        clearTimeout(timer);
    }
}) as typeof transporter.sendMail;

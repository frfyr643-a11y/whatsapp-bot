const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({ auth: state, printQRInTerminal: false });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            console.log('=== SCAN THIS QR ===');
            qrcode.generate(qr, { small: true });
        }
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed, reconnecting:', shouldReconnect);
            if (shouldReconnect) start();
        } else if (connection === 'open') {
            console.log('BOT CONNECTED ✅');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const from = msg.key.remoteJid;
        console.log('Received:', text);

        let reply = null;
        const t = text.toLowerCase().trim();
        if (t === 'سلام' || t === 'salam' || t === 'hi' || t === 'hello') reply = 'وعليكم السلام 👑 مرحبا بيك! كتب *مساعدة* باش تشوف شنو كنعرف ندير.';
        else if (t === 'مساعدة' || t === 'help') reply = 'الأوامر:\n- سلام\n- مساعدة\n- شكون نتا\n- الساعة';
        else if (t === 'شكون نتا') reply = 'أنا بوت واتساب ديال محمد 👑';
        else if (t === 'الساعة') reply = 'دابا الساعة: ' + new Date().toLocaleString('ar-MA');

        if (reply) await sock.sendMessage(from, { text: reply });
    });
}
start();

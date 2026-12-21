const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
async function start() {
const { state, saveCreds } = await useMultiFileAuthState('auth');
const sock = makeWASocket({ auth: state, printQRInTerminal: false });
sock.ev.on('creds.update', saveCreds);
if (!sock.authState.creds.registered) {
setTimeout(async () => {
try {
const code = await sock.requestPairingCode('212784298068');
console.log('PAIRING CODE: ' + code);
} catch (e) { console.log('Pairing error', e); }
}, 3000);
}
sock.ev.on('connection.update', (update) => {
const { connection, lastDisconnect } = update;
if (connection === 'close') {
const shouldReconnect = (lastDisconnect?.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
if (shouldReconnect) start();
} else if (connection === 'open') {
console.log('BOT CONNECTED');
}
});
sock.ev.on('messages.upsert', async ({ messages }) => {
const msg = messages[0];
if (!msg.message || msg.key.fromMe) return;
const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
const from = msg.key.remoteJid;
const t = text.toLowerCase().trim();
let reply = null;
if (t === 'سلام' || t === 'salam' || t === 'hi') reply = 'وعليكم السلام مرحبا بيك! كتب مساعدة';
else if (t === 'مساعدة' || t === 'help') reply = 'الاوامر: سلام - مساعدة - شكون نتا - الساعة';
else if (t === 'شكون نتا') reply = 'انا بوت واتساب ديال محمد';
else if (t === 'الساعة') reply = 'دابا: ' + new Date().toLocaleString('ar-MA');
if (reply) await sock.sendMessage(from, { text: reply });
});
}
start();

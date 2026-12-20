const { Client, LocalAuth } = require('whatsapp-web.js');
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] },
    pairingCode: true
});
client.on('pairing-code', (code) => {
    console.log('الكود ديالك هو:', code);
});
client.on('ready', () => {
    console.log('البوت خدام 24/24!');
});
client.on('message', async (msg) => {
    const text = msg.body.toLowerCase();
    if (text.includes('سلام') || text.includes('salam')) {
        msg.reply('وعليكم السلام، لاباس؟ شنو بغيتي؟');
    } else if (text.includes('ثمن')) {
        msg.reply('الثمن هو 499 درهم، واش بغيتي تكوموندي؟');
    }
});
client.initialize();

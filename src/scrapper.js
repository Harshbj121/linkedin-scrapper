const puppeteer = require('puppeteer');
require('dotenv').config();

module.exports = async () => {
    const browser = await puppeteer.launch({
        // headless: "new",
        headless: false,
        args: ['--no-sandbox']
    });

    const page = await browser.newPage();

    await page.setCookie(
        { name: 'li_at', value: process.env.LI_AT, domain: '.linkedin.com' },
        { name: 'JSESSIONID', value: process.env.JSESSIONID, domain: '.linkedin.com' }
    );

    return { browser, page };
};

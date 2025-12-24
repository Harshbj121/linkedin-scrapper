const getBrowser = require('./scrapper');
const BASE_COMPANY_URL = 'https://www.linkedin.com/company/';

module.exports = async function scrapeCompany(companyName) {
    try {
        const { browser, page } = await getBrowser();
        const url = `${BASE_COMPANY_URL}${companyName}/people/`;
        console.log("Opening company page:", url);
        await page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: 0
        });
        if (page.url().includes('login')) {
            await browser.close();
            return { success: false, message: 'Authentication failed' };
        }
        for (let i = 0; i < 6; i++) {
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            //   await new Promise(r => setTimeout(r, 2500));
        }
        const employees = await page.evaluate(() => {
            const cards = document.querySelectorAll(
                'li.org-people-profile-card__profile-card-spacing'
            );
            return Array.from(cards).slice(0, 10).map(card => {
                const name =
                    card.querySelector('.lt-line-clamp--single-line')?.innerText.trim() || null;
                const headline =
                    card.querySelector('.artdeco-entity-lockup__subtitle div')?.innerText?.trim() || null;
                const currentTitle =
                    card.querySelector('.lt-line-clamp--multi-line')?.innerText.trim() || null;
                const profileUrl =
                    card.querySelector('a[href*="/in/"]')?.href || null;
                const followers =
                    card.querySelector('.t-black--light.t-12')?.innerText.trim() || null;
                const openToWork =
                    currentTitle?.toLowerCase().includes('open to work') || false;
                const hasProfileImage = (() => {
                    const img = card.querySelector('img');
                    if (!img) return false;
                    return !img.src.includes('ghost');
                })();
                return {
                    name,
                    profileUrl,
                    headline,
                    openToWork,
                    followers,
                    hasProfileImage
                };
            });
        });
        await browser.close();
        return {
            success: true,
            count: employees.length,
            employees
        };
    } catch (err) {
        console.error("Error scraping company data:", err);
        return {
            success: false,
            message: "Company scraping failed"
        };
    }
};

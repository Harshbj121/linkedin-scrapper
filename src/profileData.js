const getBrowser = require('./scrapper');
const profileBaseUrl = 'https://www.linkedin.com/in/';

module.exports = async function scrapeProfile(userName) {
    let browser;

    try {
        const { browser: br, page } = await getBrowser();
        browser = br;

        console.log("Opening profile:", userName);

        await page.goto(`${profileBaseUrl}${userName}`, {
            waitUntil: 'domcontentloaded',
            timeout: 0
        });

        await new Promise(resolve => setTimeout(resolve, 3000));

        if (page.url().includes('login')) {
            await browser.close();
            return { success: false, message: 'Authentication failed' };
        }

        await page.evaluate(async () => {
            for (let i = 0; i < 10; i++) {
                window.scrollBy(0, window.innerHeight);
                await new Promise(r => setTimeout(r, 800));
            }
        });

        const profile = await page.evaluate(() => {
            const text = el => el?.innerText?.trim() || null;

            const name = text(document.querySelector('h1'));
            const headline = text(
                document.querySelector('div.text-body-medium.break-words')
            );
            const pronouns = text(
                document.querySelector('span.text-body-small.v-align-middle')
            );
            const location = text(
                document.querySelector('div.WToohVULxTQFyehTcCEwdpgKohsAoowefjc span.inline')
            );

            const website =
                document.querySelector('section.pv-top-card--website a')?.href || null;

            const profileImage =
                document.querySelector(
                    'img.pv-top-card-profile-picture__image--show'
                )?.src || null;

            let connections = null;
            const connEl = Array.from(
                document.querySelectorAll('li.text-body-small')
            ).find(li =>
                li.innerText.toLowerCase().includes('connections')
            );

            if (connEl) {
                const bold = connEl.querySelector('span.t-bold');
                connections = bold ? bold.innerText.trim() : connEl.innerText.trim();
            }

            const currentCompany = text(
                document.querySelector(
                    'button[aria-label^="Current company"] div.inline-show-more-text--is-collapsed'
                )
            );

            const educationTopCard = text(
                document.querySelector(
                    'button[aria-label^="Education"] div.inline-show-more-text--is-collapsed'
                )
            );
            const experienceAnchor = document.querySelector('#experience');
            let experiences = [];
            if (experienceAnchor) {
                const experienceSection = experienceAnchor.closest('section');
                if (experienceSection) {
                    const experienceList = experienceSection.querySelector(':scope > div ul');
                    if (experienceList) {
                        const items = experienceList.querySelectorAll(':scope > li');
                        items.forEach(item => {
                            const title =
                                item.querySelector('div.hoverable-link-text span[aria-hidden="true"]')
                                    ?.innerText.trim() || null;
                            const companyText =
                                item.querySelector('span.t-14.t-normal span[aria-hidden="true"]')
                                    ?.innerText.trim() || null;
                            const dateRange =
                                item.querySelector('.pvs-entity__caption-wrapper')
                                    ?.innerText.trim() || null;
                            const location =
                                item.querySelector('span.t-14.t-normal.t-black--light span[aria-hidden="true"]')
                                    ?.innerText.trim() || null;
                            const description =
                                item.querySelector('.inline-show-more-text span[aria-hidden="true"]')
                                    ?.innerText.trim() || null;
                            if (title) {
                                experiences.push({
                                    title,
                                    company: companyText,
                                    dateRange,
                                    location,
                                    description
                                });
                            }
                        });
                    }
                }
            }

            const skills = [];
            const skillSection = document.querySelector('section[id^="skills"]');

            if (skillSection) {
                skillSection.querySelectorAll('span.mr1').forEach(s => {
                    skills.push(s.innerText.trim());
                });
            }

            return {
                name,
                headline,
                pronouns,
                location,
                website,
                connections,
                profileImage,
                currentCompany,
                educationTopCard,
                experiences,
                skills
            };
        });

        console.log("✅ Profile scraped successfully");
        await browser.close();

        return {
            success: true,
            profile
        };

    } catch (err) {
        if (browser) await browser.close();
        console.error("Error scraping profile:", err);

        return {
            success: false,
            message: "Profile scraping failed"
        };
    }
};

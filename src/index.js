const express = require('express');
const scrapeCompany = require('./companyData');
const scrapeProfile = require('./profileData');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3004;

const limiter = rateLimit({
    windowMs: 60* 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
});
app.use(limiter);
app.get('/company', async (req, res) => {
    console.log(req.query.name);
    try {
        const data = await scrapeCompany(req.query.name);
        res.json(data);
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

app.get('/profile', async (req, res) => {
    console.log(req.query.name);
    try {
        const data = await scrapeProfile(req.query.name);
        res.json(data);
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
app.get('/', (req, res) => {
    res.send('Welcome to the LinkedIn Scraper API');
});
// app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });
module.exports = app;

const express = require('express');
const app = express();
const cors = require('cors');
const limiter = require('./limiter');
const scrapeCompany = require('./companyData');
const scrapeProfile = require('./profileData');
const PORT = process.env.PORT || 3004;
require('dotenv').config();



app.use(limiter);
app.use(cors());
app.use(express.json());

app.get('/company', async (req, res) => {
    const { name } = req.query;
    if (!name) {
        return res.status(400).json({
            message: 'Company name is required'
        });
    }
    try {
        const data = await scrapeCompany(name);
        res.json(data);
    } catch (e) {
        res.status(500).json({message: e.message });
    }
});

app.get('/profile', async (req, res) => {
    const { name } = req.query;
    if (!name) {
        return res.status(400).json({
            message: 'User_name is required'
        });
    }
    try {
        const data = await scrapeProfile(name);
        res.json(data);
    } catch (e) {
        res.status(500).json({message: e.message });
    }
});
app.get('/', (req, res) => {
    res.send('Welcome to the LinkedIn Scraper API');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

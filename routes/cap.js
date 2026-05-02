'use strict';
const router = require('express').Router();
const axios  = require('axios');
const { requireApiKey } = require('../middleware/auth');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// GET /api/cap/screenshot/:uid/:cookies
router.get('/screenshot/:uid/:cookies', requireApiKey, async (req, res) => {
  const { uid, cookies } = req.params;
  try {
    const r = await axios.get(`https://www.facebook.com/${uid}/`, {
      headers: {
        'user-agent': UA,
        'accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': decodeURIComponent(cookies),
      },
      timeout: 20000,
      validateStatus: () => true,
    });
    res.set('content-type', 'text/html').send(r.data);
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
});

module.exports = router;

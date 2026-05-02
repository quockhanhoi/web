'use strict';
const router = require('express').Router();
const axios  = require('axios');
const { requireApiKey } = require('../middleware/auth');

function splitText(text, max = 180) {
  const words = text.replace(/\s+/g,' ').trim().split(' ');
  const chunks = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur+' '+w : w;
    if (Buffer.byteLength(t,'utf8') > max) { if (cur) chunks.push(cur); cur = w; }
    else cur = t;
  }
  if (cur) chunks.push(cur);
  return chunks;
}

async function tts(text) {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=vi&client=tw-ob`;
  for (let i=0; i<2; i++) {
    try {
      const r = await axios.get(url, {
        responseType: 'arraybuffer', timeout: 15000,
        headers: { 'User-Agent':'Mozilla/5.0', Referer:'https://translate.google.com/' },
      });
      if (r.data?.byteLength > 500) return r.data;
    } catch {}
  }
  return null;
}

// POST /api/voice/tts
router.post('/tts', requireApiKey, async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ status:false, message:'Thiếu text' });
  try {
    res.setHeader('Content-Type','audio/mpeg');
    for (const chunk of splitText(text,180)) {
      const buf = await tts(chunk);
      if (buf) res.write(Buffer.from(buf));
    }
    res.end();
  } catch (e) { res.status(500).json({ status:false, message:e.message }); }
});

module.exports = router;

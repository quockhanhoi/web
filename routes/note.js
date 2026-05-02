'use strict';
const router = require('express').Router();
const fs     = require('fs');
const path   = require('path');
const { v4: uuidv4 } = require('uuid');
const { requireApiKey } = require('../middleware/auth');

const DIR = path.join(__dirname, '..', 'data', 'notes');
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

// GET /api/note/:uuid
router.get('/:uuid', requireApiKey, (req, res) => {
  const file = path.join(DIR, `${req.params.uuid}.txt`);
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const raw  = req.query.raw === 'true' || !/^Mozilla/.test(req.headers['user-agent'] || '');
  raw ? res.set('content-type','text/plain').end(text)
      : res.json({ status:true, uuid:req.params.uuid, content:text });
});

// POST /api/note/create
router.post('/create', requireApiKey, (req, res) => {
  const uuid = uuidv4();
  fs.writeFileSync(path.join(DIR, `${uuid}.txt`), req.body.content || '', 'utf8');
  res.json({ status:true, uuid });
});

// PUT /api/note/:uuid  (raw body)
router.put('/:uuid', requireApiKey, (req, res) => {
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    fs.writeFileSync(path.join(DIR, `${req.params.uuid}.txt`), Buffer.concat(chunks));
    res.json({ status:true, uuid:req.params.uuid });
  });
});

// DELETE /api/note/:uuid
router.delete('/:uuid', requireApiKey, (req, res) => {
  const file = path.join(DIR, `${req.params.uuid}.txt`);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  res.json({ status:true });
});

module.exports = router;

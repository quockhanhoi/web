'use strict';
const router = require('express').Router();
const store  = require('../store');
const { requireAdmin, requireLogin, isKeyValid } = require('../middleware/auth');

function genNXID() { return 'nx' + Math.random().toString(36).slice(2,8).toUpperCase(); }
function genKeyVal() { const s=()=>Math.random().toString(36).slice(2,7).toUpperCase(); return `API_KEY-Qziyt-${s()}-${s()}-${s()}`; }
function safe(u) { const {password,...r}=u; return r; }

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, password, activationKey } = req.body;
  if (!name || !password) return res.status(400).json({ status:false, message:'Thiếu name hoặc password' });
  if (password.length < 6) return res.status(400).json({ status:false, message:'Mật khẩu phải ≥ 6 ký tự' });
  const id = genNXID();
  const user = { id, name, password: Buffer.from(password).toString('base64'), createdAt: new Date().toISOString(), apiKeys: [] };
  if (activationKey) {
    const k = store.keys.get(activationKey);
    if (!k)           return res.status(400).json({ status:false, message:'Key không tồn tại' });
    if (k.usedBy)     return res.status(400).json({ status:false, message:'Key đã được sử dụng' });
    if (!isKeyValid(k)) return res.status(400).json({ status:false, message:'Key đã hết hạn' });
    k.usedBy = id; k.usedAt = new Date().toISOString();
    user.apiKeys.push(activationKey);
  }
  store.users.set(id, user);
  res.json({ status:true, id, user: safe(user) });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { id, password } = req.body;
  if (!id || !password) return res.status(400).json({ status:false, message:'Thiếu id hoặc password' });
  const user = store.users.get(id);
  if (!user || user.password !== Buffer.from(password).toString('base64'))
    return res.status(401).json({ status:false, message:'Sai thông tin đăng nhập' });
  res.json({ status:true, user: safe(user), isAdmin: store.admins.has(id) });
});

// GET /api/auth/me
router.get('/me', requireLogin, (req, res) => {
  const user = store.users.get(req.user.id);
  const myKeys = user.apiKeys.map(kv => {
    const k = store.keys.get(kv) || { value:kv };
    return { value:kv, expiresAt: k.expiresAt||null, valid: isKeyValid(k), note: k.note||'' };
  });
  res.json({ status:true, user: safe(user), isAdmin: store.admins.has(req.user.id), myKeys });
});

// POST /api/auth/activate
router.post('/activate', requireLogin, (req, res) => {
  const { keyValue } = req.body;
  if (!keyValue) return res.status(400).json({ status:false, message:'Thiếu keyValue' });
  const k = store.keys.get(keyValue);
  if (!k)           return res.status(400).json({ status:false, message:'Key không tồn tại' });
  if (k.usedBy)     return res.status(400).json({ status:false, message:'Key đã được sử dụng' });
  if (!isKeyValid(k)) return res.status(400).json({ status:false, message:'Key đã hết hạn' });
  k.usedBy = req.user.id; k.usedAt = new Date().toISOString();
  const user = store.users.get(req.user.id);
  if (!user.apiKeys.includes(keyValue)) user.apiKeys.push(keyValue);
  res.json({ status:true, message:'Kích hoạt thành công' });
});

// POST /api/auth/keys/generate  [admin]
router.post('/keys/generate', requireAdmin, (req, res) => {
  const { days=0, hours=24, mins=0, count=1, note='' } = req.body;
  const ms = (days*86400 + hours*3600 + mins*60)*1000;
  const expiresAt = ms > 0 ? new Date(Date.now()+ms).toISOString() : null;
  const n = Math.min(Math.max(1, Number(count)), 200);
  const created = [];
  for (let i=0; i<n; i++) {
    const k = { value:genKeyVal(), createdAt:new Date().toISOString(), expiresAt, note, usedBy:null, usedAt:null, createdBy:req.user.id };
    store.keys.set(k.value, k); created.push(k);
  }
  res.json({ status:true, keys:created });
});

// GET /api/auth/keys/all  [admin]
router.get('/keys/all', requireAdmin, (_req, res) =>
  res.json({ status:true, keys:[...store.keys.values()].reverse() })
);

// DELETE /api/auth/keys/:v  [admin]
router.delete('/keys/:v', requireAdmin, (req, res) => {
  store.keys.delete(req.params.v);
  res.json({ status:true });
});

// GET /api/auth/users/all  [admin]
router.get('/users/all', requireAdmin, (_req, res) =>
  res.json({ status:true, users:[...store.users.values()].map(safe), admins:[...store.admins] })
);

// DELETE /api/auth/users/:id  [admin]
router.delete('/users/:id', requireAdmin, (req, res) => {
  if (req.params.id === 'admin') return res.status(400).json({ status:false, message:'Không thể xoá admin gốc' });
  store.users.delete(req.params.id); store.admins.delete(req.params.id);
  res.json({ status:true });
});

// POST /api/auth/admins/add  [admin]
router.post('/admins/add', requireAdmin, (req, res) => {
  const { id } = req.body;
  if (!id || !store.users.has(id)) return res.status(400).json({ status:false, message:'User không tồn tại' });
  store.admins.add(id);
  res.json({ status:true, admins:[...store.admins] });
});

// DELETE /api/auth/admins/:id  [admin]
router.delete('/admins/:id', requireAdmin, (req, res) => {
  if (req.params.id === 'admin') return res.status(400).json({ status:false, message:'Không thể xoá admin gốc' });
  store.admins.delete(req.params.id);
  res.json({ status:true });
});

module.exports = router;

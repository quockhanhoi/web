'use strict';
const store = require('../store');

function isKeyValid(k) {
  if (!k) return false;
  if (!k.expiresAt) return true;
  return new Date(k.expiresAt) > new Date();
}

function requireApiKey(req, res, next) {
  const key = req.query.api_key || req.body?.api_key || req.headers['x-api-key'];
  if (!key) return res.status(401).json({ status: false, message: 'Thiếu api_key' });
  const k = store.keys.get(key);
  if (!k)             return res.status(401).json({ status: false, message: 'API key không tồn tại' });
  if (!k.usedBy)      return res.status(401).json({ status: false, message: 'API key chưa kích hoạt' });
  if (!isKeyValid(k)) return res.status(401).json({ status: false, message: 'API key hết hạn' });
  req.apiKey = k;
  next();
}

function requireLogin(req, res, next) {
  const auth = req.headers['x-nx-auth'];
  if (!auth) return res.status(401).json({ status: false, message: 'Cần đăng nhập' });
  try {
    const decoded = Buffer.from(auth, 'base64').toString();
    const colonIdx = decoded.indexOf(':');
    const id = decoded.slice(0, colonIdx);
    const pw = decoded.slice(colonIdx + 1);
    const user = store.users.get(id);
    if (!user || user.password !== Buffer.from(pw).toString('base64'))
      return res.status(401).json({ status: false, message: 'Sai thông tin đăng nhập' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ status: false, message: 'Auth header không hợp lệ' });
  }
}

function requireAdmin(req, res, next) {
  requireLogin(req, res, () => {
    if (!store.admins.has(req.user.id))
      return res.status(403).json({ status: false, message: 'Không có quyền admin' });
    next();
  });
}

module.exports = { requireApiKey, requireLogin, requireAdmin, isKeyValid };

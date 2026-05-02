'use strict';

const store = {
  users:  new Map(),
  keys:   new Map(),
  admins: new Set(['admin']),
};

store.users.set('admin', {
  id:        'admin',
  name:      'Administrator',
  password:  Buffer.from('admin123').toString('base64'),
  createdAt: new Date().toISOString(),
  apiKeys:   [],
});

module.exports = store;

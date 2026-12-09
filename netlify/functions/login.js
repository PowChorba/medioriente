const { getStore } = require('@netlify/blobs');
const { createToken } = require('./_auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: '' };

  let body;
  try { body = JSON.parse(event.body || '{}'); }
  catch { return respond(400, { error: 'JSON inválido' }); }

  const { username, password } = body;

  // Contraseña: primero Blobs (si fue cambiada desde el panel), sino variable de entorno
  const store = getStore('config');
  const storedPass = await store.get('admin-password').catch(() => null);
  const validPass = storedPass || process.env.ADMIN_PASSWORD || 'medioriente';
  const validUser = process.env.ADMIN_USERNAME || 'admin';

  if (username === validUser && password === validPass) {
    return respond(200, { success: true, token: createToken(username) });
  }

  return respond(401, { success: false, error: 'Usuario o contraseña incorrectos' });
};

function respond(status, data) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  };
}

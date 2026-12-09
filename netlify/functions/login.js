const { createToken } = require('./_auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: '' };

  let body;
  try { body = JSON.parse(event.body || '{}'); }
  catch { return respond(400, { error: 'JSON inválido' }); }

  const { username, password } = body;

  // Intentamos leer contraseña cambiada desde el panel; si Blobs falla usamos env var
  let storedPass = null;
  try {
    const { getStore } = require('@netlify/blobs');
    const store = getStore('config');
    storedPass = await store.get('admin-password').catch(() => null);
  } catch {
    // Blobs no disponible, se usa env var
  }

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

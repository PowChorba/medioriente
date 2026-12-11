const { getToken, verifyToken } = require('./_auth');
const { getConfiguredStore } = require('./_store');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: '' };

  if (!verifyToken(getToken(event))) {
    return respond(401, { error: 'No autorizado' });
  }

  let body;
  try { body = JSON.parse(event.body || '{}'); }
  catch { return respond(400, { error: 'JSON inválido' }); }

  const { newPassword } = body;
  if (!newPassword || newPassword.length < 4) {
    return respond(400, { error: 'La contraseña debe tener al menos 4 caracteres' });
  }

  try {
    const store = getConfiguredStore('config');
    await store.set('admin-password', newPassword);
    return respond(200, { success: true });
  } catch (err) {
    return respond(500, { error: 'No se pudo guardar: ' + (err.message || String(err)) });
  }
};

function respond(status, data) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  };
}

const { getStore } = require('@netlify/blobs');
const { getToken, verifyToken } = require('./_auth');

const DEFAULT_PRICES = require('../../data/prices.json');

exports.handler = async (event) => {
  // GET — público, retorna los precios actuales
  if (event.httpMethod === 'GET') {
    const store = getStore('prices');
    const data = await store.get('menu', { type: 'json' }).catch(() => null);
    return respond(200, data || DEFAULT_PRICES);
  }

  // PUT — requiere autenticación
  if (event.httpMethod === 'PUT') {
    if (!verifyToken(getToken(event))) {
      return respond(401, { error: 'No autorizado' });
    }
    let data;
    try { data = JSON.parse(event.body || '{}'); }
    catch { return respond(400, { error: 'JSON inválido' }); }

    if (!data || !Array.isArray(data.categories)) {
      return respond(400, { error: 'Formato inválido' });
    }

    const store = getStore('prices');
    await store.set('menu', JSON.stringify(data));
    return respond(200, { success: true });
  }

  return { statusCode: 405, body: '' };
};

function respond(status, data) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  };
}

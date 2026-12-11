const { getToken, verifyToken } = require('./_auth');

// Cargamos los precios default con fallback por si el path falla en el bundle
let DEFAULT_PRICES;
try {
  DEFAULT_PRICES = require('../../data/prices.json');
} catch {
  DEFAULT_PRICES = { categories: [] };
}

exports.handler = async (event) => {
  // GET — público, retorna los precios actuales
  if (event.httpMethod === 'GET') {
    // Intentamos leer de Blobs; si falla por cualquier motivo usamos los precios default
    try {
      const { getStore } = require('@netlify/blobs');
      const store = getStore('prices');
      const data = await store.get('menu', { type: 'json' });
      return respond(200, data || DEFAULT_PRICES);
    } catch {
      return respond(200, DEFAULT_PRICES);
    }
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

    try {
      const { getStore } = require('@netlify/blobs');
      const store = getStore('prices');
      await store.set('menu', JSON.stringify(data));
      return respond(200, { success: true });
    } catch (err) {
      return respond(500, { error: 'Error al guardar: ' + (err.message || String(err)) });
    }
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

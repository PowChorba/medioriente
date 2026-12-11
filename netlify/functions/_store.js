// Helper para obtener un Blobs store con configuración explícita.
// Netlify no inyecta el contexto automáticamente cuando la función
// se invoca a través de un redirect, por lo que se pasan siteID y token manualmente.
function getConfiguredStore(name) {
  const { getStore } = require('@netlify/blobs');

  // Si Netlify inyectó el contexto automático, lo usamos directamente
  if (process.env.NETLIFY_BLOBS_CONTEXT) {
    return getStore(name);
  }

  // Fallback: configuración manual con token de acceso personal
  return getStore({
    name,
    siteID: process.env.SITE_ID,
    token: process.env.NETLIFY_TOKEN
  });
}

module.exports = { getConfiguredStore };

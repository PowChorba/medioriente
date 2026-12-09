const { getToken, verifyToken } = require('./_auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return { statusCode: 405, body: '' };
  const valid = verifyToken(getToken(event));
  return {
    statusCode: valid ? 200 : 401,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ valid })
  };
};

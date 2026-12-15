// Contador de personas que entran a la web (guardado en Upstash Redis).
// POST {"accion":"nueva"}  -> suma 1 (la web lo llama una sola vez por dispositivo)
// POST {"clave":"..."}     -> devuelve {personas} si la clave coincide con CLAVE_VISITAS
const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = cmd => fetch(`${URL_DB}/${cmd}`, {headers: {Authorization: `Bearer ${TOKEN}`}}).then(r => r.json());

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error: 'Usa POST'});
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  try {
    if (body.accion === 'nueva') { await redis('incr/navidedica:personas'); return res.status(204).end(); }
    if (!process.env.CLAVE_VISITAS || String(body.clave) !== process.env.CLAVE_VISITAS) return res.status(401).json({error: 'Contraseña incorrecta'});
    const {result} = await redis('get/navidedica:personas');
    return res.json({personas: +result || 0});
  } catch (e) {
    return res.status(500).json({error: 'No se pudo leer el contador'});
  }
};

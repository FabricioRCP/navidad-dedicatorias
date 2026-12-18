// Contador de personas que entran a la web (guardado en Upstash Redis).
// POST {"accion":"nueva"}  -> suma 1 (la web lo llama una sola vez por dispositivo)
// POST {"clave":"..."}     -> si coincide con CLAVE_VISITAS: personas, intentos fallidos y la flag (FLAG_VISITAS)
// Anti fuerza bruta: 5 intentos fallidos por IP cada 15 min. Las IPs se borran solas a los 15 min.
const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = (...cmd) => fetch(`${URL_DB}/${cmd.map(encodeURIComponent).join('/')}`, {headers: {Authorization: `Bearer ${TOKEN}`}}).then(r => r.json()).then(r => r.result);
const MAX = 5, VENTANA = 900;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error: 'Usa POST'});
  let body = req.body || {};
  if (typeof body === 'string') try { body = JSON.parse(body || '{}'); } catch (e) { body = {}; }
  try {
    if (body.accion === 'nueva') { await redis('incr', 'navidedica:personas'); return res.status(204).end(); }

    const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
    const kIp = 'navidedica:fallos:' + ip;
    if (+(await redis('get', kIp)) >= MAX) return res.status(429).json({error: 'Demasiados intentos. Espera 15 minutos.'});

    if (!process.env.CLAVE_VISITAS || String(body.clave) !== process.env.CLAVE_VISITAS) {
      await redis('incr', kIp); await redis('expire', kIp, VENTANA);          // 🚩 registro de intentos
      await redis('incr', 'navidedica:fallos'); await redis('set', 'navidedica:ultimo_fallo', new Date().toISOString());
      return res.status(401).json({error: 'Contraseña incorrecta'});
    }
    const [personas, fallos, ultimo] = await Promise.all(['navidedica:personas', 'navidedica:fallos', 'navidedica:ultimo_fallo'].map(k => redis('get', k)));
    return res.json({personas: +personas || 0, fallos: +fallos || 0, ultimoFallo: ultimo || null, flag: process.env.FLAG_VISITAS || null});
  } catch (e) {
    return res.status(500).json({error: 'No se pudo leer el contador'});
  }
};

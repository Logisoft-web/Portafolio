// Servidor webhook para auto-deploy desde GitHub
// Escucha en un puerto separado para no mezclar con el portafolio
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');
require('dotenv').config();

const SECRET = process.env.WEBHOOK_SECRET;
const PORT   = process.env.WEBHOOK_PORT || 9000;

http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/deploy') {
    res.writeHead(404);
    return res.end();
  }

  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    // Verificar firma de GitHub
    const sig = req.headers['x-hub-signature-256'];
    const expected = 'sha256=' + crypto
      .createHmac('sha256', SECRET)
      .update(body)
      .digest('hex');

    if (sig !== expected) {
      console.warn('Webhook: firma inválida');
      res.writeHead(401);
      return res.end('Unauthorized');
    }

    const payload = JSON.parse(body);
    // Solo reaccionar a push en main
    if (payload.ref !== 'refs/heads/main') {
      res.writeHead(200);
      return res.end('Ignored');
    }

    console.log('Deploy iniciado...');
    exec(
      'cd /var/www/portafolio && git pull origin main && pm2 restart portafolio',
      (err, stdout, stderr) => {
        if (err) {
          console.error('Error en deploy:', stderr);
        } else {
          console.log('Deploy exitoso:', stdout);
        }
      }
    );

    res.writeHead(200);
    res.end('OK');
  });
}).listen(PORT, () => console.log(`Webhook escuchando en puerto ${PORT}`));

const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Transporter OCI Email Delivery
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// POST /contacto — recibe el formulario
app.post('/contacto', async (req, res) => {
  const { nombre, email, tipo, idea } = req.body;

  if (!nombre || !email || !idea) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  try {
    await transporter.sendMail({
      from: `"LogiSoft-Web" <${process.env.SMTP_FROM}>`,
      to: process.env.MAIL_TO,
      subject: `Nuevo contacto: ${tipo || 'Sin tipo'}`,
      html: `
        <h2>Nuevo mensaje desde logisoft-web.com</h2>
        <p><strong>Nombre:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Tipo de proyecto:</strong> ${tipo}</p>
        <p><strong>Idea:</strong></p>
        <p>${idea}</p>
      `,
      replyTo: email,
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Error enviando correo:', err.message);
    res.status(500).json({ error: 'No se pudo enviar el mensaje' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Portafolio corriendo en puerto ${PORT}`));

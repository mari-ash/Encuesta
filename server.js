const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const QRCode = require('qrcode');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// mongodb link
const MONGO_URI = "mongodb+srv://ettzia26:lissel2604**@encuesta.kmdl54n.mongodb.net/?retryWrites=true&w=majority&appName=encuesta";

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error de conexión:', err));

// Modelos
const Estudiante = mongoose.model('Estudiante', new mongoose.Schema(
  { id: String, nombre: String, telefono: String },
  { collection: 'estudiantes' }
));

const Respuesta = mongoose.model('Respuesta', new mongoose.Schema(
  {
    id: String,
    nombre: String,
    telefono: String,
    opinion: String,
    fecha: { type: Date, default: Date.now }
  },
  { collection: 'respuestas' }
));

// API Endpoints
app.get('/api/estudiantes/:id', async (req, res) => {
  try {
    const estudiante = await Estudiante.findOne({ id: req.params.id });
    res.json(estudiante || {});
  } catch (err) {
    res.status(500).json({ error: 'Error al buscar estudiante' });
  }
});

app.post('/api/responder', async (req, res) => {
  try {
    const { id, telefono, opinion } = req.body;
    const estudiante = await Estudiante.findOne({ id });

    if (!estudiante) {
      return res.status(404).json({ error: 'ID no encontrado' });
    }

    await Respuesta.create({
      id,
      nombre: estudiante.nombre,
      telefono,
      opinion
    });

    res.json({ ok: true, mensaje: '✅ Respuesta guardada' });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar respuesta' });
  }
});

// QR Endpoint mejorado para móviles
app.get('/qr', async (req, res) => {
  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const url = `${protocol}://${host}`;

  try {
    const qrImage = await QRCode.toDataURL(url);
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Encuesta de Clase</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
          h1 { color: #2c3e50; }
          img { max-width: 100%; height: auto; margin: 20px 0; border: 10px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
          .url { margin: 20px 0; font-size: 18px; }
          a { color: #3498db; text-decoration: none; }
        </style>
      </head>
      <body>
        <h1>Escanea para participar en la encuesta</h1>
        <img src="${qrImage}" alt="QR Code">
        <div class="url">O visita: <a href="${url}">${url}</a></div>
      </body>
      </html>
    `);
  } catch (err) {
    res.status(500).send('Error al generar QR');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
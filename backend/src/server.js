const app = require('./app');
const { asegurarEsquema } = require('./config/ensureSchema');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await asegurarEsquema();
  } catch (err) {
    console.error('Advertencia al verificar esquema inicial de PostgreSQL:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`API escuchando en el puerto ${PORT}`);
  });
}

iniciar();

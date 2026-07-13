const http = require('http');
const dotenv = require('dotenv');

// Load env vars BEFORE anything else touches process.env
dotenv.config();

const app = require('./app');
const { sequelize, connectDB } = require('./config/db');
const { initSocket } = require('./sockets/socketServer');
require('./models/index'); // Load associations

const PORT = process.env.PORT || 5000;

/**
 * Start the server.
 *
 * 1. Connect to MySQL first and sync models.
 * 2. Create http server wrapping the express app.
 * 3. Initialize Socket.io on the server.
 * 4. Start listening on the port.
 */
const startServer = async () => {
  await connectDB();
  
  if (process.env.NODE_ENV !== 'production') {
    // alter: true will update the schema to match models without dropping data (mostly)
    await sequelize.sync({ alter: true });
    console.log('✅ Sequelize Models Synced');
  }

  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`\n✅  AceMock server running on port ${PORT}`);
    console.log(`📍  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗  http://localhost:${PORT}/api/health\n`);
  });
};

startServer();

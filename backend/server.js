require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

(async function startServer() {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in environment variables');
    await connectDB();
    app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();

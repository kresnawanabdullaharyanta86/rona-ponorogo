import 'dotenv/config';
import app from './app.js';
import { testConnection } from './config/database.js';

const port = Number(process.env.PORT || 5000);

try {
  await testConnection();
  app.listen(port, () => console.log(`Rona Ponorogo API berjalan di port ${port}`));
} catch (error) {
  console.error('Gagal menjalankan server:', error.message);
  process.exit(1);
}

import 'dotenv/config';
import express from 'express';
import healthRoutes from './routes/health.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json());
app.use(healthRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Auth Service running on port ${PORT}`);
});

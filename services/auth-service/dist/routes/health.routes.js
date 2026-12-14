import { Router } from 'express';
import { pool } from '../config/database.js';
const router = Router();
router.get('/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({
            service: 'auth-service',
            status: 'UP',
            database: {
                name: 'auth_db',
                status: 'CONNECTED'
            },
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('Database health check failed:', error);
        res.status(503).json({
            service: 'auth-service',
            status: 'DEGRADED',
            database: {
                name: 'auth_db',
                status: 'DISCONNECTED'
            },
            timestamp: new Date().toISOString()
        });
    }
});
export default router;

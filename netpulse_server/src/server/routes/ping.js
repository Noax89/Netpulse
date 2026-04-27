import { Router } from 'express';
import { getLatencyData } from '../../core/connectivity.js';

const router = Router();

/**
 * GET /api/ping?host=1.1.1.1&count=5
 * Returns latency statistics for a given host.
 */
router.get('/', async (req, res, next) => {
  try {
    const host = req.query.host || '1.1.1.1';
    const count = Math.min(parseInt(req.query.count || '5', 10), 20);
    const data = await getLatencyData(host, count);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

import { Router } from 'express';
import { getLatencyData } from '../../core/connectivity.js';


/**
 * @swagger
 * /api/ping:
 *   get:
 *     summary: Check latency and packet loss
 *     description: Pings a host N times and returns latency statistics
 *     tags: [Connectivity]
 *     parameters:
 *       - in: query
 *         name: host
 *         schema:
 *           type: string
 *           default: 1.1.1.1
 *         description: Hostname or IP to ping
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           default: 5
 *           maximum: 20
 *         description: Number of ping samples
 *     responses:
 *       200:
 *         description: Latency statistics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LatencyResult'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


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

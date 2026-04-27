import { Router } from 'express';
import { getNetworkHealth } from '../../core/connectivity.js';
import { getWifiData } from '../../core/wifi.js';

const router = Router();

/**
 * @swagger
 * /api/status:
 *   get:
 *     summary: Get overall network health
 *     description: >
 *       Returns a combined health status from both connectivity checks
 *       and the active Wi-Fi connection. Overall status is the worst
 *       of the two — if either is "fail", the overall is "fail".
 *     tags: [Status]
 *     responses:
 *       200:
 *         description: Overall network health
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [ok, warn, fail]
 *                   example: ok
 *                 online:
 *                   type: boolean
 *                   example: true
 *                 ssid:
 *                   type: string
 *                   example: HomeNetwork_5G
 *                 avgLatency:
 *                   type: number
 *                   example: 18.4
 *                 hosts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       host:    { type: string, example: 1.1.1.1 }
 *                       alive:   { type: boolean, example: true }
 *                       latency: { type: number, example: 18.4 }
 *                 timestamp:
 *                   type: string
 *                   example: "2024-03-21T10:00:00.000Z"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * GET /api/status
 * Returns overall network health combining connectivity and Wi-Fi.
 */
router.get('/', async (req, res, next) => {
  try {
    const [health, wifi] = await Promise.all([getNetworkHealth(), getWifiData()]);

    const overallStatus =
      health.status === 'fail' || wifi.status === 'fail'
        ? 'fail'
        : health.status === 'warn' || wifi.status === 'warn'
        ? 'warn'
        : 'ok';

    res.json({
      status: overallStatus,
      online: health.online,
      ssid: wifi.ssid,
      avgLatency: health.avgLatency,
      hosts: health.hosts,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

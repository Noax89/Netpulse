import { Router } from 'express';
import { getWifiData, getNearbyNetworks } from '../../core/wifi.js';

/**
 * @swagger
 * /api/wifi/current:
 *   get:
 *     summary: Get current Wi-Fi connection
 *     description: Returns details of the active Wi-Fi connection
 *     tags: [WiFi]
 *     responses:
 *       200:
 *         description: Current connection info
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WifiConnection'
 *       403:
 *         description: Permission denied — try elevated privileges
 *
 * /api/wifi/nearby:
 *   get:
 *     summary: Scan nearby Wi-Fi networks
 *     description: Returns all visible networks sorted by signal strength
 *     tags: [WiFi]
 *     responses:
 *       200:
 *         description: List of nearby networks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   example: 8
 *                 networks:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/WifiConnection'
 */

const router = Router();

/**
 * GET /api/wifi/current
 * Returns the active Wi-Fi connection details.
 */
router.get('/current', async (req, res, next) => {
  try {
    const data = await getWifiData();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/wifi/nearby
 * Returns all visible Wi-Fi networks sorted by signal strength.
 * Merges duplicate SSIDs keeping the strongest signal.
 */
router.get('/nearby', async (req, res, next) => {
  try {
    const networks = await getNearbyNetworks();
    res.json({
      count: networks.length,
      networks,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

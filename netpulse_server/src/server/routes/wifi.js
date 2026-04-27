import { Router } from 'express';
import { getWifiData, getNearbyNetworks } from '../../core/wifi.js';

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

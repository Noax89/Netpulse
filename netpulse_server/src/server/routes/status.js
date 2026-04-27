import { Router } from 'express';
import { getNetworkHealth } from '../../core/connectivity.js';
import { getWifiData } from '../../core/wifi.js';

const router = Router();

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

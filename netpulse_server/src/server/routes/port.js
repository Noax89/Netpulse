import { Router } from 'express';
import { getPortStatus } from '../../core/port.js';

const router = Router();

/**
 * GET /api/port?host=github.com&port=443&timeout=3000
 * Checks whether a TCP port is open on a given host.
 */
router.get('/', async (req, res, next) => {
  try {
    const { host, port, timeout } = req.query;

    if (!host || !port) {
      return res.status(400).json({
        error: true,
        status: 'fail',
        message: 'Both host and port query parameters are required.',
        timestamp: new Date().toISOString(),
      });
    }

    const data = await getPortStatus(host, port, timeout ? parseInt(timeout, 10) : 3000);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

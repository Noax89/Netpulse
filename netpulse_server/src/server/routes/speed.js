import { Router } from 'express';
import { getSpeedData } from '../../core/speedtest.js';

/**
 * @swagger
 * /api/speed:
 *   get:
 *     summary: Run a speed test
 *     description: >
 *       Measures download speed via fast.com.
 *       Rate limited to one request per 30 seconds per IP.
 *     tags: [Speed]
 *     responses:
 *       200:
 *         description: Speed test result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 download:  { type: number, example: 87.42 }
 *                 status:    { type: string, example: ok }
 *                 timestamp: { type: string }
 *       429:
 *         description: Rate limited — too many requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:     { type: string, example: rate_limited }
 *                 retryAfter: { type: integer, example: 28 }
 */

const router = Router();

// Simple in-memory rate limiter — speed tests are expensive
// Allows one test per 30 seconds per IP
const lastRun = new Map();
const RATE_LIMIT_MS = 30000;

/**
 * GET /api/speed
 * Runs a download speed test. Rate limited to once per 30s per IP.
 */
router.get('/', async (req, res, next) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const last = lastRun.get(ip);

    if (last && now - last < RATE_LIMIT_MS) {
      const retryAfter = Math.ceil((RATE_LIMIT_MS - (now - last)) / 1000);
      return res.status(429).json({
        error: true,
        status: 'rate_limited',
        message: `Speed test rate limited. Try again in ${retryAfter}s.`,
        retryAfter,
        timestamp: new Date().toISOString(),
      });
    }

    lastRun.set(ip, now);
    const data = await getSpeedData();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

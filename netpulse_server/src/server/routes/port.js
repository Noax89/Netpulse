import { Router } from 'express';
import { getPortStatus } from '../../core/port.js';

const router = Router();


/**
 * @swagger
 * /api/port:
 *   get:
 *     summary: Check if a port is open
 *     description: >
 *       Tests TCP connectivity to a given host and port.
 *       Recognizes well-known ports (SSH, HTTP, HTTPS, MySQL, etc.)
 *       and includes the service name in the response.
 *     tags: [Port]
 *     parameters:
 *       - in: query
 *         name: host
 *         required: true
 *         schema:
 *           type: string
 *           example: github.com
 *         description: Target hostname or IP address
 *       - in: query
 *         name: port
 *         required: true
 *         schema:
 *           type: integer
 *           example: 443
 *         description: Port number (1–65535)
 *       - in: query
 *         name: timeout
 *         schema:
 *           type: integer
 *           default: 3000
 *           example: 5000
 *         description: Connection timeout in milliseconds
 *     responses:
 *       200:
 *         description: Port check result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 host:
 *                   type: string
 *                   example: github.com
 *                 port:
 *                   type: integer
 *                   example: 443
 *                 service:
 *                   type: string
 *                   example: HTTPS
 *                   nullable: true
 *                 open:
 *                   type: boolean
 *                   example: true
 *                 responseTime:
 *                   type: integer
 *                   example: 42
 *                   nullable: true
 *                 reason:
 *                   type: string
 *                   example: timeout
 *                   nullable: true
 *                 status:
 *                   type: string
 *                   enum: [ok, fail]
 *                   example: ok
 *                 timestamp:
 *                   type: string
 *                   example: "2024-03-21T10:00:00.000Z"
 *       400:
 *         description: Missing required parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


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

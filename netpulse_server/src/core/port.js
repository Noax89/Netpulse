import net from 'net';

const PORT_NAMES = {
  21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS',
  80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 465: 'SMTPS',
  587: 'SMTP (TLS)', 993: 'IMAPS', 995: 'POP3S', 3306: 'MySQL',
  5432: 'PostgreSQL', 6379: 'Redis', 8080: 'HTTP Alt', 8443: 'HTTPS Alt',
  27017: 'MongoDB', 3000: 'Dev Server', 5000: 'Dev Server',
};

/**
 * Checks whether a TCP port on a host is open and accepting connections.
 *
 * @param {string} host - Target hostname or IP
 * @param {number} port - Port number (1–65535)
 * @param {number} timeout - Connection timeout in ms
 * @returns {Promise<{ host, port, service, open, responseTime, status }>}
 */
async function getPortStatus(host, port, timeout = 3000) {
  const portNum = parseInt(port, 10);

  if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
    throw new Error('Invalid port number. Must be between 1 and 65535.');
  }

  const result = await new Promise((resolve) => {
    const start = Date.now();
    const socket = new net.Socket();

    socket.setTimeout(timeout);

    socket.on('connect', () => {
      const duration = Date.now() - start;
      socket.destroy();
      resolve({ open: true, duration });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ open: false, duration: timeout, reason: 'timeout' });
    });

    socket.on('error', (err) => {
      socket.destroy();
      resolve({ open: false, duration: Date.now() - start, reason: err.code || err.message });
    });

    socket.connect(portNum, host);
  });

  return {
    host,
    port: portNum,
    service: PORT_NAMES[portNum] || null,
    open: result.open,
    responseTime: result.open ? result.duration : null,
    reason: result.reason || null,
    status: result.open ? 'ok' : 'fail',
    timestamp: new Date().toISOString(),
  };
}

export { getPortStatus };

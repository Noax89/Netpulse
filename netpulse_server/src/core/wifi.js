import wifi from 'node-wifi';

wifi.init({ iface: null });

/**
 * Returns the current active Wi-Fi connection details.
 *
 * @returns {Promise<{ ssid, bssid, signal_dbm, quality, frequency, channel, security, status }>}
 */
async function getWifiData() {
  const connections = await wifi.getCurrentConnections();

  if (!connections || connections.length === 0) {
    return {
      connected: false,
      status: 'fail',
      ssid: null,
      bssid: null,
      signal_dbm: null,
      quality: null,
      frequency: null,
      channel: null,
      security: null,
      timestamp: new Date().toISOString(),
    };
  }

  const conn = connections[0];
  const signal = conn.signal_level !== undefined ? conn.signal_level : null;

  let status = 'ok';
  if (signal !== null) {
    if (signal < -70) status = 'warn';
    if (signal < -80) status = 'fail';
  }

  return {
    connected: true,
    status,
    ssid: conn.ssid || null,
    bssid: conn.bssid || null,
    signal_dbm: signal,
    quality: conn.quality !== undefined ? conn.quality : null,
    frequency: conn.frequency || null,
    channel: conn.channel || null,
    security: conn.security || null,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Scans and returns all nearby visible Wi-Fi networks.
 * Merges duplicate SSIDs keeping the strongest signal.
 *
 * @returns {Promise<Array<{ ssid, signal_dbm, quality, frequency, channel, security }>>}
 */
async function getNearbyNetworks() {
  const networks = await wifi.scan();

  if (!networks || networks.length === 0) return [];

  // Merge duplicate SSIDs — keep strongest signal per SSID
  const merged = new Map();

  for (const net of networks) {
    const ssid = net.ssid || '(Hidden Network)';
    const signal = net.signal_level !== undefined ? net.signal_level : -100;
    const existing = merged.get(ssid);

    if (!existing || signal > existing.signal_dbm) {
      merged.set(ssid, {
        ssid,
        bssid: net.bssid || null,
        signal_dbm: signal,
        quality: net.quality !== undefined ? net.quality : null,
        frequency: net.frequency || null,
        channel: net.channel || null,
        security: net.security || null,
        duplicates: existing ? (existing.duplicates || 0) + 1 : 0,
      });
    } else {
      // Increment duplicate count on the existing entry
      merged.get(ssid).duplicates = (merged.get(ssid).duplicates || 0) + 1;
    }
  }

  // Sort by signal strength — strongest first
  return Array.from(merged.values()).sort((a, b) => b.signal_dbm - a.signal_dbm);
}

export { getWifiData, getNearbyNetworks };

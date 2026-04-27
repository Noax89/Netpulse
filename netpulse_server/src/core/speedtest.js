import speedTest from 'speedtest-net';

/**
 * Runs a download and upload speed test using speedtest-net.
 * Falls back to fast-speedtest-api (download only) if speedtest-net fails.
 * Returns speeds in Mbps.
 *
 * @returns {Promise<{ download, upload, status }>}
 */
async function getSpeedData() {
  try {
    const result = await speedTest({ 
      acceptLicense: true, 
      acceptGdpr: true 
    });

    // speedtest-net returns bandwidth in bytes/sec → convert to Mbps
    const download = result.download.bandwidth / 125000;
    const upload = result.upload.bandwidth / 125000;

    let status = 'ok';
    if (download < 1) status = 'fail';
    else if (download < 5 || upload < 2) status = 'warn';

    return {
      download: parseFloat(download.toFixed(2)),
      upload: parseFloat(upload.toFixed(2)),
      status,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    // Fallback: fast-speedtest-api (download only, no upload)
    try {
      const FastSpeedtest = (await import('fast-speedtest-api')).default;
      const speedtest = new FastSpeedtest({
        token: 'YXNkZmFzZGxmbnNkYWZoYXNkZmhrYWxm',
        verbose: false,
        timeout: 10000,
        https: true,
        urlCount: 5,
        bufferSize: 8,
        unit: FastSpeedtest.UNITS.Mbps,
      });

      const download = await speedtest.getSpeed();
      let status = 'ok';
      if (download < 1) status = 'fail';
      else if (download < 5) status = 'warn';

      return {
        download: parseFloat(download.toFixed(2)),
        upload: null,
        status,
        timestamp: new Date().toISOString(),
      };
    } catch (fallbackErr) {
      return {
        download: null,
        upload: null,
        status: 'fail',
        error: `Primary: ${err.message}, Fallback: ${fallbackErr.message}`,
        timestamp: new Date().toISOString(),
      };
    }
  }
}

export { getSpeedData };

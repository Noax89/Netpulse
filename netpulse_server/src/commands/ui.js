import startServer  from '../server/index.js';


/**
 * Boots the netpulse API server and opens the dashboard in the browser.
 *
 * @param {object} opts
 * @param {number} opts.port - Port to listen on
 */
async function runUi(opts = {}) {
  const port = parseInt(opts.port || 3001, 10);

  try {
    const { url, lanUrl } = await startServer(port);

    // Open browser after a short delay to let the server settle
    setTimeout(async () => {
      try {
        const open = await import('open');
        await open.default(url);
        console.log(`  Browser opened at ${url}`);
      } catch {
        console.log(`  Open your browser at: ${url}`);
      }
    }, 1000);

    console.log(`  Share with LAN devices: ${lanUrl}\n`);
    console.log('  Press Ctrl+C to stop the server.\n');

  } catch (err) {
    console.error(`[netpulse] Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

export { runUi };

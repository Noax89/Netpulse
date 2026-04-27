import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { createProxyMiddleware } from "http-proxy-middleware";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
    path: "/socket.io/",
  });

  const PORT = 3002; // Changed from 3000 to avoid conflict
  const NETPULSE_SERVER_URL = "http://localhost:3001";

  // Proxy API requests to netpulse_server
  app.use(
    "/api",
    createProxyMiddleware({
      target: NETPULSE_SERVER_URL,
      changeOrigin: true,
      pathRewrite: { "^/api": "" },
    })
  );

  // Proxy Socket.io connections to netpulse_server
  app.use(
    "/socket.io",
    createProxyMiddleware({
      target: NETPULSE_SERVER_URL,
      ws: true,
      changeOrigin: true,
    })
  );

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Client server running on http://0.0.0.0:${PORT}`);
    console.log(`Proxying API requests to ${NETPULSE_SERVER_URL}`);
  });
}

startServer();
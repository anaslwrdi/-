import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import compression from 'compression';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Enable Gzip compression for faster response times
  app.use(compression());

  // Health check endpoint for monitoring
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'operational', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  if (process.env.NODE_ENV === 'production') {
    // Serve static files from the dist directory in production
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));

    // Handle SPA routing: serve index.html for all non-API routes
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Vite middleware for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
🚀 Server is running on port ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
⚡ Compression: Enabled
🛠️ Health Check: http://localhost:${PORT}/api/health
    `);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy for Chatbot (Python/Flask) on port 5003
  app.use(
    ['/api/chat', '/chat'], 
    createProxyMiddleware({
      target: 'http://127.0.0.1:5003',
      changeOrigin: true,
      pathRewrite: {
        '^/chat': '/api/chat',
      },
    })
  );

  // Proxy for General API (Node/Express) on port 5002
  // Note: This must come AFTER the specific /api/chat rule to avoid shadowing it
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://127.0.0.1:5002',
      changeOrigin: true,
    })
  );
};

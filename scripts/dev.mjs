process.env.NODE_ENV = 'development';
process.env.NEXT_DEV = '1';
await import('../backend/server.js');

// Vercel Serverless Function Entry Point
import app from '../backend/server.js';

export default function handler(req, res) {
  // Vercel provides req and res, but we need to adapt them for Express
  // However, since we're using standard Express, we can just pass them directly
  // Vercel's Node.js runtime is compatible with Express
  app(req, res);
}

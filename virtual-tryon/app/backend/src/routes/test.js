import { Router } from 'express';

const router = Router();

// Simple health-check/test endpoint used by the frontend
// to verify connectivity with the backend API.
router.get('/test', (req, res) => {
  res.json({ ok: true, message: 'Virtual Try-On API is working' });
});

export default router;
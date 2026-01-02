import { Router } from 'express';
import jwt from 'jsonwebtoken';

export default function oauthRouter(passport) {
  const router = Router();

  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

  router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/?oauth=failed' }), (req, res) => {
    const token = jwt.sign({ sub: req.user.id, email: req.user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    // Redirect back to home with token in URL hash so frontend can capture without leaking to server logs
    res.redirect(`/?oauth=success#token=${encodeURIComponent(token)}`);
  });

  return router;
}

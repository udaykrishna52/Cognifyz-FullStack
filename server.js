import jobsRouter from './src/routes/jobs.js';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import webRouter from './src/routes/web.js';
import apiRouter from './src/routes/api.js';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import authRouter from './src/routes/auth.js';
import externalRouter from './src/routes/external.js';
import { requestLogger } from './src/middleware/logger.js';
import { requestId } from './src/middleware/requestId.js';
import passport from 'passport';
import session from 'express-session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security and common middleware
app.use(requestId);
app.use(helmet());
app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(requestLogger);

// View engine setup
app.set('views', path.join(__dirname, 'src', 'views'));
app.set('view engine', 'ejs');

// Static assets (reserved for later levels; present for completeness)
app.use('/static', express.static(path.join(__dirname, 'public')));

// Mount SSR routes
app.use('/', webRouter);

// Mount REST API routes
app.use('/api', apiRouter);

// Auth routes
app.use('/auth', authRouter);

// External API routes
app.use('/api', externalRouter);
app.use('/api', jobsRouter);

// Optional Google OAuth (only if env vars present)
const useGoogle = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL;
// Expose to views
app.locals.useGoogle = Boolean(useGoogle);
if (useGoogle) {
  const { initPassport } = await import('./src/auth/passport.js');
  initPassport(passport);
  app.use(session({
    secret: process.env.JWT_SECRET || 'dev',
    resave: false,
    saveUninitialized: false,
  }));
  app.use(passport.initialize());
  app.use(passport.session());
  // Mount dynamic import routes
  const { default: oauthRouter } = await import('./src/routes/oauth.js');
  app.use('/oauth', oauthRouter(passport));
}

// 404 handler
app.use((req, res) => {
  res.status(404).render('pages/404', { title: 'Not Found' });
});

// Global error handler (basic for now, will be extended later)
app.use((err, req, res, next) => {
  // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (req.accepts('html')) return res.status(status).render('pages/error', { title: 'Error', message, requestId: req.id });
  return res.status(status).json({ error: message, requestId: req.id });
});

async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    // Start background worker if Redis configured
    if (process.env.REDIS_URL) {
      const { startWorker } = await import('./src/jobs/worker.js');
      startWorker();
      console.log('Background worker started');
    }
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();

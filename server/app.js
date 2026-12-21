const express      = require('express');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const session      = require('express-session');
const { passport } = require('./config/passportConfig');

const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const judgeRoutes = require('./routes/judgeRoutes');
const problemRoutes = require('./routes/problemRoutes');
const aiRoutes = require('./routes/aiRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

const allowedOrigins = Array.from(new Set([
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5175',
].filter(Boolean)));

// ── Core Middleware ─────────────────────────────────
app.use(cors({
  origin:      allowedOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Session (required for Passport OAuth redirect flow) ──
// After OAuth completes we issue a JWT, so the session is
// only alive during the OAuth handshake, not long-term.
app.use(session({
  secret:            process.env.SESSION_SECRET || 'acemock-session-secret',
  resave:            false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 5 * 60 * 1000 }, // 5 min — just for handshake
}));

// ── Passport ─────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ── Health Check ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success:   true,
    message:   'AceMock API is running',
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ───────────────────────────────────────
app.use('/api/auth',  authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/judge', judgeRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/ai', aiRoutes);

// ── Error Handling (must be AFTER routes) ────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;

import express from 'express';
import cors from 'cors';
import { tasksRouter } from './tasks.js';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';
import { errorHandler } from './middleware/errorHandler.js';
// Note: env loading happens in db.js (imported transitively below), which
// picks .env vs .env.test based on NODE_ENV — keep this file free of its
// own `dotenv/config` import, or a plain .env load here would run first and
// block .env.test's values for the test suite (dotenv does not override
// already-set process.env keys).

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/users', usersRouter);
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);
const port = Number(process.env.PORT || 3001);
if (process.env.NODE_ENV !== 'test') app.listen(port, () => console.log(`Backend listening on ${port}`));
export default app;

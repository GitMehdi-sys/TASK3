import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { socketAuth } from './middleware/auth.js';
import { registerSockets } from './socket/index.js';
import authRoutes from './routes/authRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

dotenv.config();

await connectDB();

const app = express();
const server = createServer(app);
const port = process.env.PORT || 5003;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5174';

const io = new Server(server, { cors: { origin: clientUrl, credentials: true } });
io.use(socketAuth);
registerSockets(io);
app.set('io', io);

app.use(helmet());
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 400 }));

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'CodeAlpha Task 3 Project Manager API' }));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use(notFound);
app.use(errorHandler);

server.listen(port, () => console.log(`Project manager API running on http://localhost:${port}`));

import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { handleChatEvents } from './sockets/chatHandler';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

// Serve static files from the uploads directory
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// ── Multer Configuration ──
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// ── REST API Endpoints ──

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'LifeVault OS Backend API (MySQL Connected)' });
});

// POST signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, username, email, phone, password } = req.body;
    if (!username || !email) {
      return res.status(400).json({ success: false, error: 'Username and email required' });
    }
    // Check if user already exists
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    });
    if (existing) {
      return res.status(409).json({ success: false, error: 'User already exists' });
    }
    const user = await prisma.user.create({
      data: {
        name: name || username,
        username,
        email,
        phone: phone || null,
        password: password || null,
      }
    });
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// POST login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    if (!emailOrUsername) {
      return res.status(400).json({ success: false, error: 'Email or username required' });
    }
    const isEmail = emailOrUsername.includes('@');
    const user = await prisma.user.findFirst({
      where: isEmail ? { email: emailOrUsername } : { username: emailOrUsername }
    });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    // Simple password check (no hashing for now)
    if (user.password && password !== user.password) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// GET user
app.get('/api/users/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// PUT update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        username: data.username,
        email: data.email,
        phone: data.phone,
        password: data.password,
        profileImage: data.profileImage,
        bio: data.bio,
        duressPin: data.duressPin,
        appPin: data.appPin,
      }
    });
    res.json({ success: true, data: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// GET all vaults (optionally filtered by userId)
app.get('/api/vaults', async (req, res) => {
  try {
    const userId = req.query.userId as string | undefined;
    const where = userId ? { userId } : {};
    const vaults = await prisma.vault.findMany({
      where,
      include: { vaultFiles: true }
    });
    const updatedVaults = vaults.map(v => ({
      ...v,
      files: v.vaultFiles.length,
      vaultFiles: undefined // hide in response
    }));
    res.json({ success: true, data: updatedVaults });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// POST create vault
app.post('/api/vaults', async (req, res) => {
  try {
    const { name, type, color, icon, pin, userId } = req.body;
    const newVault = await prisma.vault.create({
      data: {
        name: name || 'New Vault',
        type: type || 'private',
        icon: icon || '📁',
        color: color || '#6366f1',
        pin: pin || null,
        userId: userId || null,
      }
    });
    res.json({ success: true, data: newVault });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// POST unlock vault
app.post('/api/vaults/:id/unlock', async (req, res) => {
  try {
    const id = req.params.id as string;
    const { pin } = req.body;
    const vault = await prisma.vault.findUnique({ where: { id } });
    
    if (!vault) return res.status(404).json({ success: false, error: 'Vault not found' });
    if (vault.pin === pin) {
      return res.json({ success: true, data: { unlocked: true } });
    }
    return res.status(401).json({ success: false, error: 'Incorrect PIN' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// GET files for a specific vault
app.get('/api/vaults/:id/files', async (req, res) => {
  try {
    const id = req.params.id as string;
    const files = await prisma.file.findMany({ where: { vaultId: id } });
    res.json({ success: true, data: files });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// POST upload file to a vault
app.post('/api/vaults/:id/upload', upload.single('file'), async (req, res) => {
  try {
    const id = req.params.id as string;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    let fileType = 'document';
    if (file.mimetype.startsWith('image/')) fileType = 'image';
    else if (file.mimetype.startsWith('video/')) fileType = 'video';
    else if (file.mimetype.startsWith('audio/')) fileType = 'audio';

    const newFile = await prisma.file.create({
      data: {
        vaultId: id,
        fileName: file.originalname,
        fileType,
        mimeType: file.mimetype,
        fileUrl: `http://localhost:3002/uploads/${file.filename}`,
        thumbnailUrl: fileType === 'image' ? `http://localhost:3002/uploads/${file.filename}` : '',
        fileSize: file.size,
      }
    });

    await prisma.vault.update({
      where: { id },
      data: { updated: new Date() }
    });

    res.json({ success: true, data: newFile });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// POST move or copy file
app.post('/api/vaults/:id/files/:fileId/action', async (req, res) => {
  try {
    const sourceVaultId = req.params.id as string;
    const fileId = req.params.fileId as string;
    const { destVaultId, action } = req.body; 

    if (!destVaultId || !action || !['move', 'copy'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Invalid request' });
    }

    const file = await prisma.file.findUnique({ where: { id: fileId } });
    if (!file) return res.status(404).json({ success: false, error: 'File not found' });

    if (action === 'move') {
      const movedFile = await prisma.file.update({
        where: { id: fileId },
        data: { vaultId: destVaultId }
      });
      
      await prisma.vault.update({ where: { id: sourceVaultId }, data: { updated: new Date() } });
      await prisma.vault.update({ where: { id: destVaultId }, data: { updated: new Date() } });

      return res.json({ success: true, data: movedFile });
    } else {
      // Copy
      const copiedFile = await prisma.file.create({
        data: {
          vaultId: destVaultId,
          fileName: file.fileName,
          fileType: file.fileType,
          mimeType: file.mimeType,
          fileUrl: file.fileUrl,
          thumbnailUrl: file.thumbnailUrl,
          fileSize: file.fileSize,
        }
      });
      await prisma.vault.update({ where: { id: destVaultId }, data: { updated: new Date() } });

      return res.json({ success: true, data: copiedFile });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error' });
  }
});

// ── Socket.io Setup ──
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket: Socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join', (room: string) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);
  });

  handleChatEvents(io, socket);

  socket.on('webrtc:offer', (data) => {
    socket.to(data.to).emit('webrtc:offer', { from: socket.id, offer: data.offer });
  });

  socket.on('webrtc:answer', (data) => {
    socket.to(data.to).emit('webrtc:answer', { from: socket.id, answer: data.answer });
  });

  socket.on('webrtc:ice-candidate', (data) => {
    socket.to(data.to).emit('webrtc:ice-candidate', { from: socket.id, candidate: data.candidate });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3002;

httpServer.listen(PORT, () => {
  console.log(`🚀 LifeVault OS Backend running on port ${PORT}`);
});

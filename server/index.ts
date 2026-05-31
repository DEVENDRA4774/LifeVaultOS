import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { handleChatEvents } from './sockets/chatHandler';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the uploads directory
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// ── In-Memory Database for Testing ──
const vaults: any[] = [
  { id: '1', name: 'Personal Vault', type: 'private', icon: '🔒', color: '#6366f1', files: 0, size: '0 B', updated: new Date().toISOString(), shared: 0, pin: '12345' },
  { id: '2', name: 'Shared Projects', type: 'shared', icon: '📂', color: '#14b8a6', files: 0, size: '0 B', updated: new Date().toISOString(), shared: 2, pin: '12345' },
];

const vaultFiles: Record<string, any[]> = {
  '1': [],
  '2': [],
};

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
  res.json({ status: 'ok', service: 'LifeVault OS Backend API' });
});

// GET all vaults
app.get('/api/vaults', (req, res) => {
  // Update file counts dynamically
  const updatedVaults = vaults.map(v => ({
    ...v,
    files: vaultFiles[v.id]?.length || 0
  }));
  res.json({ success: true, data: updatedVaults });
});

// POST create vault
app.post('/api/vaults', (req, res) => {
  const { name, type, color, icon, pin } = req.body;
  const newVault = {
    id: Date.now().toString(),
    name: name || 'New Vault',
    type: type || 'private',
    icon: icon || '📁',
    color: color || '#6366f1',
    pin: pin || null,
    files: 0,
    size: '0 B',
    updated: new Date().toISOString(),
    shared: 0,
  };
  vaults.push(newVault);
  vaultFiles[newVault.id] = [];
  res.json({ success: true, data: newVault });
});

// POST unlock vault
app.post('/api/vaults/:id/unlock', (req, res) => {
  const id = req.params.id as string;
  const { pin } = req.body;
  const vault = vaults.find(v => v.id === id);
  if (!vault) return res.status(404).json({ success: false, error: 'Vault not found' });
  if (vault.pin === pin) {
    return res.json({ success: true, data: { unlocked: true } });
  }
  return res.status(401).json({ success: false, error: 'Incorrect PIN' });
});

// GET files for a specific vault
app.get('/api/vaults/:id/files', (req, res) => {
  const id = req.params.id as string;
  const files = vaultFiles[id] || [];
  res.json({ success: true, data: files });
});

// POST upload file to a vault
app.post('/api/vaults/:id/upload', upload.single('file'), (req, res) => {
  const id = req.params.id as string;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  // Determine type
  let fileType = 'document';
  if (file.mimetype.startsWith('image/')) fileType = 'image';
  else if (file.mimetype.startsWith('video/')) fileType = 'video';
  else if (file.mimetype.startsWith('audio/')) fileType = 'audio';

  const newFile = {
    fileId: Date.now().toString(),
    vaultId: id,
    fileName: file.originalname,
    fileType,
    mimeType: file.mimetype,
    fileUrl: `http://localhost:3002/uploads/${file.filename}`,
    thumbnailUrl: fileType === 'image' ? `http://localhost:3002/uploads/${file.filename}` : '',
    fileSize: file.size,
    uploadedBy: 'demo-user-123',
    sharedWith: [],
    tags: [],
    isFavorite: false,
    isHidden: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!vaultFiles[id]) {
    vaultFiles[id] = [];
  }
  vaultFiles[id].push(newFile);

  // Update vault modified time
  const vaultIndex = vaults.findIndex(v => v.id === id);
  if (vaultIndex !== -1) {
    vaults[vaultIndex].updated = new Date().toISOString();
  }

  res.json({ success: true, data: newFile });
});

// POST move or copy file
app.post('/api/vaults/:id/files/:fileId/action', (req, res) => {
  const sourceVaultId = req.params.id as string;
  const fileId = req.params.fileId as string;
  const { destVaultId, action } = req.body; // action: 'move' | 'copy'

  if (!destVaultId || !action || !['move', 'copy'].includes(action)) {
    return res.status(400).json({ success: false, error: 'Invalid request' });
  }

  const sourceFiles = vaultFiles[sourceVaultId] || [];
  const fileIndex = sourceFiles.findIndex(f => f.fileId === fileId || f.id === fileId);

  if (fileIndex === -1) {
    return res.status(404).json({ success: false, error: 'File not found' });
  }

  const file = sourceFiles[fileIndex];
  
  if (!vaultFiles[destVaultId]) {
    vaultFiles[destVaultId] = [];
  }

  if (action === 'move') {
    // Remove from source
    sourceFiles.splice(fileIndex, 1);
    // Add to dest
    const movedFile = { ...file, vaultId: destVaultId, updatedAt: new Date().toISOString() };
    vaultFiles[destVaultId].push(movedFile);
    
    // Update modified times
    const sVaultIndex = vaults.findIndex(v => v.id === sourceVaultId || v.vaultId === sourceVaultId);
    if (sVaultIndex !== -1) vaults[sVaultIndex].updated = new Date().toISOString();
    
    const dVaultIndex = vaults.findIndex(v => v.id === destVaultId || v.vaultId === destVaultId);
    if (dVaultIndex !== -1) vaults[dVaultIndex].updated = new Date().toISOString();

    return res.json({ success: true, data: movedFile });
  } else {
    // Copy
    const copiedFile = { 
      ...file, 
      fileId: Date.now().toString(), 
      vaultId: destVaultId, 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString() 
    };
    vaultFiles[destVaultId].push(copiedFile);

    const dVaultIndex = vaults.findIndex(v => v.id === destVaultId || v.vaultId === destVaultId);
    if (dVaultIndex !== -1) vaults[dVaultIndex].updated = new Date().toISOString();

    return res.json({ success: true, data: copiedFile });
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

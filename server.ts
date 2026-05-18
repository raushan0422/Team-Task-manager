import express from 'express';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';
const DB_FILE = path.join(process.cwd(), 'db.json');

// Initialize database with default data if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  const initialData = {
    users: [
      { id: '1', email: 'admin@teamsync.com', password: bcrypt.hashSync('admin123', 8), role: 'admin', name: 'Admin User' },
      { id: '2', email: 'member@teamsync.com', password: bcrypt.hashSync('member123', 8), role: 'member', name: 'Team Member' }
    ],
    projects: [
      { id: 'p1', name: 'Website Redesign', description: 'Overhaul the company website with modern UI.', ownerId: '1', memberIds: ['1', '2'], createdAt: new Date().toISOString() }
    ],
    tasks: [
      { id: 't1', projectId: 'p1', title: 'Design Homepage', description: 'Create a new hero section and nav.', assignedTo: '2', status: 'in-progress', priority: 'high', dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), createdBy: '1', createdAt: new Date().toISOString() }
    ]
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use(cors({ origin: true, credentials: true }));

  // Middleware for Auth
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'Forbidden' });
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post('/api/auth/signup', (req, res) => {
    const { email, password, name } = req.body;
    const db = readDB();
    if (db.users.find((u: any) => u.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      password: bcrypt.hashSync(password, 8),
      role: 'member',
      name,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    writeDB(db);
    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }, SECRET_KEY, { expiresIn: '24h' });
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.json({ token, user: { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name } });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.email === email);

    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, SECRET_KEY, { expiresIn: '24h' });
      res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
      res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ status: 'ok' });
  });

  app.get('/api/auth/me', authenticateToken, (req: any, res) => {
    res.json({ user: req.user });
  });

  // Project Routes
  app.get('/api/projects', authenticateToken, (req: any, res) => {
    const db = readDB();
    const projects = db.projects.filter((p: any) => p.ownerId === req.user.id || p.memberIds.includes(req.user.id));
    res.json(projects);
  });

  app.post('/api/projects', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    const db = readDB();
    const newProject = {
      id: Math.random().toString(36).substr(2, 9),
      ...req.body,
      ownerId: req.user.id,
      createdAt: new Date().toISOString()
    };
    db.projects.push(newProject);
    writeDB(db);
    res.status(201).json(newProject);
  });

  // Task Routes
  app.get('/api/tasks', authenticateToken, (req: any, res) => {
    const db = readDB();
    const { projectId } = req.query;
    let tasks = db.tasks;
    if (projectId) {
      tasks = tasks.filter((t: any) => t.projectId === projectId);
    } else {
      // General view: tasks assigned to user or created by user
      tasks = tasks.filter((t: any) => t.assignedTo === req.user.id || t.createdBy === req.user.id);
    }
    res.json(tasks);
  });

  app.post('/api/tasks', authenticateToken, (req: any, res) => {
    const db = readDB();
    const newTask = {
      id: Math.random().toString(36).substr(2, 9),
      ...req.body,
      createdBy: req.user.id,
      createdAt: new Date().toISOString()
    };
    db.tasks.push(newTask);
    writeDB(db);
    res.status(201).json(newTask);
  });

  app.patch('/api/tasks/:id', authenticateToken, (req: any, res) => {
    const db = readDB();
    const taskIndex = db.tasks.findIndex((t: any) => t.id === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });
    
    db.tasks[taskIndex] = { ...db.tasks[taskIndex], ...req.body };
    writeDB(db);
    res.json(db.tasks[taskIndex]);
  });

  // Dashboard Stats
  app.get('/api/dashboard/stats', authenticateToken, (req: any, res) => {
    const db = readDB();
    const userTasks = db.tasks.filter((t: any) => t.assignedTo === req.user.id);
    const stats = {
      total: userTasks.length,
      todo: userTasks.filter((t: any) => t.status === 'todo').length,
      inProgress: userTasks.filter((t: any) => t.status === 'in-progress').length,
      done: userTasks.filter((t: any) => t.status === 'done').length,
      overdue: userTasks.filter((t: any) => t.status !== 'done' && new Date(t.dueDate) < new Date()).length
    };
    res.json(stats);
  });

  // Users List (for assignment)
  app.get('/api/users', authenticateToken, (req: any, res) => {
    const db = readDB();
    res.json(db.users.map((u: any) => ({ id: u.id, name: u.name, role: u.role })));
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});

import { Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CheckSquare, Users, LogOut, Plus, Clock, AlertCircle, CheckCircle2, ChevronRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './authContext';

// --- Components ---

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Projects', icon: FolderKanban, path: '/projects' },
    { name: 'My Tasks', icon: CheckSquare, path: '/tasks' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ name: 'Team', icon: Users, path: '/team' });
  }

  return (
    <div className="w-64 bg-[#0F172A] text-slate-400 h-screen flex flex-col">
      <div className="p-8">
        <h1 className="text-xl font-black tracking-tighter text-white flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-sm" />
          ORBIT_SYSTEMS
        </h1>
        <p className="text-[10px] font-bold tracking-[0.2em] text-slate-500 mt-2 uppercase">Core Interface</p>
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-semibold text-sm ${
                isActive ? 'bg-slate-800 text-white' : 'hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <item.icon size={18} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-xs">
            {user?.name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{user?.name}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-widest opacity-60 hover:opacity-100 hover:text-red-400 transition-all"
        >
          <LogOut size={14} /> Exit System
        </button>
      </div>
    </div>
  );
};

const Card = ({ children, title, subtitle, className = "", footer }: any) => (
  <div className={`bg-white border border-slate-200 rounded-xl overflow-hidden ${className}`}>
    {(title || subtitle) && (
      <div className="px-6 py-5 border-b border-slate-100">
        {title && <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-500">{title}</h3>}
        {subtitle && <p className="text-sm font-black tracking-tight text-slate-900 mt-1">{subtitle}</p>}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
    {footer && (
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
        {footer}
      </div>
    )}
  </div>
);

// --- Pages ---

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const email = e.target.email.value;
    const password = e.target.password.value;
    const name = e.target.name?.value;
    
    try {
      if (isLogin) {
        await login({ email, password });
      } else {
        await signup({ email, password, name });
      }
      navigate('/');
    } catch (err) {
      setError(isLogin ? 'Invalid email or password' : 'Signup failed. User may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-black tracking-tighter text-slate-900 leading-none">ORBIT_</h1>
          <p className="text-slate-500 mt-4 font-bold uppercase text-[10px] tracking-[0.3em]">Advanced Mission Management</p>
        </div>

        <Card title={isLogin ? "Personnel Authentication" : "New User Registration"}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-2">Name</label>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-slate-900 outline-none transition-all font-semibold"
                />
              </div>
            )}
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-2">Email Address</label>
              <input
                name="email"
                type="email"
                required
                defaultValue={isLogin ? "admin@teamsync.com" : ""}
                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-slate-900 outline-none transition-all font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-2">Secret Code</label>
              <input
                name="password"
                type="password"
                required
                defaultValue={isLogin ? "admin123" : ""}
                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-slate-900 outline-none transition-all font-semibold"
              />
            </div>
            {error && <p className="text-red-600 text-[10px] font-black uppercase tracking-tighter">{error}</p>}
            <button
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-black transition-all disabled:opacity-50 mt-6 shadow-xl shadow-slate-900/10"
            >
              {loading ? 'Processing...' : (isLogin ? 'Initiate Link' : 'Register Operator')}
            </button>
          </form>
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-[10px] text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-[0.2em] font-black"
            >
                {isLogin ? "No access? Register" : "Already registered? Login"}
            </button>
          </div>
          {isLogin && (
            <div className="mt-4 text-center">
                <p className="text-[9px] text-slate-300 uppercase tracking-tighter font-bold font-mono">Demo: admin@teamsync.com / admin123</p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(res => res.ok ? res.json() : null)
      .then(data => data && setStats(data))
      .catch(err => console.error('Stats fetch error:', err));
      
    fetch('/api/tasks')
      .then(res => res.ok ? res.json() : [])
      .then(data => Array.isArray(data) ? setTasks(data) : setTasks([]))
      .catch(err => {
        console.error('Tasks fetch error:', err);
        setTasks([]);
      });
  }, []);

  if (!stats) return <div className="p-8 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Syncing Grid...</div>;

  const taskList = Array.isArray(tasks) ? tasks : [];

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tighter text-slate-900">Personnel Dashboard</h2>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Live status of active assignments</p>
        </div>
        <div className="bg-white px-4 py-2 border border-slate-200 rounded-lg shadow-sm">
            <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Environment Time</p>
            <p className="font-mono text-xs font-bold">{new Date().toLocaleTimeString()}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Tasks', value: stats.total, color: 'text-slate-900' },
          { label: 'In Progress', value: stats.inProgress, color: 'text-blue-500' },
          { label: 'Completed', value: stats.done, color: 'text-green-500' },
          { label: 'Critical/Overdue', value: stats.overdue, color: 'text-red-500', border: 'border-l-4 border-red-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className={`bg-white border border-slate-200 rounded-xl p-6 ${stat.border || ''}`}>
              <p className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-2">{stat.label}</p>
              <p className={`text-4xl font-black tracking-tighter ${stat.color}`}>{(stat.value ?? 0).toString().padStart(2, '0')}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400">Current Objectives</h3>
                <Link to="/tasks" className="text-[10px] font-black uppercase text-blue-600 hover:underline">View All</Link>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 px-6 py-4 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <div className="col-span-6">Objective Detail</div>
                  <div className="col-span-3">Status</div>
                  <div className="col-span-3 text-right">Deadline</div>
              </div>
              <div className="divide-y divide-slate-100">
                {taskList.length === 0 ? (
                  <div className="p-10 text-center font-bold text-slate-300 uppercase text-[10px]">No active data</div>
                ) : (
                  taskList.slice(0, 5).map((task: any) => (
                    <div key={task.id} className="grid grid-cols-12 px-6 py-4 items-center group hover:bg-slate-50 transition-colors">
                      <div className="col-span-6">
                        <h4 className="text-sm font-bold text-slate-900">{task.title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ID_{task.id?.toUpperCase()}</p>
                      </div>
                      <div className="col-span-3">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            task.status === 'done' ? 'bg-green-100 text-green-700' : 
                            task.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                            {task.status?.replace('-', '_')}
                        </span>
                      </div>
                      <div className="col-span-3 text-right font-mono text-[10px] font-bold text-slate-500">
                         {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
        </div>
        
        <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400 mb-6">Security Feed</h3>
            <div className="space-y-6">
                {[
                  { user: 'Admin', act: 'Project Created', item: 'System Migration', time: '14:20' },
                  { user: 'Member', act: 'Objective Cleared', item: 'Interface Update', time: '12:05' },
                  { user: 'System', act: 'Critical Alert', item: 'Database Sync', time: '09:00', alert: true },
                ].map((act, i) => (
                  <div key={i} className="flex gap-4 border-l-2 border-slate-100 pl-4 py-1">
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="text-[10px] font-black uppercase tracking-tight text-slate-900">{act.act}</p>
                        <span className="text-[9px] font-mono text-slate-400">{act.time}</span>
                      </div>
                      <p className={`text-[11px] font-bold mt-1 ${act.alert ? 'text-red-500' : 'text-slate-500'}`}>{act.user}: {act.item}</p>
                    </div>
                  </div>
                ))}
            </div>
            
            <div className="mt-10 p-6 bg-slate-900 rounded-xl text-white">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Next Milestone</p>
                <h4 className="text-xl font-black tracking-tight mb-4 leading-tight">Sprint 12 Technical Review</h4>
                <div className="flex items-center gap-2 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                    <Clock size={12} /> tomorrow 10:00
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const { user } = useAuth();
    const [showAdd, setShowAdd] = useState(false);

    const fetchProjects = () => fetch('/api/projects')
        .then(res => res.ok ? res.json() : [])
        .then(data => Array.isArray(data) ? setProjects(data) : setProjects([]))
        .catch(() => setProjects([]));

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleAdd = async (e: any) => {
        e.preventDefault();
        const data = {
            name: e.target.name.value,
            description: e.target.description.value,
            memberIds: [user.id]
        };
        await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        setShowAdd(false);
        fetchProjects();
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                   <h2 className="text-4xl font-black tracking-tighter">Active Deployments</h2>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Project repositories in operation</p>
                </div>
                {user?.role === 'admin' && (
                    <button 
                        onClick={() => setShowAdd(true)}
                        className="bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 flex items-center gap-2"
                    >
                        <Plus size={16} /> Initiate New
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects.map((project: any) => (
                    <Card key={project.id} title={`Ref: ${project.id?.toUpperCase()}`} subtitle={project.name}>
                        <p className="text-sm font-bold text-slate-500 mt-4 leading-relaxed line-clamp-3">{project.description}</p>
                        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex -space-x-3">
                                {project.memberIds.map((mid: string) => (
                                    <div key={mid} className="w-9 h-9 rounded-full border-4 border-white bg-slate-900 flex items-center justify-center text-[10px] font-black text-white uppercase">
                                        {mid[0]}
                                    </div>
                                ))}
                                <div className="w-9 h-9 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                    +
                                </div>
                            </div>
                            <Link to={`/tasks?projectId=${project.id}`} className="text-[11px] font-black uppercase tracking-tighter text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1 group">
                                Enter Sector <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </Card>
                ))}
            </div>

            <AnimatePresence>
                {showAdd && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl p-10 max-w-xl w-full shadow-2xl overflow-hidden relative"
                        >
                            <div className="absolute top-0 left-0 w-1 bg-blue-500 h-full" />
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight">Project Initiation</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Register new operation in the grid</p>
                                </div>
                                <button onClick={() => setShowAdd(false)} className="text-slate-300 hover:text-slate-900 transition-colors"><X size={24} /></button>
                            </div>
                            <form onSubmit={handleAdd} className="space-y-6">
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Operation Name</label>
                                    <input name="name" required className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Technical Brief</label>
                                    <textarea name="description" rows={4} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all" />
                                </div>
                                <button className="w-full bg-slate-900 text-white py-5 rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-2xl shadow-slate-900/20">Authorize & Deploy</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [showAdd, setShowAdd] = useState(false);
    const { user } = useAuth();
    const location = useLocation();
    const projectId = new URLSearchParams(location.search).get('projectId');

    const fetchTasks = () => fetch(`/api/tasks${projectId ? `?projectId=${projectId}` : ''}`)
        .then(res => res.ok ? res.json() : [])
        .then(data => Array.isArray(data) ? setTasks(data) : setTasks([]))
        .catch(() => setTasks([]));

    const fetchUsers = () => fetch('/api/users')
        .then(res => res.ok ? res.json() : [])
        .then(data => Array.isArray(data) ? setUsers(data) : setUsers([]))
        .catch(() => setUsers([]));

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, [projectId]);

    const handleStatusUpdate = async (id: string, status: string) => {
        await fetch(`/api/tasks/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        fetchTasks();
    };

    const handleAddTask = async (e: any) => {
        e.preventDefault();
        const data = {
            title: e.target.title.value,
            description: e.target.description.value,
            assignedTo: e.target.assignedTo.value,
            priority: e.target.priority.value,
            status: 'todo',
            dueDate: e.target.dueDate.value,
            projectId: projectId || 'p1'
        };
        await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        setShowAdd(false);
        fetchTasks();
    };

    const columns = ['todo', 'in-progress', 'review', 'done'];

    return (
        <div className="space-y-8 max-w-7xl mx-auto h-full flex flex-col">
             <div className="flex justify-between items-center px-2">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter">Objective Board</h2>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Sector: {projectId ? `PROJECT_${projectId?.toUpperCase()}` : 'GLOBAL_VIEW'}</p>
                </div>
                <button 
                    onClick={() => setShowAdd(true)}
                    className="bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 flex items-center gap-2"
                >
                    <Plus size={18} /> New Objective
                </button>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 overflow-hidden">
                {columns.map(col => (
                    <div key={col} className="flex flex-col gap-6 h-full min-w-[280px]">
                        <div className="flex justify-between items-center px-4 py-2 border-b-4 border-slate-900">
                             <h4 className="text-[11px] font-black uppercase tracking-[0.2em]">{col.replace('-', ' ')}</h4>
                             <span className="text-[10px] font-mono font-bold text-slate-400">
                                 [{tasks.filter((t: any) => t.status === col).length.toString().padStart(2, '0')}]
                             </span>
                        </div>
                        <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                            {tasks.filter((t: any) => t.status === col).map((task: any) => (
                                <motion.div 
                                    layoutId={task.id}
                                    key={task.id} 
                                    className="bg-white border border-slate-200 p-6 rounded-xl hover:border-slate-900 transition-all group shadow-sm"
                                >
                                    <div className="mb-4">
                                        <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded inline-block ${
                                            task.priority === 'high' ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-600'
                                        }`}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <h5 className="text-[15px] font-black tracking-tight text-slate-900 mb-2 leading-tight">{task.title}</h5>
                                    <p className="text-xs font-bold text-slate-400 line-clamp-2 mb-6">{task.description}</p>
                                    
                                    <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-[10px] text-white font-black uppercase">
                                                {users.find((u: any) => u.id === task.assignedTo)?.name?.[0] || '?'}
                                            </div>
                                            <div className="font-mono text-[9px] font-bold text-slate-400 leading-none">
                                                DUE_{new Date(task.dueDate).getMonth() + 1}/{new Date(task.dueDate).getDate()}
                                            </div>
                                        </div>
                                        <select 
                                            value={task.status} 
                                            onChange={(e) => handleStatusUpdate(task.id, e.target.value)}
                                            className="text-[9px] font-black uppercase tracking-widest text-blue-600 outline-none bg-transparent hover:text-slate-900 cursor-pointer"
                                        >
                                            {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <AnimatePresence>
                {showAdd && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl p-10 max-w-xl w-full shadow-2xl relative"
                        >
                            <div className="absolute top-0 left-0 w-1 bg-red-500 h-full" />
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight">Objective Assignment</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Issue new directives to personnel</p>
                                </div>
                                <button onClick={() => setShowAdd(false)} className="text-slate-300 hover:text-slate-900 transition-colors"><X size={24} /></button>
                            </div>
                            <form onSubmit={handleAddTask} className="space-y-5">
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Objective Title</label>
                                    <input name="title" required className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Personnel Selection</label>
                                    <select name="assignedTo" className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all">
                                        {users.map((u: any) => <option key={u.id} value={u.id}>{u.name.toUpperCase()} [{u.role.toUpperCase()}]</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Priority Level</label>
                                        <select name="priority" className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all">
                                            <option value="low">LOW_PRIORITY</option>
                                            <option value="medium">MEDIUM_PRIORITY</option>
                                            <option value="high">HIGH_PRIORITY</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Target Date</label>
                                        <input name="dueDate" type="date" required className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Operational Details</label>
                                    <textarea name="description" rows={3} className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold transition-all" />
                                </div>
                                <button className="w-full bg-slate-900 text-white py-5 rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all">Broadcast Directive</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const Team = () => {
    const [users, setUsers] = useState([]);
    useEffect(() => {
        fetch('/api/users')
            .then(res => res.ok ? res.json() : [])
            .then(data => Array.isArray(data) ? setUsers(data) : setUsers([]))
            .catch(() => setUsers([]));
    }, []);

    return (
        <div className="space-y-10 max-w-5xl mx-auto">
            <div>
                <h2 className="text-4xl font-black tracking-tighter">Personnel Manifest</h2>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Authorized system operators</p>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="grid grid-cols-12 px-8 py-5 bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <div className="col-span-5">Operator Identification</div>
                    <div className="col-span-4">Clearance Role</div>
                    <div className="col-span-3 text-right">System Status</div>
                </div>
                <div className="divide-y divide-slate-100">
                    {users.map((u: any) => (
                        <div key={u.id} className="grid grid-cols-12 px-8 py-6 items-center group hover:bg-slate-50 transition-colors">
                            <div className="col-span-5 flex items-center gap-5">
                                <div className="w-12 h-12 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-900 font-black text-sm">
                                    {u.name[0]}
                                </div>
                                <div>
                                    <p className="text-base font-black text-slate-900">{u.name}</p>
                                    <p className="text-[10px] font-mono text-slate-400">UID_{u.id.toUpperCase()}</p>
                                </div>
                            </div>
                            <div className="col-span-4">
                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded inline-block ${
                                    u.role === 'admin' ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-600'
                                }`}>
                                    {u.role}
                                </span>
                            </div>
                            <div className="col-span-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-tighter text-slate-900">Active</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// --- Main App ---

const ProtectedLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center">
        <h1 className="text-4xl font-black text-white tracking-widest animate-pulse">INIT_SYNC</h1>
        <div className="w-48 h-1 bg-slate-800 mt-6 overflow-hidden">
            <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="w-1/2 h-full bg-blue-500"
            />
        </div>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
        <AnimatePresence mode="wait">
            <motion.div
               key={location.pathname}
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        <Route path="/projects" element={<ProtectedLayout><Projects /></ProtectedLayout>} />
        <Route path="/tasks" element={<ProtectedLayout><Tasks /></ProtectedLayout>} />
        <Route path="/team" element={<ProtectedLayout><Team /></ProtectedLayout>} />
      </Routes>
    </AuthProvider>
  );
}

import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, closestCorners, useDraggable, useDroppable, DragOverlay } from '@dnd-kit/core';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const QUOTES = [
  "Incredible work!", 
  "You're on fire today 🔥", 
  "Another one bites the dust!",
  "Keep up the momentum!",
  "You are unstoppable 🚀",
  "One step closer to your goals!",
  "Brilliant execution ✨",
  "Productivity level: Expert!"
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function TaskCard({ task, onToggle, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(task.id),
    data: { task }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <motion.div
      layout
      {...listeners} {...attributes}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      ref={setNodeRef}
      style={style}
      className={`relative p-3 mb-3 rounded-xl ${isDragging ? 'opacity-50 z-50 glass-panel border-primary' : 'bg-white/20 dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10'} group shadow flex items-center gap-3 cursor-grab active:cursor-grabbing transition-colors`}
    >
      <div 
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onToggle(task); }}
        className="w-5 h-5 flex-shrink-0 cursor-pointer rounded-full border border-slate-400 flex items-center justify-center transition-all bg-white/50 dark:bg-white/5 group-hover:bg-slate-200 dark:group-hover:bg-white/10"
      >
        {task.is_completed && <div className="w-3 h-3 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />}
      </div>
      <span 
        className={`flex-grow text-sm outline-none w-full ${task.is_completed ? 'line-through text-slate-400 dark:text-gray-500' : 'text-slate-800 dark:text-slate-200'}`}
      >
        {task.title}
      </span>
      <button 
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
        className="opacity-0 group-hover:opacity-100 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-opacity"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
      </button>
    </motion.div>
  );
}

function DayColumn({ day, tasks, onToggle, onDelete, onAddTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: day
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(day, newTaskTitle.trim());
      setNewTaskTitle('');
    }
  };

  return (
    <div 
      ref={setNodeRef} 
      className={`glass-panel rounded-2xl p-4 min-w-[280px] w-full max-w-[320px] transition-all flex flex-col h-full ${isOver ? 'ring-2 ring-primary bg-white/30 dark:bg-white/10' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg text-indigo-900 dark:text-indigo-200 tracking-wide">{day}</h3>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300">
          {tasks.length}
        </span>
      </div>

      <div className="flex-grow overflow-y-auto scrollbar-hide flex flex-col min-h-[400px]">
        <AnimatePresence>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleAdd} className="mt-4">
        <input 
          type="text"
          placeholder="Add task..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          className="w-full bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 rounded-lg px-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </form>
    </div>
  );
}

function AnalyticsDashboard({ analytics }) {
  if (!analytics) return null;
  const PIE_COLORS = ['#34d399', '#94a3b8']; // Emerald and Slate
  const pieData = [
    { name: 'Completed', value: analytics.completed },
    { name: 'Pending', value: analytics.total - analytics.completed }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-panel w-full mt-10 rounded-3xl p-6 md:p-8"
    >
      <div className="flex items-center mb-6">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500 dark:to-purple-400">
          Productivity Dashboard
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Completion Rate */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center">
          <h3 className="text-sm text-slate-600 dark:text-gray-400 font-medium mb-2">Completion Rate</h3>
          <div className="h-32 w-full flex justify-center items-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={35} outerRadius={50} paddingAngle={2} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex items-center justify-center flex-col pointer-events-none">
              <span className="text-xl font-bold text-slate-800 dark:text-white">{analytics.completion_rate}%</span>
            </div>
          </div>
        </div>

        {/* Streak & Stats */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center items-center space-y-6">
          <div className="text-center">
            <h3 className="text-sm text-slate-600 dark:text-gray-400 font-medium mb-1">Weekly Streak</h3>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{analytics.streak}</span>
              <span className="text-emerald-500 dark:text-emerald-400 font-medium tracking-wide">Tasks</span>
            </div>
          </div>
          <div className="w-full bg-slate-300 dark:bg-white/10 h-px"></div>
          <div className="flex w-full justify-between text-center">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Total</p>
              <p className="text-xl font-semibold text-slate-700 dark:text-slate-200">{analytics.total}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Completed</p>
              <p className="text-xl font-semibold text-emerald-500 dark:text-emerald-400">{analytics.completed}</p>
            </div>
          </div>
        </div>

        {/* Activity Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <h3 className="text-sm text-slate-600 dark:text-gray-400 font-medium mb-4 text-center">Task Distribution</h3>
          <div className="flex-grow w-full min-h-[120px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.activity} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  cursor={{fill: 'var(--glass-bg)'}}
                  contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: 12, padding: '8px 12px' }}
                />
                <Bar dataKey="tasks" radius={[4, 4, 0, 0]}>
                  {analytics.activity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.tasks > 0 ? '#818cf8': '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activeTask, setActiveTask] = useState(null);
  const [theme, setTheme] = useState('theme-indigo');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    document.getElementById('app-body').className = `p-4 md:p-8 ${theme}`;
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme, isDarkMode]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) { console.error(err); }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
    fetchAnalytics();
  }, []);

  const handleAddTask = async (day, title) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, day_of_week: day })
    });
    if (res.ok) {
      fetchData();
      fetchAnalytics();
    }
  };

  const handleToggle = async (task) => {
    const newlyCompleted = !task.is_completed;
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_completed: newlyCompleted })
    });
    if (res.ok) {
      if (newlyCompleted) showToast(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
      fetchData();
      fetchAnalytics();
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchData();
      fetchAnalytics();
    }
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find(t => String(t.id) === active.id);
    setActiveTask(task);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;
    
    const taskId = active.id;
    const targetDay = over.id;
    
    const task = tasks.find(t => String(t.id) === taskId);
    if (!task || task.day_of_week === targetDay) return;

    setTasks(prev => prev.map(t => String(t.id) === taskId ? { ...t, day_of_week: targetDay } : t));

    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day_of_week: targetDay })
    });
    if (res.ok) {
      fetchAnalytics();
    } else {
      fetchData(); 
    }
  };

  return (
    <DndContext collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <header className="mb-10 flex items-start justify-between">
        <div>
          <p className="text-xl leading-none font-semibold text-slate-800 dark:text-slate-300 mb-2">{getGreeting()}! 👋</p>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-500 via-primary to-primaryHover">TO DO LIST</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2 tracking-wide font-medium">Your schedule, beautifully organized.</p>
        </div>
        
        {/* Theme Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 glass-panel px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/30 dark:hover:bg-white/10 transition-colors"
          >
            🎨 Theme
          </button>
          
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="absolute right-0 mt-3 w-56 glass-panel rounded-xl shadow-2xl p-3 z-50 overflow-hidden"
              >
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Appearance</div>
                <div className="flex bg-slate-200/50 dark:bg-black/30 rounded-lg p-1 mb-4">
                  <button 
                    onClick={() => setIsDarkMode(false)} 
                    className={`flex-1 flex justify-center py-1.5 rounded-md text-sm font-bold transition-all ${!isDarkMode ? 'bg-white text-primary shadow' : 'text-slate-600 opacity-70 hover:opacity-100'}`}
                  >☀️ Light</button>
                  <button 
                    onClick={() => setIsDarkMode(true)} 
                    className={`flex-1 flex justify-center py-1.5 rounded-md text-sm font-bold transition-all ${isDarkMode ? 'bg-black/40 text-primary shadow' : 'text-slate-300 opacity-70 hover:opacity-100'}`}
                  >🌙 Dark</button>
                </div>
                
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Colors</div>
                <div className="flex justify-between px-1">
                  {['theme-indigo', 'theme-pink', 'theme-green', 'theme-purple'].map((t, idx) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${theme === t ? 'border-primary outline outline-2 outline-primary/30 scale-110 shadow-lg' : 'border-transparent'}`}
                      style={{
                        background: t === 'theme-indigo' ? '#6366f1' :
                                    t === 'theme-pink' ? '#ec4899' :
                                    t === 'theme-green' ? '#10b981' : '#a855f7'
                      }}
                      title={`Switch to ${t.replace('theme-', '')} theme`}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
      
      {/* Horizontal Scroll for the Board */}
      <div className="overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 md:-mx-8 md:px-8">
        <div className="flex space-x-6 min-w-max">
          {DAYS.map(day => (
            <DayColumn 
              key={day} 
              day={day} 
              tasks={tasks.filter(t => t.day_of_week === day)} 
              onToggle={handleToggle}
              onDelete={handleDelete}
              onAddTask={handleAddTask}
            />
          ))}
        </div>
      </div>

      <AnalyticsDashboard analytics={analytics} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-white/10 dark:bg-black/30 backdrop-blur-xl border border-slate-200 dark:border-white/20 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 z-50 text-slate-900 dark:text-white font-medium"
          >
            <span className="text-xl">🎉</span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag Overlay for smoother visual rendering */}
      <DragOverlay>
        {activeTask ? (
          <div className="opacity-90 transform scale-105 rotate-2">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<App />);

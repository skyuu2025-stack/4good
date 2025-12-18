
import React, { useState, useEffect } from 'react';
import { DayState, Task } from '../types';
import { brainService } from '../geminiService';

interface DashboardProps {
  state: DayState;
  onUpdate: (daily: Task[], weekly: Task[]) => void;
  onEndDay: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onUpdate, onEndDay }) => {
  const [dump, setDump] = useState('');
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleTask = (list: 'daily' | 'weekly', id: string) => {
    const daily = [...state.dailyFour];
    const weekly = [...state.weeklyBacklog];
    if (list === 'daily') {
      const t = daily.find(x => x.id === id);
      if (t) t.completed = !t.completed;
    } else {
      const t = weekly.find(x => x.id === id);
      if (t) t.completed = !t.completed;
    }
    onUpdate(daily, weekly);
  };

  const handleBrainSwitch = async () => {
    if (!dump.trim()) return;
    setLoading(true);
    try {
      const res = await brainService.analyzeThoughts(dump);
      const newDaily = res.dailyTasks.map((t: string) => ({ id: Math.random().toString(36), text: t, completed: false, timestamp: Date.now() }));
      const newWeekly = res.weeklyTasks.map((t: string) => ({ id: Math.random().toString(36), text: t, completed: false, timestamp: Date.now() }));
      onUpdate([...state.dailyFour, ...newDaily].slice(0, 4), [...state.weeklyBacklog, ...newWeekly]);
      setDump('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full min-h-screen p-6 flex flex-col gap-8 animate-in fade-in duration-1000">
      <header className="flex justify-between items-center border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">Neural-Pulse</h1>
          <p className="text-xs mono text-blue-500/60 uppercase tracking-[0.3em] mt-1">Operational Environment v2.5</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold mono text-white">{time}</div>
          <button 
            onClick={onEndDay}
            className="mt-2 text-[10px] px-4 py-1.5 border border-red-500/30 text-red-500 hover:bg-red-500/10 rounded-full transition-all uppercase font-bold"
          >
            Shutdown Sequence
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        {/* Main: The Big 4 */}
        <div className="lg:col-span-8 space-y-8">
          <div className="glass rounded-[2rem] p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-bold flex items-center gap-4">
                核心目标 <span className="text-[10px] mono bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded uppercase">Level 1 Priority</span>
              </h2>
              <span className="text-xs text-gray-500 mono">MAX_CAPACITY: 04</span>
            </div>

            <div className="space-y-4">
              {state.dailyFour.map((task, i) => (
                <div 
                  key={task.id}
                  onClick={() => toggleTask('daily', task.id)}
                  className={`group cursor-pointer flex items-center gap-6 p-8 rounded-2xl transition-all border ${task.completed ? 'bg-green-500/5 border-green-500/20 opacity-50' : 'bg-white/[0.03] border-white/5 hover:border-white/20'}`}
                >
                  <div className={`text-2xl font-black mono ${task.completed ? 'text-green-500' : 'text-gray-700'}`}>0{i+1}</div>
                  <span className={`text-xl font-medium flex-1 ${task.completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>{task.text}</span>
                  <div className={`w-6 h-6 rounded-full border-2 ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-800'}`}></div>
                </div>
              ))}
              {state.dailyFour.length === 0 && (
                <div className="py-20 text-center text-gray-600 italic animate-pulse">Waiting for mission profile... Use Brain Switch to initialize.</div>
              )}
            </div>
          </div>

          <div className="glass rounded-[2rem] p-8 focus-ring">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Brain Switch / 意识转移</h3>
            <textarea 
              value={dump}
              onChange={(e) => setDump(e.target.value)}
              placeholder="输入你脑子里的所有杂念，AI将自动提取Big 4和本周计划..."
              className="w-full h-32 bg-transparent text-gray-300 resize-none focus:outline-none text-lg"
            />
            <div className="flex justify-end mt-4">
              <button 
                onClick={handleBrainSwitch}
                disabled={loading || !dump.trim()}
                className="bg-white text-black font-black px-8 py-3 rounded-xl hover:bg-blue-400 transition-all disabled:opacity-20 flex items-center gap-3"
              >
                {loading ? <span className="pulse">PROCESSING...</span> : 'SYNC BRAIN'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar: Weekly */}
        <div className="lg:col-span-4 glass rounded-[2rem] p-8 flex flex-col h-full">
           <div className="flex justify-between items-center mb-8">
              <h2 className="text-lg font-bold">周次级待办</h2>
              <span className="text-[10px] mono text-yellow-500">BACKLOG</span>
           </div>
           <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
             {state.weeklyBacklog.map(task => (
               <div 
                key={task.id}
                onClick={() => toggleTask('weekly', task.id)}
                className={`p-4 rounded-xl border border-white/5 cursor-pointer hover:bg-white/5 transition-all flex items-center gap-3 ${task.completed ? 'opacity-40' : ''}`}
               >
                 <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-gray-600' : 'bg-yellow-600'}`}></div>
                 <span className={`text-sm ${task.completed ? 'line-through' : 'text-gray-300'}`}>{task.text}</span>
               </div>
             ))}
             {state.weeklyBacklog.length === 0 && <p className="text-gray-700 text-xs text-center py-10">Backlog empty. Pure focus.</p>}
           </div>
        </div>
      </div>
      <footer className="text-center pb-6">
        <p className="text-[10px] mono text-gray-700 uppercase tracking-[0.5em]">Work like a machine. No distractions. No cell phone.</p>
      </footer>
    </div>
  );
};

export default Dashboard;

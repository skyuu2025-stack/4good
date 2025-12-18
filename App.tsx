
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, Task, DayState } from './types';
import Dashboard from './components/Dashboard';
import RitualOverlay from './components/RitualOverlay';

const STORAGE_KEY = 'neural_pulse_state';

const App: React.FC = () => {
  const [state, setState] = useState<DayState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {
      isActive: false,
      dailyFour: [],
      weeklyBacklog: [],
      lastReview: null
    };
  });

  const [view, setView] = useState<AppView>(
    state.isActive ? AppView.DASHBOARD : AppView.RITUAL_START
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const startDay = (daily: string[], weekly: string[]) => {
    const dailyTasks: Task[] = daily.map(t => ({ id: Math.random().toString(36).substr(2, 9), text: t, completed: false, timestamp: Date.now() }));
    const weeklyTasks: Task[] = weekly.map(t => ({ id: Math.random().toString(36).substr(2, 9), text: t, completed: false, timestamp: Date.now() }));
    
    setState(prev => ({
      ...prev,
      isActive: true,
      dailyFour: dailyTasks.slice(0, 4),
      weeklyBacklog: [...prev.weeklyBacklog, ...weeklyTasks]
    }));
    setView(AppView.DASHBOARD);
  };

  const endDay = () => {
    setState(prev => ({
      ...prev,
      isActive: false,
      dailyFour: [], // Clear daily
      lastReview: new Date().toISOString()
    }));
    setView(AppView.RITUAL_START);
  };

  const updateTasks = (daily: Task[], weekly: Task[]) => {
    setState(prev => ({ ...prev, dailyFour: daily, weeklyBacklog: weekly }));
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 flex flex-col selection:bg-blue-500/30">
      {view === AppView.RITUAL_START && (
        <RitualOverlay 
          type="start" 
          onComplete={startDay} 
          existingWeekly={state.weeklyBacklog}
        />
      )}
      
      {view === AppView.DASHBOARD && (
        <Dashboard 
          state={state} 
          onUpdate={updateTasks} 
          onEndDay={() => setView(AppView.RITUAL_END)}
        />
      )}

      {view === AppView.RITUAL_END && (
        <RitualOverlay 
          type="end" 
          state={state}
          onComplete={endDay}
          onCancel={() => setView(AppView.DASHBOARD)}
        />
      )}
    </div>
  );
};

export default App;

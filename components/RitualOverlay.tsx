
import React, { useState } from 'react';
import { Task, DayState } from '../types';

interface RitualProps {
  type: 'start' | 'end';
  onComplete: (daily: string[], weekly: string[]) => void;
  onCancel?: () => void;
  state?: DayState;
}

const RitualOverlay: React.FC<RitualProps> = ({ type, onComplete, onCancel, state }) => {
  const [daily, setDaily] = useState(['', '', '', '']);
  const [reflection, setReflection] = useState('');

  const isStart = type === 'start';

  const handleStart = () => {
    const filteredDaily = daily.filter(d => d.trim() !== '');
    onComplete(filteredDaily, []);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-8 animate-in fade-in duration-700">
      <div className="max-w-2xl w-full space-y-16">
        <div className="text-center space-y-4">
          <div className="inline-block px-4 py-1 rounded-full border border-blue-500/20 text-[10px] mono text-blue-500 tracking-widest uppercase mb-4">
            {isStart ? 'Ignition Sequence' : 'De-orbit Burn'}
          </div>
          <h2 className="text-5xl font-black text-white tracking-tighter">
            {isStart ? '今日核心 4 件事' : '执行结果审查'}
          </h2>
          <p className="text-gray-500 max-w-sm mx-auto">
            {isStart 
              ? '拒绝刷手机，拒绝琐事。在这里定义你今天的全部意义。' 
              : '面对现实。完成了多少？不要找借口。'}
          </p>
        </div>

        {isStart ? (
          <div className="space-y-12">
            <div className="space-y-6">
              {daily.map((val, i) => (
                <div key={i} className="group relative">
                  <span className="absolute -left-12 top-1/2 -translate-y-1/2 text-4xl font-black text-white/5 italic group-focus-within:text-blue-500/20 transition-colors">0{i+1}</span>
                  <input 
                    value={val}
                    onChange={e => {
                      const n = [...daily];
                      n[i] = e.target.value;
                      setDaily(n);
                    }}
                    autoFocus={i === 0}
                    placeholder="待命..."
                    className="w-full bg-transparent border-b-2 border-white/5 p-4 text-2xl font-bold focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-900"
                  />
                </div>
              ))}
            </div>
            <button 
              onClick={handleStart}
              className="w-full bg-white text-black py-6 rounded-2xl text-xl font-black hover:bg-blue-500 hover:text-white transition-all transform active:scale-95"
            >
              开始任务 (ENGAGE)
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="glass rounded-3xl p-8 space-y-4">
              {state?.dailyFour.map(t => (
                <div key={t.id} className="flex justify-between items-center">
                  <span className={t.completed ? 'text-green-500' : 'text-red-500'}>{t.text}</span>
                  <span className="text-[10px] mono text-gray-700">{t.completed ? 'SUCCESS' : 'FAILURE'}</span>
                </div>
              ))}
            </div>
            <textarea 
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              placeholder="今日复盘... 哪里可以更快？"
              className="w-full h-32 bg-white/5 rounded-2xl p-6 text-gray-300 focus:outline-none"
            />
            <div className="flex gap-4">
              <button onClick={onCancel} className="flex-1 py-4 text-gray-600 hover:text-white transition-colors">取消</button>
              <button onClick={() => onComplete([], [])} className="flex-[2] bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-500 transition-all">确认关闭电脑并睡觉</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RitualOverlay;

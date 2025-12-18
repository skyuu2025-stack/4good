
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  timestamp: number;
}

export interface DayState {
  isActive: boolean;
  dailyFour: Task[];
  weeklyBacklog: Task[];
  lastReview: string | null;
}

export enum AppView {
  RITUAL_START = 'RITUAL_START',
  DASHBOARD = 'DASHBOARD',
  RITUAL_END = 'RITUAL_END'
}

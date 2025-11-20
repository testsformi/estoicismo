export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
  isThinking?: boolean;
  audioData?: string; // Base64 encoded audio
}

export interface DecisionState {
  isLoading: boolean;
  messages: Message[];
  error: string | null;
}

export enum DecisionFramework {
  GENERAL = 'General Logic',
  EISENHOWER = 'Eisenhower Matrix',
  PARETO = 'Pareto Principle (80/20)',
  COST_BENEFIT = 'Cost-Benefit Analysis',
}
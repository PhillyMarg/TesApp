import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface User {
  id: string;
  name: string;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  credits: number;
  win_streak: number;
  lose_streak: number;
  joined_at: string;
}

export interface Bet {
  id: string;
  group_id: string;
  creator_id: string;
  type: 'yesno' | 'overunder' | 'guess';
  title: string;
  description: string;
  wager: number;
  line: string;
  deadline: string;
  settled: boolean;
  correct_answer: string;
  created_at: string;
}

export interface BetParticipant {
  id: string;
  bet_id: string;
  user_id: string;
  choice: string;
  value: string;
  is_winner: boolean;
  placed_at: string;
}

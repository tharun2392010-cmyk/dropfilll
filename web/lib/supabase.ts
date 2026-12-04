import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock-supabase.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isMockMode = !process.env.NEXT_PUBLIC_SUPABASE_URL;

// Mock database helper for development and testing without live Supabase setup
export interface UserProfile {
  id: string;
  email: string;
  licenseKey: string;
  plan: 'free' | 'pro';
  creditsRemaining: number;
}

export interface SyncLogEntry {
  id: string;
  userId: string;
  orderId: string;
  portalUrl: string;
  status: 'success' | 'failed';
  timestamp: string;
}

// LocalStorage-based mock store for frontend persistence
export function getMockProfile(email = 'user@example.com'): UserProfile {
  if (typeof window === 'undefined') {
    return {
      id: 'usr_123',
      email,
      licenseKey: 'STP-PRO-9876-ABCD',
      plan: 'pro',
      creditsRemaining: 999,
    };
  }
  const stored = localStorage.getItem('stp_profile');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // fallback
    }
  }
  const defaultProfile: UserProfile = {
    id: 'usr_123',
    email,
    licenseKey: 'STP-PRO-9876-ABCD',
    plan: 'free',
    creditsRemaining: 15,
  };
  localStorage.setItem('stp_profile', JSON.stringify(defaultProfile));
  return defaultProfile;
}

export function updateMockProfile(profile: UserProfile): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('stp_profile', JSON.stringify(profile));
  }
}

export function getMockLogs(): SyncLogEntry[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('stp_logs');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // fallback
    }
  }
  const defaultLogs: SyncLogEntry[] = [
    {
      id: 'log_1',
      userId: 'usr_123',
      orderId: 'ORD-1001',
      portalUrl: 'https://supplier-portal.com/orders',
      status: 'success',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'log_2',
      userId: 'usr_123',
      orderId: 'ORD-1002',
      portalUrl: 'https://supplier-portal.com/orders',
      status: 'success',
      timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
  ];
  localStorage.setItem('stp_logs', JSON.stringify(defaultLogs));
  return defaultLogs;
}

export function addMockLog(entry: Omit<SyncLogEntry, 'id' | 'timestamp'>): SyncLogEntry {
  const logs = getMockLogs();
  const newEntry: SyncLogEntry = {
    ...entry,
    id: 'log_' + Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
  };
  logs.unshift(newEntry);
  if (typeof window !== 'undefined') {
    localStorage.setItem('stp_logs', JSON.stringify(logs));
  }
  return newEntry;
}

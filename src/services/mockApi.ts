
import { User, Admin, MOCK_USERS, MOCK_ADMINS, normalizeUserStatus } from './mockUserData';

// Re-export types for convenience
export type { User, Admin };
export type AuthUser = User | Admin;

export interface SystemStats {
  activeUsers: number;
  aiRequests: number;
  systemHealth: 'optimal' | 'degraded' | 'maintenance';
  lastUpdated: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'info' | 'warning' | 'error';
}

export interface ActiveUser {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: 'online' | 'offline';
}

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to generate avatar (UI only)
export const getAvatar = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff`;

let currentStats: SystemStats = {
  activeUsers: MOCK_USERS.filter(u => u.status === 'active').length + 1200, // Base + actual
  aiRequests: 84321,
  systemHealth: 'optimal',
  lastUpdated: new Date().toISOString(),
};

export const MockApiService = {
  // --- AUTHENTICATION ---

  login: async (email: string): Promise<AuthUser> => {
    await delay(800);

    // Check Admins first
    const admin = MOCK_ADMINS.find(a => a.email.toLowerCase() === email.toLowerCase());
    if (admin) {
      return admin;
    }

    // Check Users
    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      // Auto-update status based on sub expiry
      return normalizeUserStatus(user);
    }

    throw new Error('Invalid credentials');
  },

  register: async (name: string, email: string): Promise<User> => {
    await delay(1000);

    // Check duplicates
    if (MOCK_ADMINS.some(a => a.email === email) || MOCK_USERS.some(u => u.email === email)) {
      throw new Error('User already exists');
    }

    const newUser: User = {
      id: `u${Date.now()}`,
      name,
      email,
      role: 'user',
      status: 'active', // Account created, but might need sub
      subscription: {
        status: 'expired', // Default to expired until they pay
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(), // Immediate expiry
      },
      createdAt: new Date().toISOString(),
    };

    MOCK_USERS.push(newUser);
    return newUser;
  },

  activateSubscription: async (email: string): Promise<User> => {
    await delay(1500); // Simulate payment processing

    const userIndex = MOCK_USERS.findIndex(u => u.email === email);
    if (userIndex === -1) throw new Error('User not found');

    const now = new Date();
    const nextYear = new Date();
    nextYear.setFullYear(now.getFullYear() + 1);

    const updatedUser: User = {
      ...MOCK_USERS[userIndex],
      status: 'active',
      subscription: {
        status: 'active',
        startDate: now.toISOString().split('T')[0],
        endDate: nextYear.toISOString().split('T')[0],
      }
    };

    MOCK_USERS[userIndex] = updatedUser;
    return updatedUser;
  },

  // --- DASHBOARD DATA ---

  getSystemStats: async (): Promise<SystemStats> => {
    await delay(300);
    // Slight randomization
    currentStats = {
      ...currentStats,
      activeUsers: Math.max(0, currentStats.activeUsers + (Math.floor(Math.random() * 5) - 2)),
      aiRequests: currentStats.aiRequests + Math.floor(Math.random() * 10),
      lastUpdated: new Date().toISOString()
    };
    return { ...currentStats };
  },

  getActiveUsers: async (): Promise<ActiveUser[]> => { // Returns UI friendly format
    await delay(500);
    // Mix of real mock users and randoms for display volume
    const recentUsers = MOCK_USERS.slice(0, 5).map(u => ({
      id: u.id,
      name: u.name,
      role: u.role,
      avatar: getAvatar(u.name),
      status: (Math.random() > 0.3 ? 'online' : 'offline') as ActiveUser['status'],
    }));
    return recentUsers;
  },

  getRecentActivity: async (): Promise<ActivityLog[]> => {
    await delay(400);
    return [
      { id: '1', action: 'System Backup Completed', user: 'System', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), type: 'info' },
      { id: '2', action: 'Failed Login Attempt', user: 'Unknown IP', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), type: 'warning' },
      { id: '3', action: 'New User Registered', user: 'jane.doe', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), type: 'info' },
    ]
  },

  // --- PROFILE MANAGEMENT ---

  updateProfile: async (userId: string, updates: { name?: string; avatar?: string }): Promise<AuthUser> => {
    await delay(500);

    // Check Admins first
    const adminIndex = MOCK_ADMINS.findIndex(a => a.id === userId);
    if (adminIndex !== -1) {
      const updatedAdmin = {
        ...MOCK_ADMINS[adminIndex],
        ...(updates.name && { name: updates.name }),
      };
      MOCK_ADMINS[adminIndex] = updatedAdmin;
      return updatedAdmin;
    }

    // Check Users
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      const updatedUser = {
        ...MOCK_USERS[userIndex],
        ...(updates.name && { name: updates.name }),
      };
      MOCK_USERS[userIndex] = updatedUser;
      return normalizeUserStatus(updatedUser);
    }

    throw new Error('User not found');
  }
};

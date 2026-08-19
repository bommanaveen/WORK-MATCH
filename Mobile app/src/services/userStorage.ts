import { Platform } from 'react-native';

export interface UserAccount {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: 'customer' | 'worker';
  rating?: string | number;
  response_rate?: number;
  category?: string;
  location?: string;
  profile_photo?: string;
  earningsTotal?: number;
  earningsBalance?: number;
  completedJobs?: number;
  token?: string;
}

const STORAGE_KEY_USERS = 'workmatch_registered_users_db_v2';
const STORAGE_KEY_CURRENT_USER = 'workmatch_current_user_v2';

// Initial Seed Users with Individual Worker Account Stats
const INITIAL_DEMO_USERS: UserAccount[] = [
  {
    id: 1,
    name: 'Priya Sharma',
    email: 'customer@workmatch.com',
    password: 'password123',
    phone: '+91 98765 43210',
    role: 'customer',
    location: 'Chennai, Tamil Nadu',
  },
  {
    id: 2,
    name: 'Ravi Kumar',
    email: 'worker@workmatch.com',
    password: 'password123',
    phone: '+91 98765 12345',
    role: 'worker',
    category: 'Electrician',
    location: 'Chennai, Tamil Nadu',
    rating: '4.8',
    earningsTotal: 14500,
    earningsBalance: 18000,
    completedJobs: 20,
  },
  {
    id: 3,
    name: 'Suresh Babu',
    email: 'suresh.plumber@workmatch.com',
    password: 'password123',
    phone: '+91 98123 45678',
    role: 'worker',
    category: 'Plumber',
    location: 'Chennai, Tamil Nadu',
    rating: '4.7',
    earningsTotal: 9800,
    earningsBalance: 6500,
    completedJobs: 14,
  },
  {
    id: 4,
    name: 'Manikandan',
    email: 'manikandan.carpenter@workmatch.com',
    password: 'password123',
    phone: '+91 97654 32109',
    role: 'worker',
    category: 'Carpenter',
    location: 'Chennai, Tamil Nadu',
    rating: '4.9',
    earningsTotal: 19200,
    earningsBalance: 12400,
    completedJobs: 28,
  },
  {
    id: 5,
    name: 'Arun Kumar',
    email: 'arun.ac@workmatch.com',
    password: 'password123',
    phone: '+91 98765 99887',
    role: 'worker',
    category: 'AC Technician',
    location: 'Chennai, Tamil Nadu',
    rating: '4.6',
    earningsTotal: 13100,
    earningsBalance: 8900,
    completedJobs: 19,
  },
];

// Memory fallback store for non-web React Native environments
let memoryUserDatabase: UserAccount[] = [...INITIAL_DEMO_USERS];
let memoryCurrentUser: UserAccount | null = null;
let memoryBookings: any[] = [];

// Helper to check if Web LocalStorage is available
const isLocalStorageAvailable = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch (e) {
    return false;
  }
};

export const userStorage = {
  // Load all registered users from database
  getRegisteredUsers: (): UserAccount[] => {
    if (isLocalStorageAvailable()) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY_USERS);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Ensure demo accounts are included
            const merged = [...parsed];
            for (const demoUser of INITIAL_DEMO_USERS) {
              if (!merged.some(u => u.email.toLowerCase() === demoUser.email.toLowerCase())) {
                merged.push(demoUser);
              }
            }
            memoryUserDatabase = merged;
            return merged;
          }
        }
      } catch (err) {
        console.log('[UserStorage] Error loading from localStorage:', err);
      }
    }
    return memoryUserDatabase;
  },

  // Save a new or updated user to database without losing profile_photo or stats
  saveUser: (user: UserAccount): UserAccount[] => {
    const normalizedEmail = user.email.trim().toLowerCase();
    const currentUsers = userStorage.getRegisteredUsers();
    const existing = currentUsers.find(u => u.email.toLowerCase() === normalizedEmail);

    const cleanUser: UserAccount = {
      ...(existing || {}),
      ...user,
      email: normalizedEmail,
      profile_photo: (user.profile_photo !== undefined && user.profile_photo !== null) ? user.profile_photo : existing?.profile_photo,
    };

    const filtered = currentUsers.filter(u => u.email.toLowerCase() !== normalizedEmail);
    const updatedUsers = [cleanUser, ...filtered];

    memoryUserDatabase = updatedUsers;

    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
        console.log(`[UserStorage] User "${cleanUser.email}" (Photo: ${cleanUser.profile_photo ? 'Saved' : 'None'}) updated in persistent database.`);
      } catch (err) {
        console.log('[UserStorage] Error saving to localStorage:', err);
      }
    }

    return updatedUsers;
  },

  // Find user by email (case-insensitive)
  findUserByEmail: (email: string): UserAccount | undefined => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = userStorage.getRegisteredUsers();
    return users.find(u => u.email.toLowerCase() === normalizedEmail);
  },

  // Save currently logged-in session user
  saveCurrentUserSession: (user: UserAccount | null) => {
    memoryCurrentUser = user;
    if (isLocalStorageAvailable()) {
      try {
        if (user) {
          window.localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
        } else {
          window.localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
        }
      } catch (err) {
        console.log('[UserStorage] Error saving session to localStorage:', err);
      }
    }
  },

  // Get currently logged-in session user
  getCurrentUserSession: (): UserAccount | null => {
    if (isLocalStorageAvailable()) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY_CURRENT_USER);
        if (raw) {
          return JSON.parse(raw);
        }
      } catch (err) {
        console.log('[UserStorage] Error reading session from localStorage:', err);
      }
    }
    return memoryCurrentUser;
  },

  // Clear session on logout
  clearSession: () => {
    userStorage.saveCurrentUserSession(null);
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.removeItem('access_token');
        window.localStorage.removeItem('token');
        window.localStorage.removeItem('authToken');
        window.localStorage.removeItem('workmatch_token');
        
        // Strip tokens from the database list of registered users as well
        const raw = window.localStorage.getItem(STORAGE_KEY_USERS);
        if (raw) {
          const users = JSON.parse(raw);
          if (Array.isArray(users)) {
            const cleanUsers = users.map((u: any) => {
              if (u && u.token) {
                const { token, ...rest } = u;
                return rest;
              }
              return u;
            });
            window.localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(cleanUsers));
          }
        }
        console.log('[UserStorage] Session tokens cleared from localStorage.');
      } catch (e) {
        console.log('Error clearing tokens from localStorage:', e);
      }
    }
  },

  // Generate deterministic 4‑digit OTP for a booking (unchanged)
  generateBookingOtp: (bookingId: string): string => {
    let hash = 0;
    for (let i = 0; i < bookingId.length; i++) {
      hash = (hash << 5) - hash + bookingId.charCodeAt(i);
      hash |= 0;
    }
    const pin = Math.abs(hash % 9000) + 1000;
    return pin.toString();
  },

  // New: Generate deterministic OTP tied to a customer (email or unique identifier)
  generateCustomerOtp: (customerKey: string): string => {
    let hash = 0;
    for (let i = 0; i < customerKey.length; i++) {
      hash = (hash << 5) - hash + customerKey.charCodeAt(i);
      hash |= 0;
    }
    const pin = Math.abs(hash % 9000) + 1000;
    return pin.toString();
  },

  // Wallet Balance Storage
  getWalletBalance: (email?: string): number => {
    let userEmail = email;
    if (!userEmail) {
      const session = userStorage.getCurrentUserSession();
      if (session) userEmail = session.email;
    }
    const key = userEmail ? `workmatch_wallet_balance_${userEmail.toLowerCase().trim()}` : 'workmatch_wallet_balance';
    if (isLocalStorageAvailable()) {
      try {
        const val = window.localStorage.getItem(key);
        if (val) return parseInt(val, 10);
      } catch (e) {
        // fallback
      }
    }
    return 1250; // default initial balance ₹1,250
  },

  setWalletBalance: (newBalance: number, email?: string) => {
    let userEmail = email;
    if (!userEmail) {
      const session = userStorage.getCurrentUserSession();
      if (session) userEmail = session.email;
    }
    const key = userEmail ? `workmatch_wallet_balance_${userEmail.toLowerCase().trim()}` : 'workmatch_wallet_balance';
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.setItem(key, newBalance.toString());
      } catch (e) {
        // fallback
      }
    }
  },

  // Save bookings to persistent local storage
  saveBookings: (bookings: any[]) => {
    memoryBookings = bookings;
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.setItem('workmatch_bookings_v2', JSON.stringify(bookings));
      } catch (e) {
        console.log('Error saving bookings to localStorage:', e);
      }
    }
  },

  // Get bookings from persistent local storage
  getBookings: (): any[] => {
    if (isLocalStorageAvailable()) {
      try {
        const raw = window.localStorage.getItem('workmatch_bookings_v2');
        if (raw) {
          return JSON.parse(raw);
        }
      } catch (e) {
        console.log('Error reading bookings from localStorage:', e);
      }
    }
    return memoryBookings;
  },
};


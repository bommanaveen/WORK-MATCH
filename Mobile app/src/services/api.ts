import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { userStorage } from './userStorage';

// Auto-detect base URL depending on Android emulator vs iOS/web
const getBaseUrl = () => {
  // 1. Try expo-linking createURL (highly reliable on physical devices running via Expo Go)
  try {
    const url = Linking.createURL('/');
    const match = url.match(/[\/]+([0-9\.]+)/);
    if (match && match[1] && match[1] !== '127.0.0.1' && match[1] !== 'localhost') {
      console.log(`[API] Dynamic IP via expo-linking createURL: ${match[1]}`);
      return `http://${match[1]}:8000`;
    }
  } catch (e) {
    console.log('[API] Error getting IP from expo-linking:', e);
  }
  const experienceUrl = Constants.experienceUrl || (Constants.manifest as any)?.experienceUrl;
  if (experienceUrl) {
    const match = experienceUrl.match(/[\/]+([0-9\.]+)/);
    if (match && match[1]) {
      console.log(`[API] Dynamic IP via experienceUrl: ${match[1]}`);
      return `http://${match[1]}:8000`;
    }
  }

  // 2. Try hostUri
  const hostUri = Constants.expoConfig?.hostUri || (Constants.manifest as any)?.hostUri;
  if (hostUri) {
    const devIp = hostUri.split(':').shift();
    if (devIp) {
      console.log(`[API] Dynamic Dev IP detected via hostUri: ${devIp}`);
      return `http://${devIp}:8000`;
    }
  }

  // 3. Try debuggerHost (from older Expo specifications)
  const debuggerHost = (Constants.manifest as any)?.debuggerHost || (Constants.manifest2 as any)?.extra?.expoGo?.debuggerHost;
  if (debuggerHost) {
    const devIp = debuggerHost.split(':').shift();
    if (devIp) {
      console.log(`[API] Dynamic IP detected via debuggerHost: ${devIp}`);
      return `http://${devIp}:8000`;
    }
  }

  // 4. Platform fallbacks
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://127.0.0.1:8000';
};

export const API_BASE_URL = getBaseUrl();

let authToken: string | null = null;
let djangoOnline = false;

// Connection checker for C:\Users\BOMMA\OneDrive\Desktop\WORK MATCH\backend
export const checkDjangoConnection = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2500); // 2.5s timeout
    const response = await fetch(`${API_BASE_URL}/api/workers/categories/`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(id);
    djangoOnline = response.status === 200 || response.status === 401 || response.status === 403;
    if (djangoOnline) {
      console.log(`[API] Connected to Django backend at C:\\Users\\BOMMA\\OneDrive\\Desktop\\WORK MATCH\\backend (${API_BASE_URL})`);
    }
  } catch (err) {
    djangoOnline = false;
    console.log('[API] Backend offline. Run "python manage.py runserver 0.0.0.0:8000" in C:\\Users\\BOMMA\\OneDrive\\Desktop\\WORK MATCH\\backend to allow mobile access.');
  }
  return djangoOnline;
};

export const isDjangoOnline = () => djangoOnline;

const fetchWithAuth = async (path: string, options: any = {}) => {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {}),
  } as any;

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || `API Error: ${response.status}`);
  }

  return response.json();
};

export const apiService = {
  getAccessToken: () => authToken,
  setAccessToken: (token: string | null) => {
    authToken = token;
  },
  // 1. Auth API
  login: async (email = 'customer0@example.com', password = 'password123') => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const data = await fetchWithAuth('/api/auth/login/', {
        method: 'POST',
        body: { email: cleanEmail, password },
      });
      if (data.tokens && data.tokens.access) {
        authToken = data.tokens.access;
        djangoOnline = true;
      } else if (data.access) {
        authToken = data.access;
        djangoOnline = true;
      }
      if (data.user) {
        if (data.user.profile_photo && data.user.profile_photo.includes('127.0.0.1:8000')) {
          data.user.profile_photo = data.user.profile_photo.replace(/http[s]?:\/\/127\.0\.0\.1:8000/g, API_BASE_URL);
        }
        userStorage.saveUser(data.user);
      }
      return data;
    } catch (error) {
      console.log('[API] Django login endpoint unavailable, checking persistent database...');
      // Fallback check against persistent local database
      const foundUser = userStorage.findUserByEmail(cleanEmail);
      if (foundUser) {
        if (foundUser.password === password) {
          return { user: foundUser, access: 'mock_token_' + Date.now() };
        }
      }
      throw error;
    }
  },

  register: async (userData: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: 'customer' | 'worker';
    category?: string;
    otp?: string;
  }) => {
    const cleanEmail = userData.email.trim().toLowerCase();
    const newUser = {
      ...userData,
      email: cleanEmail,
      role: userData.role || 'customer',
    };

    try {
      const data = await fetchWithAuth('/api/auth/register/', {
        method: 'POST',
        body: {
          name: userData.name,
          email: cleanEmail,
          password: userData.password,
          password2: userData.password,
          phone: userData.phone || '',
          role: userData.role || 'customer',
          skills: userData.category || '',
          otp: userData.otp || '',
        },
      });
      if (data.tokens && data.tokens.access) {
        authToken = data.tokens.access;
        djangoOnline = true;
      }
      if (data.user) {
        if (data.user.profile_photo && data.user.profile_photo.includes('127.0.0.1:8000')) {
          data.user.profile_photo = data.user.profile_photo.replace(/http[s]?:\/\/127\.0\.0\.1:8000/g, API_BASE_URL);
        }
        userStorage.saveUser(data.user);
      }
      return data;
    } catch (error: any) {
      console.log('[API] Django registration API call failed:', error);
      
      const errorMsg = error?.message || '';
      const isNetworkError = error instanceof TypeError || 
                             errorMsg.toLowerCase().includes('network') ||
                             errorMsg.toLowerCase().includes('failed to fetch') ||
                             errorMsg.toLowerCase().includes('abort');
      
      // If it's a response error (e.g. wrong OTP, email already exists), propagate it.
      // Do NOT create the user in local storage.
      if (!isNetworkError) {
        throw error;
      }
      
      console.log('[API] Network/Server connectivity issue. Falling back to local offline registration.');
    }

    // Offline / Network failure fallback
    userStorage.saveUser(newUser);
    return { user: newUser, access: 'mock_token_' + Date.now() };
  },

  sendOtp: async (email: string, type: 'register' | 'reset') => {
    try {
      const data = await fetchWithAuth('/api/auth/send-otp/', {
        method: 'POST',
        body: { email, type },
      });
      djangoOnline = true;
      return data;
    } catch (error) {
      console.log('[API] Django send-otp endpoint error:', error);
      throw error;
    }
  },

  verifyOtp: async (email: string, otp: string) => {
    try {
      const data = await fetchWithAuth('/api/auth/verify-otp/', {
        method: 'POST',
        body: { email, otp },
      });
      djangoOnline = true;
      return data;
    } catch (error) {
      console.log('[API] Django verify-otp endpoint error:', error);
      throw error;
    }
  },

  resetPassword: async (email: string, otp: string, password2: string) => {
    try {
      const data = await fetchWithAuth('/api/auth/forgot-password/', {
        method: 'POST',
        body: { email, otp, password: password2, password2 },
      });
      djangoOnline = true;
      return data;
    } catch (error) {
      console.log('[API] Django forgot-password endpoint error:', error);
      throw error;
    }
  },

  fetchMe: async () => {
    if (!djangoOnline) return null;
    try {
      return await fetchWithAuth('/api/auth/me/');
    } catch (e) {
      return null;
    }
  },

  logout: () => {
    authToken = null;
  },

  // 2. Workers API
  fetchWorkers: async () => {
    if (!djangoOnline) return null;
    try {
      const data = await fetchWithAuth('/api/workers/workerprofile/');
      const list = Array.isArray(data) ? data : (data?.results || []);
      // Map DRF schema to our front-end worker structure
      const filteredList = list.filter((profile: any) => {
        const userEmail = profile.user_email || (profile.user && typeof profile.user === 'object' ? profile.user.email : null) || '';
        return !userEmail.toLowerCase().endsWith('@example.com');
      });

      return filteredList.map((profile: any) => {
        const categoryName = profile.skills_summary || profile.category_name || 'Electrician';
        const userId = profile.user ? (typeof profile.user === 'object' ? profile.user.id : profile.user) : profile.id;
        const userName = profile.user_name || (profile.user && typeof profile.user === 'object' ? profile.user.name : null) || 'Verified Worker';
        const userEmail = profile.user_email || (profile.user && typeof profile.user === 'object' ? profile.user.email : null) || 'worker@workmatch.com';
        const userPhone = profile.user_phone || (profile.user && typeof profile.user === 'object' ? profile.user.phone : null) || '+91 99999 99999';
        
        let photoUrl = profile.user_image || profile.profile_photo || (profile.user && typeof profile.user === 'object' ? profile.user.profile_photo : null);
        if (photoUrl && !photoUrl.startsWith('http') && !photoUrl.startsWith('blob:') && !photoUrl.startsWith('data:')) {
          if (photoUrl.startsWith('/')) {
            photoUrl = `${API_BASE_URL}${photoUrl}`;
          } else {
            photoUrl = `${API_BASE_URL}/media/${photoUrl}`;
          }
        }

        return {
          id: 'w_api_' + userId,
          apiId: userId,
          name: userName,
          category: categoryName,
          rating: profile.rating ? parseFloat(profile.rating).toFixed(1) : '4.8',
          distance: `${(Math.random() * 4 + 1).toFixed(1)} km away`,
          experience: `${profile.experience_years || '5'}+ Years Exp.`,
          hourlyRate: `₹${profile.hourly_rate || '500'}`,
          reviews: profile.total_reviews || '120',
          phone: userPhone,
          email: userEmail,
          bio: profile.bio || 'Verified worker ready to serve.',
          image: photoUrl ? { uri: photoUrl } : (
            categoryName.toLowerCase().includes('plumb') ? require('@/assets/images/worker_plumber.png') :
            categoryName.toLowerCase().includes('electr') ? require('@/assets/images/worker_electrician.png') :
            categoryName.toLowerCase().includes('carp') ? require('@/assets/images/worker_carpenter.png') :
            categoryName.toLowerCase().includes('ac') ? require('@/assets/images/worker_ac.png') :
            require('@/assets/images/worker_painter.png')
          ),
        };
      });
    } catch (error) {
      console.log('[API] Error fetching workers from Django:', error);
      return null;
    }
  },

  // 3. Bookings API (Full CRUD pointing to Django bookings app)
  fetchMyBookings: async () => {
    if (!djangoOnline) return null;
    try {
      const responseData = await fetchWithAuth('/api/bookings/');
      let list = [];
      if (Array.isArray(responseData)) {
        list = responseData;
      } else if (responseData && Array.isArray(responseData.results)) {
        list = responseData.results;
      }
      return list.map((b: any) => ({
        id: 'b_api_' + b.id,
        apiId: b.id,
        service: b.service_name,
        bookingId: b.booking_id,
        address: b.address,
        date: b.date || '18 May 2024',
        time: b.time_slot || '10:00 AM',
        status: b.status || 'upcoming',
        price: b.price,
        worker: b.worker || null,
        customer: b.customer || null,
        paymentType: b.paymentType || 'Cash on Service',
        workerName: b.workerName || 'Assigned Expert',
        workerRating: b.workerRating || '4.8',
        workerReviews: b.workerReviews || '230',
        workerRole: b.workerRole || 'Technician',
        workerExp: b.workerExp || '5+ Years Exp.',
        workerPhone: b.workerPhone || b.worker_phone || '+91 99999 99999',
        customerName: b.customer_name || b.customerName || 'Priya Sharma',
        customerPhone: b.customer_phone || b.customerPhone || '+91 99999 99999',
        categoryName: b.category_name || b.categoryName || '',
        workerImage: b.workerImage ? { uri: b.workerImage } : (
          b.service_name?.toLowerCase().includes('plumb') ? require('@/assets/images/worker_plumber.png') :
          b.service_name?.toLowerCase().includes('electr') ? require('@/assets/images/worker_electrician.png') :
          b.service_name?.toLowerCase().includes('carp') ? require('@/assets/images/worker_carpenter.png') :
          b.service_name?.toLowerCase().includes('ac') ? require('@/assets/images/worker_ac.png') :
          require('@/assets/images/worker_painter.png')
        ),
        icon: b.service_name?.toLowerCase().includes('plumb') ? 'water-pump' : 
              b.service_name?.toLowerCase().includes('electric') ? 'lightning-bolt' :
              b.service_name?.toLowerCase().includes('carpenter') ? 'hammer' :
              b.service_name?.toLowerCase().includes('ac') ? 'air-conditioner' : 'brush',
      }));
    } catch (error) {
      console.log('[API] Error fetching bookings from Django:', error);
      return null;
    }
  },

  createBooking: async (bookingData: {
    categoryName: string;
    title: string;
    description: string;
    location: string;
    budget: number;
    startDate: string;
    bookingId?: string;
    timeSlot?: string;
    paymentMethod?: string;
    workerId?: number | string;
  }) => {
    if (!djangoOnline) return null;
    try {
      let categoriesList = [];
      try {
        const responseData = await fetchWithAuth('/api/workers/categories/');
        if (Array.isArray(responseData)) {
          categoriesList = responseData;
        } else if (responseData && Array.isArray(responseData.results)) {
          categoriesList = responseData.results;
        }
      } catch (e) {
        categoriesList = [];
      }
      
      const cleanCatName = bookingData.categoryName.toLowerCase();
      const matchedCat = categoriesList.find((c: any) => {
        const dbName = c.name.toLowerCase();
        return dbName.includes(cleanCatName) || 
               cleanCatName.includes(dbName) ||
               (dbName.startsWith('electr') && cleanCatName.startsWith('electr')) ||
               (dbName.startsWith('carpen') && cleanCatName.startsWith('carpen'));
      }) || categoriesList[0];

      // Helper to parse dates like "Today", "Tomorrow" or "12 May 2024" to valid "YYYY-MM-DD"
      let formattedDate = '2026-07-22';
      try {
        const dateStr = bookingData.startDate || '';
        if (dateStr.toLowerCase().includes('today') || dateStr.toLowerCase().includes('select')) {
          const d = new Date();
          formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        } else if (dateStr.toLowerCase().includes('tomorrow')) {
          const d = new Date();
          d.setDate(d.getDate() + 1);
          formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        } else {
          const parsed = Date.parse(dateStr);
          if (!isNaN(parsed)) {
            const d = new Date(parsed);
            formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          }
        }
      } catch (dateErr) {
        console.log('[API] Error formatting booking date:', dateErr);
      }

      let cleanWorkerId: number | null = null;
      if (bookingData.workerId) {
        const wIdStr = String(bookingData.workerId);
        if (wIdStr.startsWith('w_api_')) {
          cleanWorkerId = parseInt(wIdStr.replace('w_api_', ''), 10) || null;
        } else if (/^\d+$/.test(wIdStr)) {
          cleanWorkerId = parseInt(wIdStr, 10);
        } else {
          // Map mock string IDs ('w1', 'w2', etc.) to seeded database primary keys
          const mockEmails: Record<string, string> = {
            'w1': 'worker@workmatch.com',
            'w2': 'suresh.plumber@workmatch.com',
            'w3': 'manikandan.carpenter@workmatch.com',
            'w4': 'arun.ac@workmatch.com',
          };
          const targetEmail = mockEmails[wIdStr];
          if (targetEmail) {
            try {
              const workers = await apiService.fetchWorkers();
              if (workers && Array.isArray(workers)) {
                const match = workers.find((w: any) => w.email?.toLowerCase() === targetEmail.toLowerCase());
                if (match && match.apiId) {
                  cleanWorkerId = match.apiId;
                }
              }
            } catch (e) {
              console.log('[API] Error mapping mock worker ID to database ID:', e);
            }
          }
        }
      }

      const payload = {
        category: matchedCat ? matchedCat.id : null,
        service_name: bookingData.title,
        booking_id: bookingData.bookingId || ('#WM' + Math.floor(10000 + Math.random() * 90000)),
        description: bookingData.description || 'Service request',
        address: bookingData.location,
        price: bookingData.budget,
        date: formattedDate,
        time_slot: bookingData.timeSlot || '10:00 AM',
        payment_method: bookingData.paymentMethod || 'cash',
        status: 'upcoming',
        worker: cleanWorkerId,
      };

      const response = await fetchWithAuth('/api/bookings/', {
        method: 'POST',
        body: payload,
      });
      return response;
    } catch (error) {
      console.log('[API] Error creating job booking on Django:', error);
      throw error;
    }
  },

  updateBooking: async (id: number, bookingData: any) => {
    if (!djangoOnline) return null;
    try {
      const response = await fetchWithAuth(`/api/bookings/${id}/`, {
        method: 'PATCH',
        body: bookingData,
      });
      return response;
    } catch (error) {
      console.log('[API] Error updating booking:', error);
      throw error;
    }
  },

  deleteBooking: async (id: number) => {
    if (!djangoOnline) return null;
    try {
      const response = await fetchWithAuth(`/api/bookings/${id}/`, {
        method: 'DELETE',
      });
      return response;
    } catch (error) {
      console.log('[API] Error deleting booking:', error);
      throw error;
    }
  },

  // 4. Chats API
  fetchConversations: async () => {
    if (!djangoOnline) return null;
    try {
      const convos = await fetchWithAuth('/api/chats/conversations/');
      return convos.map((convo: any) => ({
        id: 'c_api_' + convo.user_id,
        apiUserId: convo.user_id,
        name: convo.name || 'User #' + convo.user_id,
        category: 'Technician',
        lastMessage: convo.last_message || 'Hello!',
        time: convo.created_at ? new Date(convo.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Yesterday',
        unread: 0,
        avatar: null,
        type: 'bookings',
        messages: [],
      }));
    } catch (error) {
      console.log('[API] Error fetching conversations:', error);
      return null;
    }
  },

  fetchMessages: async (otherUserId: number) => {
    if (!djangoOnline) return null;
    try {
      const msgs = await fetchWithAuth(`/api/chats/?user_id=${otherUserId}`);
      return msgs.map((msg: any) => ({
        id: 'm_api_' + msg.id,
        text: msg.message,
        time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSender: msg.sender !== otherUserId,
      }));
    } catch (error) {
      console.log('[API] Error fetching messages:', error);
      return null;
    }
  },

  sendMessage: async (otherUserId: number, messageText: string) => {
    if (!djangoOnline) return null;
    try {
      const response = await fetchWithAuth('/api/chats/', {
        method: 'POST',
        body: {
          receiver: otherUserId,
          message: messageText,
        },
      });
      return response;
    } catch (error) {
      console.log('[API] Error sending message:', error);
      throw error;
    }
  },
  uploadProfilePhoto: async (photoUri: string) => {
    if (!djangoOnline) {
      console.log('[API] Offline mode: profile photo updated locally');
      return { success: true, photoUrl: photoUri };
    }
    try {
      const formData = new FormData();
      const filename = photoUri.split('/').pop() || 'profile.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      if (Platform.OS === 'web') {
        try {
          if (photoUri.startsWith('blob:') || photoUri.startsWith('data:')) {
            const blobRes = await fetch(photoUri);
            const blob = await blobRes.blob();
            formData.append('profile_image', blob, filename);
          } else {
            formData.append('profile_image', photoUri);
          }
        } catch (blobErr) {
          console.log('[API] Error converting web photo URI to binary blob:', blobErr);
          formData.append('profile_image', photoUri);
        }
        formData.append('profile_photo', photoUri);
      } else {
        formData.append('profile_image', {
          uri: photoUri,
          name: filename,
          type,
        } as any);
        formData.append('profile_photo', photoUri);
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/me/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${authToken || ''}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const jsonRes = await fetchWithAuth('/api/auth/me/', {
          method: 'PATCH',
          body: { profile_photo: photoUri },
        });
        return jsonRes;
      }

      return await response.json();
    } catch (error) {
      console.log('[API] Photo upload backend sync error, saved locally:', error);
      return { success: true, photoUrl: photoUri };
    }
  },

  fetchCurrentUser: async () => {
    if (!djangoOnline) return null;
    try {
      const data = await fetchWithAuth('/api/auth/me/');
      if (data && data.profile_photo && data.profile_photo.includes('127.0.0.1:8000')) {
        data.profile_photo = data.profile_photo.replace(/http[s]?:\/\/127\.0\.0\.1:8000/g, API_BASE_URL);
      }
      return data;
    } catch (error) {
      console.log('[API] Error fetching current user profile:', error);
      return null;
    }
  },

  // 5. Update Profile Details in Backend Database
  updateProfile: async (profileData: { name?: string; email?: string; phone?: string; location?: string }) => {
    if (!djangoOnline) return null;
    try {
      const response = await fetchWithAuth('/api/auth/me/', {
        method: 'PATCH',
        body: profileData,
      });
      console.log('[API] User profile updated in Django database:', response);
      return response;
    } catch (error) {
      console.log('[API] Backend sync error updating profile:', error);
      return null;
    }
  },

  // 6. Fetch Payments/Earnings History from Backend Database
  fetchPayments: async () => {
    if (!djangoOnline) return [];
    try {
      const responseData = await fetchWithAuth('/api/payments/');
      if (Array.isArray(responseData)) {
        return responseData;
      } else if (responseData && Array.isArray(responseData.results)) {
        return responseData.results;
      }
      return [];
    } catch (error) {
      console.log('[API] Error fetching payments from Django:', error);
      return [];
    }
  },

  // 7. Notifications API
  fetchNotifications: async () => {
    if (!djangoOnline) return [];
    try {
      const responseData = await fetchWithAuth('/api/notifications/');
      if (Array.isArray(responseData)) {
        return responseData;
      } else if (responseData && Array.isArray(responseData.results)) {
        return responseData.results;
      }
      return [];
    } catch (error) {
      console.log('[API] Error fetching notifications from Django:', error);
      return [];
    }
  },

  markAllNotificationsRead: async () => {
    if (!djangoOnline) return null;
    try {
      return await fetchWithAuth('/api/notifications/mark_all_read/', {
        method: 'POST',
      });
    } catch (error) {
      console.log('[API] Error marking all notifications read:', error);
      return null;
    }
  },

  markNotificationRead: async (id: number) => {
    if (!djangoOnline) return null;
    try {
      return await fetchWithAuth(`/api/notifications/${id}/mark_read/`, {
        method: 'PATCH',
      });
    } catch (error) {
      try {
        return await fetchWithAuth(`/api/notifications/${id}/`, {
          method: 'PATCH',
          body: { is_read: true },
        });
      } catch (err) {
        console.log('[API] Error marking notification read:', err);
        return null;
      }
    }
  },

  // 8. Chat API
  fetchConversations: async () => {
    if (!djangoOnline) return [];
    try {
      return await fetchWithAuth('/api/chats/conversations/');
    } catch (error) {
      console.log('[API] Error fetching conversations:', error);
      return [];
    }
  },

  fetchChatMessages: async (otherUserId: number) => {
    if (!djangoOnline) return [];
    try {
      return await fetchWithAuth(`/api/chats/?user_id=${otherUserId}`);
    } catch (error) {
      console.log('[API] Error fetching chat messages:', error);
      return [];
    }
  },

  sendChatMessage: async (receiverId: number, message: string) => {
    if (!djangoOnline) return null;
    try {
      return await fetchWithAuth('/api/chats/', {
        method: 'POST',
        body: { receiver: receiverId, message: message },
      });
    } catch (error) {
      console.log('[API] Error sending chat message:', error);
      return null;
    }
  },

  markMessagesSeen: async (senderId: number) => {
    if (!djangoOnline) return null;
    try {
      return await fetchWithAuth('/api/chats/mark_seen/', {
        method: 'POST',
        body: { sender_id: senderId },
      });
    } catch (error) {
      console.log('[API] Error marking messages seen:', error);
      return null;
    }
  },
};

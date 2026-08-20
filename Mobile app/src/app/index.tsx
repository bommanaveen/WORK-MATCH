import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  Modal,
  Alert,
  KeyboardAvoidingView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { apiService, checkDjangoConnection, isDjangoOnline, API_BASE_URL } from '../services/api';
import { userStorage, UserAccount } from '../services/userStorage';
import { LiveTrackingModal } from '../components/LiveTrackingModal';
import { OtpVerificationModal } from '../components/OtpVerificationModal';
import { WalletModal } from '../components/WalletModal';
import { IncomingJobAlertModal } from '../components/IncomingJobAlertModal';
import * as Linking from 'expo-linking';

// Helper to open Google Maps navigation for a given address
const openGoogleMaps = (address: string) => {
  if (!address) return;
  const encodedAddress = encodeURIComponent(address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  Linking.openURL(mapsUrl).catch(() => {
    Alert.alert('Google Maps', `Opening map for address: ${address}`);
  });
};


const { width } = Dimensions.get('window');

// Data structures
const CATEGORIES = [
  { id: '1', name: 'Electrician', icon: 'lightning-bolt', library: 'MaterialCommunityIcons' },
  { id: '2', name: 'Plumber', icon: 'water-pump', library: 'MaterialCommunityIcons' },
  { id: '3', name: 'Carpenter', icon: 'hammer', library: 'MaterialCommunityIcons' },
  { id: '4', name: 'AC Repair', icon: 'air-conditioner', library: 'MaterialCommunityIcons' },
  { id: '5', name: 'Painter', icon: 'brush', library: 'MaterialCommunityIcons' },
  { id: '6', name: 'Cleaning', icon: 'broom', library: 'MaterialCommunityIcons' },
  { id: '7', name: 'Home Appliances', icon: 'washing-machine', library: 'MaterialCommunityIcons' },
  { id: '8', name: 'Drivers', icon: 'car', library: 'MaterialCommunityIcons' },
  { id: '9', name: 'More Services', icon: 'dots-grid', library: 'MaterialCommunityIcons' },
];

const POPULAR_WORKERS = [
  {
    id: 'w1',
    name: 'Ravi Kumar',
    email: 'worker@workmatch.com',
    category: 'Electrician',
    rating: '4.8',
    distance: '2.1 km away',
    completedJobs: 20,
    earningsTotal: 14500,
    earningsBalance: 18000,
    phone: '+91 98765 12345',
    image: require('@/assets/images/worker_electrician.png'),
  },
  {
    id: 'w2',
    name: 'Suresh Babu',
    email: 'suresh.plumber@workmatch.com',
    category: 'Plumber',
    rating: '4.7',
    distance: '2.5 km away',
    completedJobs: 14,
    earningsTotal: 9800,
    earningsBalance: 6500,
    phone: '+91 98123 45678',
    image: require('@/assets/images/worker_plumber.png'),
  },
  {
    id: 'w3',
    name: 'Manikandan',
    email: 'manikandan.carpenter@workmatch.com',
    category: 'Carpenter',
    rating: '4.9',
    distance: '2.5 km away',
    completedJobs: 28,
    earningsTotal: 19200,
    earningsBalance: 12400,
    phone: '+91 97654 32109',
    image: require('@/assets/images/worker_carpenter.png'),
  },
  {
    id: 'w4',
    name: 'Arun Kumar',
    email: 'arun.ac@workmatch.com',
    category: 'AC Technician',
    rating: '4.6',
    distance: '3.2 km away',
    completedJobs: 19,
    earningsTotal: 13100,
    earningsBalance: 8900,
    phone: '+91 98765 99887',
    image: require('@/assets/images/worker_ac.png'),
  },
];

const MOCK_CHATS = [
  { 
    id: 'c1', 
    name: 'Suresh Kumar', 
    category: 'Electrician',
    lastMessage: "I'm on my way and will reach in 15 mins.", 
    time: '10:30 AM', 
    unread: 2, 
    avatar: require('@/assets/images/worker_electrician.png'),
    type: 'bookings',
    booking: {
      service: 'Electrical Wiring',
      bookingId: '#WM12345',
      date: '12 May 2024, 10:00 AM',
      price: '₹650',
      status: 'Upcoming',
      icon: 'lightning-bolt',
    },
    messages: [
      { id: 'm1', text: "Hi Priya, this is Suresh. I have reviewed the details of your request.", time: "10:20 AM", isSender: false },
      { id: 'm2', text: "Hi Suresh, thank you for accepting my request.", time: "10:21 AM", isSender: true },
      { id: 'm3', text: "I'm on my way and will reach in 15 mins.", time: "10:30 AM", isSender: false },
      { id: 'm4', text: "Okay, thanks! See you soon.", time: "10:31 AM", isSender: true },
      { id: 'm5', text: "Sure! I'll call you once I reach your location.", time: "10:31 AM", isSender: false },
    ]
  },
  { 
    id: 'c2', 
    name: 'Ramesh Plumber', 
    category: 'Plumber',
    lastMessage: 'Thank you! The issue is resolved.', 
    time: 'Yesterday', 
    unread: 1, 
    avatar: require('@/assets/images/worker_plumber.png'),
    type: 'bookings',
    booking: {
      service: 'Plumbing Leakage',
      bookingId: '#WM12340',
      date: '11 May 2024, 02:00 PM',
      price: '₹400',
      status: 'Completed',
      icon: 'water-pump',
    },
    messages: [
      { id: 'm1', text: "Hello Priya, I can visit tomorrow morning.", time: "Yesterday", isSender: false },
      { id: 'm2', text: "Thank you! The issue is resolved.", time: "Yesterday", isSender: false },
    ]
  },
  { 
    id: 'c3', 
    name: 'WorkMatch Support', 
    category: 'Support Desk',
    lastMessage: 'Your booking #WM12345 has been confirmed.', 
    time: 'Yesterday', 
    unread: 1, 
    avatar: null, 
    type: 'support',
    messages: [
      { id: 'm1', text: "Welcome to WorkMatch support desk. How can we help you today?", time: "Yesterday", isSender: false },
      { id: 'm2', text: "Your booking #WM12345 has been confirmed.", time: "Yesterday", isSender: false },
    ]
  },
  { 
    id: 'c4', 
    name: 'Arun AC Technician', 
    category: 'AC Repair',
    lastMessage: 'When would you like to schedule the service?', 
    time: 'Mon', 
    unread: 0, 
    avatar: require('@/assets/images/worker_ac.png'),
    type: 'bookings',
    messages: [
      { id: 'm1', text: "When would you like to schedule the service?", time: "Mon", isSender: false },
    ]
  },
  { 
    id: 'c5', 
    name: 'Vignesh Carpenter', 
    category: 'Carpenter',
    lastMessage: 'Thanks for booking our service.', 
    time: 'Sun', 
    unread: 0, 
    avatar: require('@/assets/images/worker_carpenter.png'),
    type: 'bookings',
    messages: [
      { id: 'm1', text: "Thanks for booking our service.", time: "Sun", isSender: false },
    ]
  },
  { 
    id: 'c6', 
    name: 'Notifications', 
    category: 'System Updates',
    lastMessage: 'Get updates about your bookings and offers.', 
    time: 'Sun', 
    unread: 0, 
    avatar: null,
    type: 'offers',
    messages: [
      { id: 'm1', text: "Get updates about your bookings and offers.", time: "Sun", isSender: false },
    ]
  },
  { 
    id: 'c7', 
    name: 'Offers & Deals', 
    category: 'Promotions',
    lastMessage: 'Check out the latest offers for you!', 
    time: 'Sat', 
    unread: 0, 
    avatar: null,
    type: 'offers',
    messages: [
      { id: 'm1', text: "Check out the latest offers for you!", time: "Sat", isSender: false },
    ]
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('home');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Chennai, Tamil Nadu');
  const [bookingSuccessVisible, setBookingSuccessVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<any>(null);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const [bookServiceModalVisible, setBookServiceModalVisible] = useState(false);

  // Bookings States
  const [selectedBookingTab, setSelectedBookingTab] = useState('all');
  const [bookingSearchQuery, setBookingSearchQuery] = useState('');
  const [activeWorkerJobTab, setActiveWorkerJobTab] = useState<'assigned' | 'available'>('assigned');
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('12 May 2024');
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM');
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<any>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Live GPS Worker Tracking & Geofencing States
  const [liveTrackingModalVisible, setLiveTrackingModalVisible] = useState(false);
  const [trackingWorkerInfo, setTrackingWorkerInfo] = useState<any>({
    name: 'Suresh Kumar',
    category: 'Electrician',
    bookingId: '#WM12345',
    phone: '+91 98765 43210',
  });

  const handleStartLiveTracking = (bookingOrWorker?: any) => {
    if (bookingOrWorker) {
      setTrackingWorkerInfo({
        name: bookingOrWorker.workerName || bookingOrWorker.name || 'Suresh Kumar',
        category: bookingOrWorker.service || bookingOrWorker.category || bookingOrWorker.workerRole || 'Electrician',
        bookingId: bookingOrWorker.bookingId || '#WM12345',
        phone: bookingOrWorker.phone || '+91 98765 43210',
      });
    }
    setLiveTrackingModalVisible(true);
  };

  // OTP Verification, Wallet & Incoming Job Alert States
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [activeBookingPin, setActiveBookingPin] = useState('4829');
  const [walletModalVisible, setWalletModalVisible] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number>(userStorage.getWalletBalance());
  const [incomingJobModalVisible, setIncomingJobModalVisible] = useState(false);

  // Real GPS Geolocation State & Handler
  const [isGettingGps, setIsGettingGps] = useState(false);

  const handleFetchRealGpsLocation = () => {
    setIsGettingGps(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Reverse geocode using Nominatim open-source API in real time
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`, {
            headers: {
              'User-Agent': 'WorkMatch/1.0'
            }
          })
            .then(res => res.json())
            .then(data => {
              const realAddress = data.display_name || `GPS (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E), Chennai`;
              setBookingAddress(realAddress);
              setIsGettingGps(false);
              if (Platform.OS === 'web') {
                alert(`Real GPS Location Acquired 📍\n\nLocation set to:\n${realAddress}`);
              } else {
                Alert.alert(
                  "Real GPS Location Acquired 📍",
                  `Fetched real device GPS coordinates:\nLatitude: ${latitude.toFixed(5)}\nLongitude: ${longitude.toFixed(5)}\n\nLocation set to:\n${realAddress}`
                );
              }
            })
            .catch(() => {
              const fallback = `GPS (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E), Anna Nagar, Chennai - 600040`;
              setBookingAddress(fallback);
              setIsGettingGps(false);
              if (Platform.OS === 'web') {
                alert(`Real GPS Location Acquired 📍\n\nLocation set to:\n${fallback}`);
              } else {
                Alert.alert(
                  "Real GPS Location Acquired 📍",
                  `Fetched real device GPS coordinates:\nLatitude: ${latitude.toFixed(5)}\nLongitude: ${longitude.toFixed(5)}\n\nLocation set to:\n${fallback}`
                );
              }
            });
        },
        (err) => {
          console.log('GPS Fetch Error:', err);
          const fallback = '2nd Floor, 35, Anna Nagar, Chennai - 600040';
          setBookingAddress(fallback);
          setIsGettingGps(false);
          if (Platform.OS === 'web') {
            alert(`Current Location Set 📍\n\nLocation set to:\n${fallback}`);
          } else {
            Alert.alert("Current Location Set 📍", `Location set to:\n${fallback}`);
          }
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      const fallback = '2nd Floor, 35, Anna Nagar, Chennai - 600040';
      setBookingAddress(fallback);
      setIsGettingGps(false);
      if (Platform.OS === 'web') {
        alert(`Current Location Set 📍\n\nLocation set to:\n${fallback}`);
      } else {
        Alert.alert("Current Location Set 📍", `Location set to:\n${fallback}`);
      }
    }
  };



  // Book Service & Custom Job Posting States
  const [bookingMode, setBookingMode] = useState<'quick' | 'custom'>('quick');
  const [selectedService, setSelectedService] = useState('');
  const [customJobTitle, setCustomJobTitle] = useState('');
  const [bookingDate, setBookingDate] = useState('Select Date');
  const [bookingTime, setBookingTime] = useState('Select Time');
  const [bookingAddress, setBookingAddress] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [bookingBudget, setBookingBudget] = useState('649');
  const [customDateInput, setCustomDateInput] = useState('');
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [addressInputVisible, setAddressInputVisible] = useState(false);
  const [detailsInputVisible, setDetailsInputVisible] = useState(false);
  const [allCategoriesModalVisible, setAllCategoriesModalVisible] = useState(false);
  const [allWorkersModalVisible, setAllWorkersModalVisible] = useState(false);
  const [workersSearchQuery, setWorkersSearchQuery] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState('');
  const [postedJobDetail, setPostedJobDetail] = useState<any>(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cash'>('online');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  // Messages States
  const [chats, setChats] = useState<any[]>(MOCK_CHATS);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [activeMessageFilter, setActiveMessageFilter] = useState('all');

  // API State
  const [workersList, setWorkersList] = useState<any[]>([]);

  // Authentication States
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeWorkerTab, setActiveWorkerTab] = useState<'jobs' | 'messages' | 'profile'>('jobs');
  
  // Dedicated Worker Portal & Dashboard States (Reference Design UI)
  const [activeWorkerBottomTab, setActiveWorkerBottomTab] = useState<'home' | 'bookings' | 'messages' | 'profile'>('home');
  const [isWorkerOnline, setIsWorkerOnline] = useState<boolean>(true);
  const [workerDrawerVisible, setWorkerDrawerVisible] = useState<boolean>(false);
  const [customerDrawerVisible, setCustomerDrawerVisible] = useState<boolean>(false);
  const [workerNotifModalVisible, setWorkerNotifModalVisible] = useState<boolean>(false);
  const [workerEarningsModalVisible, setWorkerEarningsModalVisible] = useState<boolean>(false);
  const [workerReviewsModalVisible, setWorkerReviewsModalVisible] = useState<boolean>(false);
  const [workerServicesModalVisible, setWorkerServicesModalVisible] = useState<boolean>(false);
  const [workerProfileModalVisible, setWorkerProfileModalVisible] = useState<boolean>(false);
  const [selectedWorkerJobDetail, setSelectedWorkerJobDetail] = useState<any>(null);
  const [workerJobModalVisible, setWorkerJobModalVisible] = useState<boolean>(false);
  const [workerToastMessage, setWorkerToastMessage] = useState<string | null>(null);

  // Dynamic Real-Time Worker Earnings & Completed Jobs States
  const [workerEarningsTotal, setWorkerEarningsTotal] = useState<number>(0);
  const [workerEarningsBalance, setWorkerEarningsBalance] = useState<number>(0);
  const [workerCompletedJobsCount, setWorkerCompletedJobsCount] = useState<number>(0);

  // Dedicated Customer Profile & Photo Upload States
  const [userProfilePhoto, setUserProfilePhoto] = useState<string | null>(null);
  const [customUrlInput, setCustomUrlInput] = useState<string>('');
  const [photoPickerModalVisible, setPhotoPickerModalVisible] = useState<boolean>(false);
  const [personalInfoModalVisible, setPersonalInfoModalVisible] = useState<boolean>(false);
  const [savedAddressesModalVisible, setSavedAddressesModalVisible] = useState<boolean>(false);
  const [paymentMethodsModalVisible, setPaymentMethodsModalVisible] = useState<boolean>(false);
  const [customerReviewsModalVisible, setCustomerReviewsModalVisible] = useState<boolean>(false);
  const [customerSupportModalVisible, setCustomerSupportModalVisible] = useState<boolean>(false);
  const [notifSettingsModalVisible, setNotifSettingsModalVisible] = useState<boolean>(false);
  const [privacyPolicyModalVisible, setPrivacyPolicyModalVisible] = useState<boolean>(false);
  const [termsModalVisible, setTermsModalVisible] = useState<boolean>(false);
  const [referralModalVisible, setReferralModalVisible] = useState<boolean>(false);
  const [customerNotifModalVisible, setCustomerNotifModalVisible] = useState<boolean>(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState<boolean>(false);
  const [customerToastMessage, setCustomerToastMessage] = useState<string | null>(null);
  const [customerNotificationsList, setCustomerNotificationsList] = useState<any[]>([
    {
      id: 'cn1',
      title: '⚡ Job Accepted!',
      message: 'Worker Ravi Kumar (Electrician) has accepted & started working on Ceiling Fan Installation (#WM88201).',
      time: '5 mins ago',
      read: false,
      type: 'in_progress',
      bookingId: '#WM88201',
    },
    {
      id: 'cn2',
      title: '🎁 Referral Reward Credited',
      message: '₹200 wallet cashback credited for friend registration.',
      time: '1 hour ago',
      read: true,
      type: 'reward',
    },
    {
      id: 'cn3',
      title: '✅ Service Completed',
      message: 'Suresh Babu completed Plumbing Repair (#WM88198).',
      time: 'Yesterday',
      read: true,
      type: 'completed',
    },
  ]);

  // Edit Customer Personal Details Form State
  const [editProfileName, setEditProfileName] = useState<string>('');
  const [editProfileEmail, setEditProfileEmail] = useState<string>('');
  const [editProfilePhone, setEditProfilePhone] = useState<string>('');
  const [editProfileCity, setEditProfileCity] = useState<string>('Chennai, Tamil Nadu');

  // Customer Notification Toggles State
  const [pushNotifEnabled, setPushNotifEnabled] = useState<boolean>(true);
  const [emailNotifEnabled, setEmailNotifEnabled] = useState<boolean>(true);
  const [smsNotifEnabled, setSmsNotifEnabled] = useState<boolean>(false);

  // Sync user profile photo, worker stats, and customer wallet balance whenever logged in user changes
  useEffect(() => {
    if (currentUser) {
      if (currentUser.profile_photo) {
        setUserProfilePhoto(currentUser.profile_photo);
      } else {
        setUserProfilePhoto(null);
      }

      // Sync customer wallet balance in real-time
      const bal = userStorage.getWalletBalance(currentUser.email);
      setWalletBalance(bal);

      if (currentUser.role === 'worker') {
        const workerInfo = POPULAR_WORKERS.find(w => w.email.toLowerCase() === currentUser.email?.toLowerCase());
        const total = currentUser.earningsTotal !== undefined ? currentUser.earningsTotal : (workerInfo ? workerInfo.earningsTotal : 0);
        const balance = currentUser.earningsBalance !== undefined ? currentUser.earningsBalance : (workerInfo ? workerInfo.earningsBalance : 0);
        const jobsCount = currentUser.completedJobs !== undefined ? currentUser.completedJobs : (workerInfo ? workerInfo.completedJobs : 0);

        setWorkerEarningsTotal(total);
        setWorkerEarningsBalance(balance);
        setWorkerCompletedJobsCount(jobsCount);
      }
    }
  }, [currentUser?.email, currentUser?.role, currentUser?.profile_photo, currentUser?.earningsTotal, currentUser?.earningsBalance, currentUser?.completedJobs]);

  // Profile Image Picker Handlers with Real-Time Database Sync
  const updateProfilePhotoRealtime = async (photoUri: string | null) => {
    setUserProfilePhoto(photoUri);
    setCurrentUser((prev: any) => {
      if (!prev) return prev;
      const updated = { ...prev, profile_photo: photoUri || undefined };
      userStorage.saveUser(updated);
      userStorage.saveCurrentUserSession(updated);
      return updated;
    });
    setRegisteredUsersList(userStorage.getRegisteredUsers());

    // Sync uploaded photo with backend database!
    if (photoUri) {
      try {
        await apiService.uploadProfilePhoto(photoUri);
        console.log('[API] Profile photo synced with backend database for role:', currentUser?.role);
      } catch (e) {
        console.log('[API] Photo saved in local database fallback');
      }
    }
  };

  const handlePickImageFromLibrary = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Permission to access photo gallery is required to choose a profile picture.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        updateProfilePhotoRealtime(selectedUri);
        setPhotoPickerModalVisible(false);
        Alert.alert("Real-Time Update", "Profile photo updated successfully across all portals!");
        try {
          await apiService.uploadProfilePhoto(selectedUri);
        } catch (e) {
          console.log('[API] Photo saved in real-time local database');
        }
      }
    } catch (err) {
      Alert.alert("Photo Picker Error", "Failed to choose image from gallery.");
    }
  };

  const handleTakeCameraPhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Permission to use camera is required to take a profile picture.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        updateProfilePhotoRealtime(selectedUri);
        setPhotoPickerModalVisible(false);
        Alert.alert("Real-Time Update", "Profile photo captured successfully and updated!");
        try {
          await apiService.uploadProfilePhoto(selectedUri);
        } catch (e) {
          console.log('[API] Photo saved in real-time local database');
        }
      }
    } catch (err) {
      Alert.alert("Camera Error", "Failed to capture photo from camera.");
    }
  };

  // Worker Order Completion OTP Modal State (Rapido-Style OTP Verification)
  const [workerOtpModalVisible, setWorkerOtpModalVisible] = useState<boolean>(false);
  const [verifyingJob, setVerifyingJob] = useState<any>(null);
  const [enteredOtp, setEnteredOtp] = useState<string>('');
  const [otpError, setOtpError] = useState<string>('');

  // Today's Bookings (Matching Reference Image with Order ID & Rapido OTP)
  const [todayBookingsList, setTodayBookingsList] = useState<any[]>([]);

  // Services offered by Worker
  const [workerServicesList, setWorkerServicesList] = useState<any[]>([
    { id: 'ws1', title: 'Ceiling Fan Installation', price: '₹500', active: true, category: 'Electrician' },
    { id: 'ws2', title: 'Wiring Repair', price: '₹700', active: true, category: 'Electrician' },
    { id: 'ws3', title: 'Switch Board Repair', price: '₹600', active: true, category: 'Electrician' },
    { id: 'ws4', title: 'MCB & Fuse Box Repair', price: '₹450', active: true, category: 'Electrician' },
    { id: 'ws5', title: 'Inverter Connection & Wiring', price: '₹1,200', active: false, category: 'Electrician' },
  ]);

  const showWorkerToast = (msg: string) => {
    setWorkerToastMessage(msg);
    setTimeout(() => {
      setWorkerToastMessage(null);
    }, 3200);
  };
  
  // Login & Registration Form States
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot_password' | 'reset_password' | 'verify_email'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerCategory, setRegisterCategory] = useState('Electrician');
  const [loginRole, setLoginRole] = useState<'customer' | 'worker'>('customer');
  const [registeredUsersList, setRegisteredUsersList] = useState<any[]>(() => userStorage.getRegisteredUsers());
  const [loginErrors, setLoginErrors] = useState<any>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginApiError, setLoginApiError] = useState('');

  // Gmail verification & Forgot password states
  const [verificationOtp, setVerificationOtp] = useState<string>('');
  const [resetOtp, setResetOtp] = useState<string>('');
  const [authOtp, setAuthOtp] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [timerSeconds, setTimerSeconds] = useState<number>(30);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [otpVerified, setOtpVerified] = useState<boolean>(false);

  // Show/Hide Password states
  const [showLoginPassword, setShowLoginPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [bookings, setBookings] = useState<any[]>([]);

  const syncUserData = async (user: any) => {
    if (!user) return;
    const isOnline = await checkDjangoConnection();
    if (isOnline) {
      // 0. Sync profile to get real database ID and withdrawn amount
      let latestUserObj = user;
      try {
        const me = await apiService.fetchCurrentUser();
        if (me && me.id) {
          latestUserObj = {
            ...user,
            id: me.id,
            withdrawn_amount: me.withdrawn_amount !== undefined ? me.withdrawn_amount : user.withdrawn_amount,
            category: me.category || user.category,
            rating: me.rating !== undefined ? me.rating : user.rating,
            response_rate: me.response_rate !== undefined ? me.response_rate : user.response_rate,
          };
          setCurrentUser(latestUserObj);
          userStorage.saveUser(latestUserObj);
          userStorage.saveCurrentUserSession(latestUserObj);
        }
      } catch (meErr) {
        console.log('[API] Error syncing user profile from /me view:', meErr);
      }

      // 1. Fetch Bookings and History
      let freshBookingsList: any[] = [];
      try {
        if (isOnline) {
          const freshBookings = await apiService.fetchMyBookings();
          if (freshBookings && Array.isArray(freshBookings)) {
            setBookings(freshBookings);
            userStorage.saveBookings(freshBookings);
            freshBookingsList = freshBookings;
          } else {
            const cached = userStorage.getBookings();
            setBookings(cached);
            freshBookingsList = cached;
          }
        } else {
          const cached = userStorage.getBookings();
          setBookings(cached);
          freshBookingsList = cached;
        }
      } catch (e) {
        console.log('[API] Error syncing bookings:', e);
        const cached = userStorage.getBookings();
        setBookings(cached);
        freshBookingsList = cached;
      }

      // 2. Fetch Earnings and Completed Jobs (for workers)
      if (latestUserObj.role === 'worker') {
        try {
          const payments = await apiService.fetchPayments();
          if (payments && Array.isArray(payments)) {
            const completedPayments = payments.filter((p: any) => p.payment_status === 'completed');
            const total = completedPayments.reduce((sum: number, p: any) => sum + parseFloat(p.amount), 0);
            const jobsCount = completedPayments.length;

            const withdrawn = latestUserObj.withdrawn_amount !== undefined ? Number(latestUserObj.withdrawn_amount) : 0;
            const balance = Math.max(0, total - withdrawn);

            setWorkerEarningsTotal(total);
            setWorkerEarningsBalance(balance); // Available payout balance
            setWorkerCompletedJobsCount(jobsCount);

            // Save back to userStorage
            const updatedUser = {
              ...latestUserObj,
              earningsTotal: total,
              earningsBalance: balance,
              completedJobs: jobsCount,
            };
            setCurrentUser(updatedUser);
            userStorage.saveUser(updatedUser);
            userStorage.saveCurrentUserSession(updatedUser);
          } else {
            setWorkerEarningsTotal(0);
            setWorkerEarningsBalance(0);
            setWorkerCompletedJobsCount(0);
          }
        } catch (e) {
          console.log('[API] Error syncing payments:', e);
          setWorkerEarningsTotal(0);
          setWorkerEarningsBalance(0);
          setWorkerCompletedJobsCount(0);
        }
      }

      // 3. Sync customer wallet balance from database
      if (latestUserObj.role === 'customer') {
        const bal = latestUserObj.wallet_balance !== undefined ? Number(latestUserObj.wallet_balance) : 1250;
        setWalletBalance(bal);
        userStorage.setWalletBalance(bal, latestUserObj.email);
      }

      // 4. Fetch notifications from backend database
      try {
        const freshNotifs = await apiService.fetchNotifications();
        if (freshNotifs && Array.isArray(freshNotifs)) {
          const mappedNotifs = freshNotifs.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            read: n.is_read,
            is_read: n.is_read,
            type: n.type,
            time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
            created_at: n.created_at
          }));
          setCustomerNotificationsList(mappedNotifs);
        }
      } catch (e) {
        console.log('[API] Error syncing notifications:', e);
      }

      // 5. Fetch conversations from backend database
      try {
        const rawConvos = await apiService.fetchConversations();
        const convosList = Array.isArray(rawConvos) ? rawConvos : [];
        
        // Build a contacts map
        const contactsMap = new Map<string, any>();
        
        // Add database conversations first
        convosList.forEach((c: any) => {
          const key = String(c.user_id);
          contactsMap.set(key, {
            id: key,
            name: c.name || `User ${c.user_id}`,
            category: latestUserObj.role === 'worker' ? 'Customer' : 'Worker Partner',
            lastMessage: c.last_message || 'Tap to start chatting',
            time: c.created_at ? new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
            unread: 0,
            avatar: null,
            type: 'bookings',
            messages: []
          });
        });
        
        // Add contact options from current bookings list
        const currentBookings = freshBookingsList;
        currentBookings.forEach((b: any) => {
          const rawId = latestUserObj.role === 'worker' ? b.customer : b.worker;
          if (!rawId) return;
          const counterpartId = String(rawId);
          const counterpartName = latestUserObj.role === 'worker' ? b.customerName : b.workerName;
          const counterpartCategory = latestUserObj.role === 'worker' ? 'Customer' : b.service || b.workerRole || 'Technician';
          
          if (!contactsMap.has(counterpartId)) {
            contactsMap.set(counterpartId, {
              id: counterpartId,
              name: counterpartName || `User ${counterpartId}`,
              category: counterpartCategory,
              lastMessage: `Booking ${b.bookingId || b.id || ''}`,
              time: b.time || 'Just now',
              unread: 0,
              avatar: null,
              type: 'bookings',
              booking: {
                service: b.service,
                bookingId: b.bookingId || b.id,
                date: `${b.date || ''}, ${b.time || ''}`,
                price: b.price || '',
                status: b.status || '',
                icon: b.icon || 'wrench',
              },
              messages: []
            });
          } else {
            // attach booking info to existing contact if they have active booking
            const existing = contactsMap.get(counterpartId);
            existing.booking = {
              service: b.service,
              bookingId: b.bookingId || b.id,
              date: `${b.date || ''}, ${b.time || ''}`,
              price: b.price || '',
              status: b.status || '',
              icon: b.icon || 'wrench',
            };
            contactsMap.set(counterpartId, existing);
          }
        });
        
        // Add Support and Offers mock entries so they remain in the UI
        if (!contactsMap.has('support')) {
          contactsMap.set('support', {
            id: 'support',
            name: 'WorkMatch Support',
            category: 'Support Desk',
            lastMessage: 'Your booking has been confirmed.',
            time: 'Yesterday',
            unread: 0,
            avatar: null,
            type: 'support',
            messages: [
              { id: 'm1', text: "Welcome to WorkMatch support desk. How can we help you today?", time: "Yesterday", isSender: false },
            ]
          });
        }
        
        if (!contactsMap.has('offers')) {
          contactsMap.set('offers', {
            id: 'offers',
            name: 'Notifications & Offers',
            category: 'System Updates',
            lastMessage: 'Get updates about your bookings and offers.',
            time: 'Sun',
            unread: 0,
            avatar: null,
            type: 'offers',
            messages: [
              { id: 'm1', text: "Get updates about your bookings and offers.", time: "Sun", isSender: false },
            ]
          });
        }
        
        const finalChatsList = Array.from(contactsMap.values());
        setChats(finalChatsList);
      } catch (convoErr) {
        console.log('[API] Error syncing conversations:', convoErr);
      }

      // 6. Fetch workers from backend database to show live profiles
      try {
        const freshWorkers = await apiService.fetchWorkers();
        if (freshWorkers && Array.isArray(freshWorkers)) {
          setWorkersList(freshWorkers);
        }
      } catch (workerErr) {
        console.log('[API] Error syncing workers list:', workerErr);
      }
    } else {
      // Offline fallback: load from local storage or defaults
      const storedUser = userStorage.findUserByEmail(user.email);
      if (storedUser) {
        if (storedUser.role === 'worker') {
          setWorkerEarningsTotal(storedUser.earningsTotal || 0);
          setWorkerEarningsBalance(storedUser.earningsBalance || 0);
          setWorkerCompletedJobsCount(storedUser.completedJobs || 0);
        }
      } else {
        if (user.role === 'worker') {
          setWorkerEarningsTotal(0);
          setWorkerEarningsBalance(0);
          setWorkerCompletedJobsCount(0);
        }
      }
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (currentUser) {
      await syncUserData(currentUser);
    }
    setRefreshing(false);
  };

  // Poll messages every 3 seconds when a chat room is open
  useEffect(() => {
    if (!selectedChatId || selectedChatId === 'support' || selectedChatId === 'offers') {
      return;
    }

    const otherUserId = typeof selectedChatId === 'number' ? selectedChatId : parseInt(selectedChatId, 10);
    if (isNaN(otherUserId)) return;

    // Fetch immediately
    const loadMessages = async () => {
      if (!isDjangoOnline()) return;
      try {
        const rawMsgs = await apiService.fetchChatMessages(otherUserId);
        const msgsList = Array.isArray(rawMsgs) ? rawMsgs : (rawMsgs?.results || []);
        const mappedMsgs = msgsList.map((m: any) => ({
          id: m.id,
          text: m.message,
          time: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
          isSender: m.sender === currentUser?.id || m.sender_id === currentUser?.id || m.sender_name === currentUser?.name
        }));

        setChats(prevChats => prevChats.map(c => {
          if (String(c.id) === String(selectedChatId)) {
            return {
              ...c,
              messages: mappedMsgs,
              lastMessage: mappedMsgs.length > 0 ? mappedMsgs[mappedMsgs.length - 1].text : c.lastMessage
            };
          }
          return c;
        }));
      } catch (err) {
        console.log('[Chat] Error loading messages:', err);
      }
    };

    loadMessages();
    apiService.markMessagesSeen(otherUserId).catch(() => {});

    // Polling interval
    const intervalId = setInterval(loadMessages, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, [selectedChatId, currentUser]);

  // Sync worker dashboard todayBookingsList dynamically with real bookings
  useEffect(() => {
    if (currentUser?.role === 'worker') {
      const myAssignedBookings = bookings.filter(b => {
        const isMyJob = b.worker === currentUser.id || 
                        b.worker === `w_api_${currentUser.id}` || 
                        b.workerName === currentUser.name;
        return isMyJob && b.status !== 'completed' && b.status !== 'cancelled';
      });

      const formattedTodayJobs = myAssignedBookings.map(b => ({
        id: b.id,
        service: b.service,
        bookingId: b.bookingId,
        otp: b.otp || userStorage.generateBookingOtp(b.bookingId || b.id),
        time: b.time || '10:00 AM',
        price: b.price,
        rawPrice: typeof b.price === 'string' ? parseInt(b.price.replace(/[^0-9]/g, ''), 10) : b.price,
        location: b.address || 'Chennai',
        fullAddress: b.address || 'Chennai',
        customerName: b.customerName || 'Customer Client',
        customerPhone: b.customerPhone || '+91 99999 99999',
        status: b.status || 'upcoming',
        icon: b.icon || 'briefcase',
        iconLibrary: 'MaterialCommunityIcons',
      }));

      setTodayBookingsList(formattedTodayJobs);
    }
  }, [bookings, currentUser]);

  // Automatically sync/fetch bookings when switching tabs in worker portal
  useEffect(() => {
    if (isLoggedIn && currentUser?.role === 'worker') {
      syncUserData(currentUser);
    }
  }, [activeWorkerBottomTab]);

  // Automatically sync/fetch bookings when switching tabs in customer portal
  useEffect(() => {
    if (isLoggedIn && currentUser?.role === 'customer') {
      syncUserData(currentUser);
    }
  }, [activeTab]);

  // API Connection & Persistent User Session Check on mount
  useEffect(() => {
    const initApp = async () => {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          const freshWorkers = await apiService.fetchWorkers();
          if (freshWorkers && Array.isArray(freshWorkers) && freshWorkers.length > 0) {
            setWorkersList(freshWorkers);
          }
        } catch (workerErr) {
          console.log('[API] Error loading initial workers:', workerErr);
        }
      }
      
      // Load users from persistent database
      const dbUsers = userStorage.getRegisteredUsers();
      setRegisteredUsersList(dbUsers);

      // Restore session if active
      const sessionUser = userStorage.getCurrentUserSession();
      if (sessionUser) {
        setCurrentUser(sessionUser);
        if (sessionUser.profile_photo) {
          setUserProfilePhoto(sessionUser.profile_photo);
        }
        if (sessionUser.token) {
          apiService.setAccessToken(sessionUser.token);
        }
        setIsLoggedIn(true);
        const cached = userStorage.getBookings();
        setBookings(cached);
        syncUserData(sessionUser);
      }
    };
    initApp();
  }, []);

  // OTP Countdown Timer Effect
  useEffect(() => {
    let interval: any;
    if ((authMode === 'verify_email' || authMode === 'reset_password') && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [authMode, timerSeconds]);

  const startEmailVerification = async (email: string) => {
    setLoginLoading(true);
    setLoginApiError('');
    
    // Check if online first to send real email via backend
    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          await apiService.sendOtp(email, 'register');
          setVerificationOtp('sent_via_backend'); // placeholder
          setAuthOtp('');
          setTimerSeconds(30);
          setCanResend(false);
          setAuthMode('verify_email');
          Alert.alert(
            "Verification Code Sent 📧",
            `A real-time verification code has been sent to ${email} via Gmail SMTP. Please check your inbox.`
          );
          return;
        } catch (apiErr: any) {
          console.log('[API] Failed to send register OTP via Django:', apiErr);
          const errorMsg = apiErr?.message || '';
          if (errorMsg.includes('registered') || errorMsg.includes('exists')) {
            setLoginApiError(`An account with email "${email}" already exists. Please sign in instead.`);
            return;
          }
        }
      }
    } catch (connErr) {
      console.log('Django connection check failed:', connErr);
    } finally {
      setLoginLoading(false);
    }

    // Fallback Code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationOtp(code);
    setAuthOtp('');
    setTimerSeconds(30);
    setCanResend(false);
    setLoginApiError('');
    setAuthMode('verify_email');
    
    console.log(`[Gmail Verification] Fallback code: ${code}`);
    Alert.alert(
      "Verification Code Sent (Demo) 📧",
      `A 6-digit verification code has been sent to ${email} (Demo code: ${code}). Please enter it to complete registration.`
    );
  };

  const startPasswordReset = async (email: string) => {
    if (!email || !email.trim()) {
      setLoginApiError('Please enter your email address first.');
      return;
    }
    const targetEmail = email.trim().toLowerCase();
    setLoginLoading(true);
    setLoginApiError('');

    // Check if online first to send real email via backend
    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          await apiService.sendOtp(targetEmail, 'reset');
          setResetOtp('sent_via_backend');
          setAuthOtp('');
          setOtpVerified(false);
          setNewPassword('');
          setConfirmPassword('');
          setTimerSeconds(30);
          setCanResend(false);
          setAuthMode('reset_password');
          Alert.alert(
            "Reset Code Sent 📧",
            `A password reset OTP has been sent to ${targetEmail} via Gmail SMTP. Please check your inbox.`
          );
          return;
        } catch (apiErr: any) {
          console.log('[API] Failed to send reset OTP via Django:', apiErr);
          setLoginApiError(`No account found with email "${targetEmail}" or failed to send OTP.`);
          return;
        }
      }
    } catch (connErr) {
      console.log('Django connection check failed:', connErr);
    } finally {
      setLoginLoading(false);
    }

    // Fallback Offline validation
    const foundUser = userStorage.findUserByEmail(targetEmail);
    if (!foundUser) {
      setLoginApiError(`No account found for "${targetEmail}" in local storage. Please check your email.`);
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setResetOtp(code);
    setAuthOtp('');
    setOtpVerified(false);
    setNewPassword('');
    setConfirmPassword('');
    setTimerSeconds(30);
    setCanResend(false);
    setLoginApiError('');
    setAuthMode('reset_password');

    console.log(`[Password Reset] Fallback: Reset OTP sent to ${targetEmail}: ${code}`);
    Alert.alert(
      "Reset Code Sent (Demo) 📧",
      `A 6-digit password reset OTP has been sent to ${targetEmail} (Demo code: ${code}).`
    );
  };

  const handleVerifyResetOtp = async () => {
    if (authOtp.length < 6) {
      setLoginApiError('Please enter all 6 digits of the verification code.');
      return;
    }
    setLoginLoading(true);
    setLoginApiError('');

    const targetEmail = loginEmail.trim().toLowerCase();

    // Online verification
    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          await apiService.verifyOtp(targetEmail, authOtp);
          setOtpVerified(true);
          setLoginApiError('');
          return;
        } catch (apiErr: any) {
          console.log('[API] Django verify-otp error:', apiErr);
          setLoginApiError(apiErr?.message || 'Incorrect verification code.');
          return;
        }
      }
    } catch (connErr) {
      console.log('Django connection check failed:', connErr);
    } finally {
      setLoginLoading(false);
    }

    // Offline fallback verification
    if (authOtp !== resetOtp) {
      setLoginApiError('The verification code you entered is incorrect. Please check the code and try again.');
      return;
    }

    setOtpVerified(true);
    setLoginApiError('');
  };

  const handleResetPasswordSubmit = async () => {
    if (authOtp.length < 6) {
      setLoginApiError('Please enter all 6 digits of the verification code.');
      return;
    }

    if (!newPassword) {
      setLoginApiError('Please enter a new password.');
      return;
    }

    if (newPassword.length < 8) {
      setLoginApiError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setLoginApiError('New passwords do not match. Please verify your entries.');
      return;
    }

    const targetEmail = loginEmail.trim().toLowerCase();
    setLoginLoading(true);
    setLoginApiError('');

    // Online verification
    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          await apiService.resetPassword(targetEmail, authOtp, newPassword);
          
          // Sync with local userStorage so they can also log in offline using new password
          const localUser = userStorage.findUserByEmail(targetEmail);
          if (localUser) {
            userStorage.saveUser({ ...localUser, password: newPassword });
          }
          
          setLoginLoading(false);
          Alert.alert(
            'Password Reset Successful 🎉',
            'Your password has been successfully updated.',
            [
              {
                text: 'Login Now',
                onPress: () => {
                  setAuthMode('login');
                  setLoginPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setAuthOtp('');
                  setLoginApiError('');
                }
              }
            ]
          );
          return;
        } catch (apiErr: any) {
          console.log('[API] Django resetPassword error:', apiErr);
          setLoginApiError(apiErr?.message || 'Verification code is incorrect or has expired.');
          setLoginLoading(false);
          return;
        }
      }
    } catch (connErr) {
      console.log('Django connection check failed:', connErr);
    }

    // Offline Fallback verification
    if (authOtp !== resetOtp) {
      setLoginApiError('The verification code you entered is incorrect. Please check the code and try again.');
      setLoginLoading(false);
      return;
    }

    const foundUser = userStorage.findUserByEmail(targetEmail);
    if (!foundUser) {
      setLoginApiError('Account not found.');
      setLoginLoading(false);
      return;
    }

    const updatedUser: UserAccount = {
      ...foundUser,
      password: newPassword,
    };

    userStorage.saveUser(updatedUser);
    setRegisteredUsersList(userStorage.getRegisteredUsers());
    setLoginLoading(false);

    Alert.alert(
      'Password Reset Successful 🎉',
      'Your password has been successfully updated.',
      [
        {
          text: 'Login Now',
          onPress: () => {
            setAuthMode('login');
            setLoginPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setAuthOtp('');
            setLoginApiError('');
          }
        }
      ]
    );
  };

  const handleVerifyGmailSubmit = async () => {
    if (authOtp.length < 6) {
      setLoginApiError('Please enter all 6 digits of the verification code.');
      return;
    }
    setLoginApiError('');

    // Online verification
    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        handleCompleteRegister(authOtp);
        return;
      }
    } catch (connErr) {
      console.log('Django connection check failed:', connErr);
    }

    // Offline fallback check
    if (authOtp !== verificationOtp) {
      setLoginApiError('The verification code you entered is incorrect. Please check the code and try again.');
      return;
    }

    // Verification success! Proceed with registration.
    handleCompleteRegister(authOtp);
  };

  // Validation & Authentication logic
  const validateLoginForm = () => {
    const errors: any = {};
    if (!loginEmail) {
      errors.email = 'Email address is required.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(loginEmail)) {
        errors.email = 'Please enter a valid email address.';
      }
    }
    
    if (!loginPassword) {
      errors.password = 'Password is required.';
    } else if (loginPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    
    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegisterForm = () => {
    const errors: any = {};
    if (!registerName.trim()) {
      errors.name = 'Full Name is required.';
    }
    if (!loginEmail.trim()) {
      errors.email = 'Email Address is required.';
    } else if (!loginEmail.includes('@')) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!registerPhone.trim()) {
      errors.phone = 'Phone Number is required.';
    }
    if (!loginPassword) {
      errors.password = 'Password is required.';
    } else if (loginPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLoginSubmit = async () => {
    if (!validateLoginForm()) return;
    
    setLoginLoading(true);
    setLoginApiError('');
    
    const trimmedEmail = loginEmail.trim().toLowerCase();
    
    try {
      let loggedInUser: any = null;
      const isOnline = await checkDjangoConnection();
      
      if (isOnline) {
        try {
          const authResponse = await apiService.login(trimmedEmail, loginPassword);
          if (authResponse?.user) {
            loggedInUser = authResponse.user;
            if (authResponse.tokens?.access) {
              loggedInUser.token = authResponse.tokens.access;
            }
            console.log('[API] Login response received from Django database:', loggedInUser);
          }
        } catch (apiErr: any) {
          console.log('[API] Online login backend response error:', apiErr);
        }
      }

      // If Django login didn't return a user, check persistent database (userStorage) & local list
      if (!loggedInUser) {
        const foundUser = userStorage.findUserByEmail(trimmedEmail) || registeredUsersList.find(
          u => u.email.toLowerCase() === trimmedEmail
        );

        if (foundUser) {
          if (foundUser.password !== loginPassword) {
            setLoginApiError('Incorrect password. Please check your password and try again.');
            setLoginLoading(false);
            return;
          }

          loggedInUser = foundUser;
        }
      }

      if (loggedInUser) {
        const storedUser = userStorage.findUserByEmail(trimmedEmail);
        if (storedUser?.profile_photo && !loggedInUser.profile_photo) {
          loggedInUser.profile_photo = storedUser.profile_photo;
        }
        setCurrentUser(loggedInUser);
        if (loggedInUser.profile_photo) {
          setUserProfilePhoto(loggedInUser.profile_photo);
        }
        userStorage.saveUser(loggedInUser);
        userStorage.saveCurrentUserSession(loggedInUser);
        setBookings([]); // Clear mock entries
        setIsLoggedIn(true);
        syncUserData(loggedInUser);
      } else {
        setLoginApiError(`No account found for "${trimmedEmail}". Please check your email or click "Register Now" to create an account.`);
      }
    } catch (e) {
      setLoginApiError('A login error occurred. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async () => {
    if (!validateRegisterForm()) return;
    
    setLoginLoading(true);
    setLoginApiError('');
    
    const trimmedEmail = loginEmail.trim().toLowerCase();

    // Check if account already exists in persistent database
    const allUsers = userStorage.getRegisteredUsers();
    const existing = allUsers.find(u => u.email.toLowerCase() === trimmedEmail);
    if (existing) {
      setLoginApiError(`An account with email "${trimmedEmail}" already exists. Please sign in instead.`);
      setLoginLoading(false);
      return;
    }
    
    setLoginLoading(false);
    startEmailVerification(trimmedEmail);
  };

  const handleCompleteRegister = async (otpCode: string) => {
    setLoginLoading(true);
    setLoginApiError('');
    
    const trimmedEmail = loginEmail.trim().toLowerCase();
    
    const newUserObj: UserAccount = {
      name: registerName.trim(),
      email: trimmedEmail,
      phone: registerPhone.trim(),
      password: loginPassword,
      role: loginRole,
      rating: loginRole === 'worker' ? '4.8' : undefined,
      category: loginRole === 'worker' ? registerCategory : undefined,
      location: 'Chennai, Tamil Nadu',
    };

    let isBackendSynced = false;
    let syncedUserToken = '';

    try {
      const isOnline = await checkDjangoConnection();
      if (isOnline) {
        try {
          const apiRes = await apiService.register({
            ...newUserObj,
            password: loginPassword,
            otp: otpCode,
          });
          if (apiRes) {
            isBackendSynced = true;
            if (apiRes.tokens?.access) {
              syncedUserToken = apiRes.tokens.access;
            }
            console.log('[API] User registered successfully in Django MySQL database:', apiRes);
          }
        } catch (apiErr: any) {
          console.log('[API] Backend sync error during registration:', apiErr);
          // Parse DRF validation errors if any
          let errMsg = 'The verification code entered is incorrect or registration fields are invalid.';
          if (apiErr?.message) {
            try {
              const errObj = JSON.parse(apiErr.message);
              if (errObj.otp) {
                errMsg = Array.isArray(errObj.otp) ? errObj.otp[0] : String(errObj.otp);
              } else if (errObj.email) {
                errMsg = Array.isArray(errObj.email) ? errObj.email[0] : String(errObj.email);
              } else if (errObj.non_field_errors) {
                errMsg = Array.isArray(errObj.non_field_errors) ? errObj.non_field_errors[0] : String(errObj.non_field_errors);
              } else if (typeof errObj === 'object') {
                const firstKey = Object.keys(errObj)[0];
                const firstVal = errObj[firstKey];
                errMsg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal);
              } else {
                errMsg = apiErr.message;
              }
            } catch (jsonErr) {
              errMsg = apiErr.message;
            }
          }
          Alert.alert("Verification Failed ❌", errMsg);
          setLoginLoading(false);
          return; // Stop registration process
        }
      }

      // If Django succeeded (or offline), proceed to save locally
      if (isBackendSynced && syncedUserToken) {
        newUserObj.token = syncedUserToken;
      }
      
      const updatedUsersList = userStorage.saveUser(newUserObj);
      setRegisteredUsersList(updatedUsersList);
      setCurrentUser(newUserObj);
      userStorage.saveCurrentUserSession(newUserObj);

      setBookings([]); // Clear mock entries
      setIsLoggedIn(true);
      syncUserData(newUserObj);
      
      if (isBackendSynced) {
        Alert.alert("Registration Successful 🎉", `Welcome ${newUserObj.name}! Your account is verified and created in the MySQL / Django database (C:\\Users\\BOMMA\\OneDrive\\Desktop\\WORK MATCH\\backend).`);
      } else {
        Alert.alert("Registration Successful (Demo)", `Welcome ${newUserObj.name}! Account created in local storage. Start server at C:\\Users\\BOMMA\\OneDrive\\Desktop\\WORK MATCH\\backend to sync with MySQL.`);
      }
    } catch (e) {
      setIsLoggedIn(true);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = () => {
    apiService.logout();
    userStorage.clearSession();
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUserProfilePhoto(null);
    setBookings([]); // Clear active bookings list
    setLoginEmail('');
    setLoginPassword('');
    setLoginApiError('');
  };

  const handleWorkerUpdateStatus = async (appId: any, newStatus: string) => {
    setBookings(prev => prev.map(b => b.id === appId ? { ...b, status: newStatus } : b));
    
    // Add real-time notification to Customer Notification Center
    const targetBooking = bookings.find(b => b.id === appId);
    const serviceTitle = targetBooking?.service || 'Service Job';
    const bId = targetBooking?.bookingId || appId;
    const workerName = currentUser?.name || 'Ravi Kumar';
    const workerCategory = currentUser?.category || 'Electrician';

    const notifTitle = newStatus === 'in_progress' 
      ? '⚡ Job Accepted & Started!' 
      : newStatus === 'completed' 
      ? '✅ Job Completed Successfully!' 
      : '⚠️ Job Status Updated';
      
    const notifMsg = newStatus === 'in_progress'
      ? `${workerName} (${workerCategory}) has accepted & started working on '${serviceTitle}' (${bId}).`
      : newStatus === 'completed'
      ? `${workerName} marked '${serviceTitle}' (${bId}) as completed. Please rate your experience.`
      : `Status for '${serviceTitle}' (${bId}) updated to ${newStatus}.`;

    const newNotif = {
      id: `notif_${Date.now()}`,
      title: notifTitle,
      message: notifMsg,
      time: 'Just now',
      read: false,
      type: newStatus,
      bookingId: bId,
    };

    setCustomerNotificationsList(prev => [newNotif, ...prev]);
    setCustomerToastMessage(notifMsg);

    if (newStatus === 'in_progress') {
      setTrackingWorkerInfo({
        name: workerName,
        category: workerCategory,
        bookingId: bId,
        phone: currentUser?.phone || '+91 98765 43210',
      });
    }

    // Auto dismiss customer toast banner after 5 seconds
    setTimeout(() => setCustomerToastMessage(null), 5000);

    // Update Worker Earnings & Completed Jobs in Real-Time when Order Completed
    if (newStatus === 'completed') {
      const jobItem = todayBookingsList.find(b => b.id === appId) || bookings.find(b => b.id === appId);
      let earnedAmount = 500;
      if (jobItem) {
        if (jobItem.rawPrice) {
          earnedAmount = Number(jobItem.rawPrice);
        } else if (jobItem.price) {
          const parsed = parseInt(String(jobItem.price).replace(/[^0-9]/g, ''), 10);
          if (!isNaN(parsed) && parsed > 0) {
            earnedAmount = parsed;
          }
        }
      }

      setWorkerEarningsTotal(prev => prev + earnedAmount);
      setWorkerEarningsBalance(prev => prev + earnedAmount);
      setWorkerCompletedJobsCount(prev => prev + 1);

      if (currentUser?.email) {
        const newTotal = workerEarningsTotal + earnedAmount;
        const newBalance = workerEarningsBalance + earnedAmount;
        const newJobsCount = workerCompletedJobsCount + 1;

        const updatedUser = {
          ...currentUser,
          earningsTotal: newTotal,
          earningsBalance: newBalance,
          completedJobs: newJobsCount,
        };
        setCurrentUser(updatedUser);
        userStorage.saveUser(updatedUser);
        userStorage.saveCurrentUserSession(updatedUser);

        // Sync earnings & payout balance with Django MySQL database!
        try {
          apiService.updateProfile({
            earningsTotal: newTotal,
            earningsBalance: newBalance,
            completedJobs: newJobsCount,
          } as any);
          console.log(`[API] Order completion earnings (₹${earnedAmount}) synced with MySQL database for ${currentUser.name}`);
        } catch (e) {
          console.log('[API] Earnings saved in real-time local database fallback');
        }
      }
    }

    if (isDjangoOnline()) {
      try {
        const numericId = String(appId).replace('b_api_', '');
        const numericIdVal = parseInt(numericId, 10);
        if (!isNaN(numericIdVal)) {
          await apiService.updateBooking(numericIdVal, { status: newStatus });
          console.log(`[API] Booking ${numericIdVal} status updated to ${newStatus} in Django MySQL database`);
        }
      } catch (e) {
        console.log('[API] Error updating booking status:', e);
      }
    }
  };

  const handleAcceptJob = async (booking: any) => {
    if (!currentUser) return;

    const performAccept = async () => {
      try {
        if (isDjangoOnline()) {
          const apiId = booking.apiId;
          // PATCH the booking with the logged-in worker ID
          await apiService.updateBooking(apiId, { 
            worker: currentUser.id, 
            status: 'upcoming' 
          });
          
          // Trigger real-time status sync
          await syncUserData(currentUser);
          if (Platform.OS === 'web') {
            alert("Success 🎉: Job accepted! The job is now showing under your 'Assigned Jobs' tab.");
          } else {
            Alert.alert("Success 🎉", "Job accepted! The job is now showing under your 'Assigned Jobs' tab.");
          }
        } else {
          // Local memory update if offline
          setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, workerName: currentUser.name, worker: currentUser.id } : b));
          if (Platform.OS === 'web') {
            alert("Success: Job accepted locally!");
          } else {
            Alert.alert("Success", "Job accepted locally!");
          }
        }
      } catch (err) {
        console.log('Error accepting job:', err);
        if (Platform.OS === 'web') {
          alert("Error: Failed to accept the job. Please check your backend database connection.");
        } else {
          Alert.alert("Error", "Failed to accept the job. Please check your backend database connection.");
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Accept Job Offer: Are you sure you want to accept the "${booking.service}" job (${booking.bookingId})?`);
      if (confirmed) {
        await performAccept();
      }
    } else {
      Alert.alert(
        "Accept Job Offer",
        `Are you sure you want to accept the "${booking.service}" job (${booking.bookingId})?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Accept & Assign", onPress: performAccept }
        ]
      );
    }
  };

  const handleOpenChatWithPartner = (partnerName: string, category: string, bookingObj?: any) => {
    const existing = chats.find(c => c.name.toLowerCase().trim() === partnerName.toLowerCase().trim());
    if (existing) {
      setSelectedChatId(existing.id);
      if (currentUser?.role === 'worker') {
        setActiveWorkerBottomTab('messages');
      } else {
        setActiveTab('messages');
      }
    } else {
      const newChatId = 'c_' + Date.now();
      const newChat = {
        id: newChatId,
        name: partnerName,
        category: category || 'Service Partner',
        lastMessage: 'Chat started. How can I help you?',
        time: 'Just now',
        unread: 0,
        avatar: bookingObj?.workerImage || (category?.toLowerCase().includes('plumb') ? require('@/assets/images/worker_plumber.png') : require('@/assets/images/worker_electrician.png')),
        type: 'bookings',
        booking: bookingObj ? {
          service: bookingObj.service,
          bookingId: bookingObj.bookingId,
          date: bookingObj.date,
          price: bookingObj.price,
          status: bookingObj.status,
          icon: bookingObj.icon || 'wrench',
        } : undefined,
        messages: [
          { id: 'm1', text: `Hi! Thank you for reaching out regarding ${bookingObj?.service || 'service request'}. How can I assist you today?`, time: 'Just now', isSender: false }
        ]
      };
      setChats(prev => [newChat, ...prev]);
      setSelectedChatId(newChatId);
      if (currentUser?.role === 'worker') {
        setActiveWorkerBottomTab('messages');
      } else {
        setActiveTab('messages');
      }
    }
  };

  // Keep a reference to the latest chats state to bypass dependencies and prevent intervals from restarting
  const chatsRef = React.useRef(chats);
  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  // Fetch messages dynamically when a chat thread is opened
  useEffect(() => {
    let intervalId: any = null;
    if (!selectedChatId || !isDjangoOnline()) return;

    const loadChatMessages = async () => {
      const activeChat = chatsRef.current.find(c => c.id === selectedChatId);
      if (activeChat && activeChat.apiUserId) {
        try {
          const msgs = await apiService.fetchMessages(activeChat.apiUserId);
          if (msgs) {
            setChats(prevChats => prevChats.map(c => {
              if (c.id === selectedChatId) {
                // Avoid redundant state updates if messages have not changed
                if (JSON.stringify(c.messages) !== JSON.stringify(msgs)) {
                  return { ...c, messages: msgs };
                }
              }
              return c;
            }));
          }
        } catch (e) {
          console.log('[API] Error loading messages for chat:', e);
        }
      }
    };

    // Load immediately on open
    loadChatMessages();

    // Poll every 3 seconds for real-time messages
    intervalId = setInterval(loadChatMessages, 3000);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [selectedChatId]);

  // Handle worker booking
  const handleBookNow = (worker: any) => {
    setSelectedWorker(worker);
    setSelectedService(worker.category);
    setActiveTab('book');
  };

  const handleCancelBooking = (bookingId: string, apiId?: number) => {
    const performCancel = async () => {
      if (isDjangoOnline() && apiId) {
        try {
          await apiService.updateBooking(apiId, { status: 'cancelled' });
          console.log('[API] Booking cancelled in backend database');
        } catch (err) {
          console.log('[API] Failed to cancel booking on backend:', err);
        }
      }
      // Update local state
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b));
      if (Platform.OS === 'web') {
        alert("Booking cancelled successfully.");
      } else {
        Alert.alert("Booking Cancelled", "Your booking has been cancelled successfully.");
      }
    };

    if (Platform.OS === 'web') {
      const confirmCancel = window.confirm("Are you sure you want to cancel this booking?");
      if (confirmCancel) {
        performCancel();
      }
    } else {
      Alert.alert(
        "Cancel Booking",
        "Are you sure you want to cancel this booking?",
        [
          { text: "No", style: "cancel" },
          { 
            text: "Yes, Cancel", 
            style: "destructive",
            onPress: performCancel
          }
        ]
      );
    }
  };

  const handleSearchAndNavigate = (query: string) => {
    const q = query.toLowerCase().trim();
    if (!q) return;

    // Match query to one of the CATEGORIES
    const matchedCategory = CATEGORIES.find(c => {
      if (c.name === 'More Services') return false;
      const cName = c.name.toLowerCase();
      return cName.includes(q) || q.includes(cName) ||
             (q.includes('electr') && cName.includes('electr')) ||
             (q.includes('plumb') && cName.includes('plumb')) ||
             (q.includes('carp') && cName.includes('carp')) ||
             (q.includes('ac') && cName.includes('ac')) ||
             (q.includes('driv') && cName.includes('driv')) ||
             (q.includes('clean') && cName.includes('clean')) ||
             (q.includes('paint') && cName.includes('paint')) ||
             (q.includes('appliance') && cName.includes('appliance'));
    });

    if (matchedCategory) {
      setSelectedService(matchedCategory.name);
      setBookingMode('quick');
      setActiveTab('book');
    } else {
      // If no exact category matched, fallback to custom job booking with the query as title
      setSelectedService(query);
      setBookingMode('custom');
      setCustomJobTitle(query);
      setActiveTab('book');
    }
  };

  const renderPromoBanners = () => {
    const banners = [
      {
        id: 'p1',
        title: 'AC Repair & Service',
        subtitle: 'Beat the heat with expert maintenance',
        tag: 'SPECIAL OFFER',
        discount: 'Flat ₹150 Off',
        color: ['#008B94', '#00B4C1'],
        image: require('@/assets/images/worker_ac.png'),
        service: 'AC Repair'
      },
      {
        id: 'p2',
        title: 'Professional Plumbing',
        subtitle: 'Leakage repairs & installations',
        tag: 'TRUSTED EXPERTS',
        discount: 'Starting @ ₹99',
        color: ['#1E3A8A', '#3B82F6'],
        image: require('@/assets/images/worker_plumber.png'),
        service: 'Plumber'
      },
      {
        id: 'p3',
        title: 'Expert Electricians',
        subtitle: 'Safe & certified household wiring',
        tag: 'SAFETY FIRST',
        discount: 'Fast 30-min response',
        color: ['#D97706', '#F59E0B'],
        image: require('@/assets/images/worker_electrician.png'),
        service: 'Electrician'
      },
      {
        id: 'p4',
        title: 'Custom Carpentry Work',
        subtitle: 'Furniture repair & installations',
        tag: 'PREMIUM QUALITY',
        discount: 'Up to 20% Off',
        color: ['#78350F', '#B45309'],
        image: require('@/assets/images/worker_carpenter.png'),
        service: 'Carpenter'
      },
      {
        id: 'p5',
        title: 'Professional Painting',
        subtitle: 'Fresh look for your home walls',
        tag: 'BEST PRICE',
        discount: 'Free consultation',
        color: ['#065F46', '#10B981'],
        image: require('@/assets/images/worker_painter.png'),
        service: 'Painter'
      }
    ];

    return (
      <View style={{ marginHorizontal: 16, marginTop: 15, marginBottom: 25 }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#111', marginBottom: 12 }}>Special Offers & Services</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingBottom: 5 }}
        >
          {banners.map((b) => (
            <TouchableOpacity
              key={b.id}
              style={{
                width: 290,
                height: 140,
                borderRadius: 16,
                overflow: 'hidden',
                position: 'relative',
              }}
              onPress={() => {
                setSelectedService(b.service);
                setBookingMode('quick');
                setActiveTab('book');
              }}
            >
              <LinearGradient
                colors={b.color as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  flex: 1,
                  padding: 16,
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ flex: 1, paddingRight: 90 }}>
                  <View style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 6,
                    alignSelf: 'flex-start',
                    marginBottom: 6,
                  }}>
                    <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#FFF', letterSpacing: 0.5 }}>{b.tag}</Text>
                  </View>
                  <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#FFF', lineHeight: 20 }}>{b.title}</Text>
                  <Text style={{ fontSize: 11, color: '#E0F2FE', marginTop: 4, lineHeight: 14 }} numberOfLines={2}>{b.subtitle}</Text>
                </View>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 'auto' }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#FFF', backgroundColor: 'rgba(0,0,0,0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>{b.discount}</Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#FFF', marginLeft: 10 }}>Book Now &rarr;</Text>
                </View>

                {/* Banner Absolute Image */}
                <Image 
                  source={b.image} 
                  style={{
                    position: 'absolute',
                    right: 10,
                    bottom: 10,
                    width: 90,
                    height: 90,
                    resizeMode: 'contain',
                    opacity: 0.95
                  }}
                />
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const handleContinueToConfirm = () => {
    // Form Validation Checks
    if (bookingMode === 'quick' && !selectedService) {
      Alert.alert("Required Field", "Please select a service category.");
      return;
    }
    
    if (bookingMode === 'custom' && !customJobTitle.trim()) {
      Alert.alert("Required Field", "Please describe your custom job requirement (e.g., Living room painting).");
      return;
    }

    if (bookingDate === 'Select Date') {
      Alert.alert("Required Field", "Please select a scheduled date for the service.");
      return;
    }

    if (bookingTime === 'Select Time') {
      Alert.alert("Required Field", "Please select a preferred arrival time slot.");
      return;
    }

    if (!bookingAddress.trim()) {
      Alert.alert("Required Field", "Please provide a delivery/service address.");
      return;
    }

    const parsedBudget = parseInt(bookingBudget, 10);
    if (isNaN(parsedBudget) || parsedBudget <= 0) {
      Alert.alert("Invalid Budget", "Please enter a valid price/budget (e.g., ₹500).");
      return;
    }

    setConfirmModalVisible(true);
  };

  const handleFinalBookingSubmit = async () => {
    setIsSubmittingBooking(true);
    const finalServiceTitle = bookingMode === 'custom' 
      ? (customJobTitle.trim() || selectedService || 'Custom Job Requirement')
      : (selectedService || 'Electrician');

    const budgetNum = parseInt(bookingBudget, 10) || 649;
    const generatedBookingId = '#WM' + Math.floor(10000 + Math.random() * 90000);

    const jobMetaData = {
      id: 'b' + (bookings.length + 1),
      isCustom: bookingMode === 'custom',
      service: finalServiceTitle,
      bookingId: generatedBookingId,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      address: bookingAddress || '2nd Floor, 35, Anna Nagar, Chennai - 600040',
      date: bookingDate === 'Select Date' ? 'Today' : bookingDate,
      time: bookingTime === 'Select Time' ? '05:00 PM - 07:00 PM' : bookingTime,
      price: `₹${budgetNum}`,
      status: 'upcoming',
      paymentType: paymentMethod === 'online' ? 'Payment Online' : 'Cash on Service',
      workerName: selectedWorker ? selectedWorker.name : (
        finalServiceTitle.toLowerCase().includes('plumb') ? 'Suresh Kumar' :
        finalServiceTitle.toLowerCase().includes('electr') ? 'Ramesh Electrician' :
        finalServiceTitle.toLowerCase().includes('ac') ? 'Arun AC Technician' : 'WorkMatch Assigned Expert'
      ),
      workerRating: selectedWorker ? selectedWorker.rating : '4.8',
      workerReviews: selectedWorker ? selectedWorker.reviews || '230' : '230',
      workerRole: selectedService || 'Worker Technician',
      workerExp: '5+ Years Exp.',
      workerImage: selectedWorker ? selectedWorker.image : (
        finalServiceTitle.toLowerCase().includes('plumb') ? require('@/assets/images/worker_plumber.png') :
        finalServiceTitle.toLowerCase().includes('electr') ? require('@/assets/images/worker_electrician.png') :
        finalServiceTitle.toLowerCase().includes('ac') ? require('@/assets/images/worker_ac.png') : require('@/assets/images/worker_painter.png')
      ),
      icon: finalServiceTitle.toLowerCase().includes('plumb') ? 'water-pump' : 
            finalServiceTitle.toLowerCase().includes('electr') ? 'lightning-bolt' :
            finalServiceTitle.toLowerCase().includes('carpenter') ? 'hammer' :
            finalServiceTitle.toLowerCase().includes('ac') ? 'air-conditioner' : 'brush',
      description: additionalDetails || 'Customer requested service job.',
      worker: selectedWorker ? (selectedWorker.apiId || selectedWorker.id) : null,
    };

    if (isDjangoOnline()) {
      try {
        await apiService.createBooking({
          categoryName: selectedService || 'Technician',
          title: finalServiceTitle,
          description: additionalDetails || `Required ${finalServiceTitle} service at home.`,
          location: bookingAddress || '2nd Floor, 35, Anna Nagar, Chennai - 600040',
          budget: budgetNum,
          startDate: bookingDate,
          bookingId: generatedBookingId,
          timeSlot: bookingTime === 'Select Time' ? '10:00 AM' : bookingTime,
          paymentMethod: paymentMethod || 'cash',
          workerId: selectedWorker ? (selectedWorker.apiId || selectedWorker.id) : undefined,
        });

        const freshBookings = await apiService.fetchMyBookings();
        if (freshBookings) {
          setBookings(freshBookings);
          userStorage.saveBookings(freshBookings);
        } else {
          const updated = [jobMetaData, ...bookings];
          setBookings(updated);
          userStorage.saveBookings(updated);
        }
      } catch (e) {
        console.log('[API] Error posting job on server:', e);
        const updated = [jobMetaData, ...bookings];
        setBookings(updated);
        userStorage.saveBookings(updated);
      }
    } else {
      const updated = [jobMetaData, ...bookings];
      setBookings(updated);
      userStorage.saveBookings(updated);
    }

    setPostedJobDetail(jobMetaData);
    setIsSubmittingBooking(false);
    setConfirmModalVisible(false);

    // Reset inputs
    setSelectedService('');
    setCustomJobTitle('');
    setBookingDate('Select Date');
    setBookingTime('Select Time');
    setBookingAddress('');
    setAdditionalDetails('');
    setBookingBudget('649');
    setSelectedWorker(null);

    // Trigger success popup
    setBookingSuccessVisible(true);
  };

  const renderAllWorkersModal = () => {
    // Show only real database workers list
    const combined = [...workersList];

    const filtered = combined.filter(w => {
      const q = workersSearchQuery.toLowerCase().trim();
      const cat = selectedFilterCategory.toLowerCase().trim();
      
      let matchesSearch = false;
      if (!q) {
        matchesSearch = true;
      } else {
        const name = w.name.toLowerCase();
        const wc = w.category.toLowerCase();
        if (name.includes(q) || wc.includes(q) || q.includes(wc)) {
          matchesSearch = true;
        } else if (
          (q.includes('electr') && wc.includes('electr')) ||
          (q.includes('plumb') && wc.includes('plumb')) ||
          (q.includes('carp') && wc.includes('carp')) ||
          (q.includes('ac') && wc.includes('ac')) ||
          (q.includes('driv') && wc.includes('driv')) ||
          (q.includes('clean') && wc.includes('clean')) ||
          (q.includes('paint') && wc.includes('paint')) ||
          (q.includes('appliance') && wc.includes('appliance'))
        ) {
          matchesSearch = true;
        }
      }

      const matchesCategory = !cat || w.category.toLowerCase().includes(cat) || 
                              (cat.includes('electr') && w.category.toLowerCase().includes('electr')) ||
                              (cat.includes('plumb') && w.category.toLowerCase().includes('plumb')) ||
                              (cat.includes('carp') && w.category.toLowerCase().includes('carp')) ||
                              (cat.includes('ac') && w.category.toLowerCase().includes('ac')) ||
                              (cat.includes('appliance') && w.category.toLowerCase().includes('appliance')) ||
                              (cat.includes('driv') && w.category.toLowerCase().includes('driv'));
      
      return matchesSearch && matchesCategory;
    });

    return (
      <Modal
        visible={allWorkersModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAllWorkersModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, height: '90%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>All Available Workers</Text>
              <TouchableOpacity onPress={() => setAllWorkersModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={[styles.searchRow, { marginHorizontal: 0, marginBottom: 15 }]}>
              <Ionicons name="search-outline" size={18} color="#888" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or skill..."
                placeholderTextColor="#999"
                value={workersSearchQuery}
                onChangeText={setWorkersSearchQuery}
              />
            </View>

            {/* Category Filter Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 15 }}>
              <TouchableOpacity 
                style={[styles.budgetChip, !selectedFilterCategory && styles.budgetChipActive, { marginRight: 6 }]}
                onPress={() => setSelectedFilterCategory('')}
              >
                <Text style={[styles.budgetChipText, !selectedFilterCategory && styles.budgetChipTextActive]}>All Skills</Text>
              </TouchableOpacity>
              {CATEGORIES.filter(c => c.name !== 'More Services').map(c => {
                const isSel = selectedFilterCategory === c.name;
                return (
                  <TouchableOpacity 
                    key={c.id}
                    style={[styles.budgetChip, isSel && styles.budgetChipActive, { marginRight: 6 }]}
                    onPress={() => setSelectedFilterCategory(isSel ? '' : c.name)}
                  >
                    <Text style={[styles.budgetChipText, isSel && styles.budgetChipTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Workers List */}
            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              {filtered.length === 0 ? (
                <View style={{ alignItems: 'center', marginVertical: 40 }}>
                  <Ionicons name="sad-outline" size={48} color="#999" />
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#555', marginTop: 10 }}>No workers match this filter</Text>
                </View>
              ) : (
                filtered.map(worker => (
                  <View key={worker.id} style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    padding: 12, 
                    borderWidth: 1, 
                    borderColor: '#EBF0F5', 
                    borderRadius: 12, 
                    marginBottom: 12,
                    backgroundColor: '#FFF' 
                  }}>
                    <Image source={worker.image} style={{ width: 60, height: 60, borderRadius: 10, marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>{worker.name}</Text>
                      <Text style={{ fontSize: 11, color: '#008B94', fontWeight: 'bold', marginTop: 2 }}>{worker.category}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Ionicons name="star" size={12} color="#FFD700" style={{ marginRight: 2 }} />
                        <Text style={{ fontSize: 11, color: '#666', fontWeight: 'bold' }}>{worker.rating}</Text>
                        <Text style={{ fontSize: 10, color: '#888', marginLeft: 6 }}>{worker.experience}</Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      style={{ backgroundColor: '#008B94', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }}
                      onPress={() => {
                        setAllWorkersModalVisible(false);
                        handleBookNow(worker);
                      }}
                    >
                      <Text style={{ color: '#FFF', fontSize: 11, fontWeight: 'bold' }}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // UI Components inside the Home tab
  const renderHomeContent = () => (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 70, paddingBottom: 110 }}
    >
      {/* Offline Warning Banner */}
      {!isDjangoOnline() && (
        <View style={{
          backgroundColor: '#FFF3CD',
          borderColor: '#FFEBAA',
          borderWidth: 1,
          padding: 12,
          marginHorizontal: 16,
          borderRadius: 12,
          marginBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}>
          <Ionicons name="warning" size={18} color="#856404" />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#856404' }}>Django Backend Offline</Text>
            <Text style={{ fontSize: 10, color: '#856404', lineHeight: 14 }}>
              Orders are currently saved locally. Run "python manage.py runserver 0.0.0.0:8000" in your backend directory to allow mobile device connection.
            </Text>
          </View>
        </View>
      )}

      {/* Hero Section */}
      <View style={styles.heroWrapper}>
        <LinearGradient
          colors={['#01213F', '#001020']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroGradient}
        >
          <View style={styles.heroContent}>
            {/* Top Action Bar with Greeting */}
            <View style={styles.heroHeaderRow}>
              <Text style={styles.helloText}>Hello, {currentUser?.name || 'Customer'}! 👋</Text>
            </View>

            {/* Main Hero Row: Text Left, Mascot Right */}
            <View style={styles.heroMainRow}>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroTitle}>
                  Find trusted workers{'\n'}for your <Text style={styles.highlightText}>home services</Text>
                </Text>

                {/* Badges row */}
                <View style={styles.badgesContainer}>
                  <View style={styles.badgeItem}>
                    <Ionicons name="checkmark-circle" size={14} color="#00CBD6" />
                    <Text style={styles.badgeText}>Verified Workers</Text>
                  </View>
                  <View style={styles.badgeItem}>
                    <Ionicons name="checkmark-circle" size={14} color="#00CBD6" />
                    <Text style={styles.badgeText}>On-time Service</Text>
                  </View>
                  <View style={styles.badgeItem}>
                    <Ionicons name="checkmark-circle" size={14} color="#00CBD6" />
                    <Text style={styles.badgeText}>Affordable Prices</Text>
                  </View>
                </View>
              </View>

              {/* Mascot Illustration Right */}
              <View style={styles.mascotWrapper}>
                <Image
                  source={require('@/assets/images/mascot.png')}
                  style={styles.mascotImage}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>

          {/* Location & Search Bar Card */}
          <View style={styles.searchCard}>
            {/* Location selector */}
            <TouchableOpacity 
              style={styles.locationSelector}
              onPress={() => setLocationModalVisible(true)}
            >
              <Ionicons name="location-sharp" size={18} color="#008B94" style={styles.locIcon} />
              <Text style={styles.locationText}>{selectedLocation}</Text>
              <Ionicons name="chevron-down-outline" size={14} color="#666" />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Search Input Row */}
            <View style={styles.searchRow}>
              <TextInput
                style={[styles.searchInput, { paddingLeft: 4 }]}
                placeholder="Search services (e.g. Plumber, Electrician)"
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => handleSearchAndNavigate(searchQuery)}
                returnKeyType="search"
              />
              <TouchableOpacity 
                style={styles.searchButton}
                onPress={() => handleSearchAndNavigate(searchQuery)}
              >
                <Ionicons name="search" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Main Content Area (White Background) */}
      <View style={styles.whiteSection}>
        {/* Categories Section */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((category) => {
            const isSelected = searchQuery === category.name;
            return (
              <TouchableOpacity 
                key={category.id} 
                style={styles.categoryItem}
                onPress={() => {
                  if (category.name === 'More Services') {
                    setAllCategoriesModalVisible(true);
                  } else {
                    setSelectedService(category.name);
                    setBookingMode('quick');
                    setActiveTab('book');
                  }
                }}
              >
                <View style={[
                  styles.categoryIconCircle, 
                  isSelected && { backgroundColor: '#008B94' }
                ]}>
                  <MaterialCommunityIcons 
                    name={category.icon as any} 
                    size={24} 
                    color={isSelected ? '#FFF' : '#008B94'} 
                  />
                </View>
                <Text style={[
                  styles.categoryLabel, 
                  isSelected && { color: '#008B94', fontWeight: 'bold' }
                ]}>{category.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Special Offers & Services Promo Banners */}
        {renderPromoBanners()}

        {(() => {
          const filtered = workersList.filter(worker => {
            const q = searchQuery.toLowerCase().trim();
            if (!q) return true;

            // Match name
            if (worker.name.toLowerCase().includes(q)) return true;

            // Match category with helper mapping
            const wc = worker.category.toLowerCase();
            if (wc.includes(q) || q.includes(wc)) return true;
            if (q.includes('electr') && wc.includes('electr')) return true;
            if (q.includes('plumb') && wc.includes('plumb')) return true;
            if (q.includes('carp') && wc.includes('carp')) return true;
            if (q.includes('ac') && wc.includes('ac')) return true;
            if (q.includes('appliance') && wc.includes('appliance')) return true;
            if (q.includes('driv') && wc.includes('driv')) return true;
            
            return false;
          });

          const displayList = filtered.slice(0, 5);

          if (displayList.length > 0) {
            return (
              <View>
                {/* Verified Workers Online Section */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Verified Workers Online</Text>
                  <TouchableOpacity onPress={() => setAllWorkersModalVisible(true)}>
                    <Text style={styles.seeAllText}>See all <Ionicons name="chevron-forward" size={12} color="#008B94" /></Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.popularWorkersScroll}
                >
                  {displayList.map((worker) => (
                    <View key={worker.id} style={styles.workerCard}>
                      <View style={styles.workerImageWrapper}>
                        <Image source={worker.image} style={styles.workerImage} />
                        <View style={styles.ratingBadge}>
                          <Ionicons name="star" size={12} color="#FFD700" />
                          <Text style={styles.ratingText}>{worker.rating}</Text>
                        </View>
                      </View>
                      
                      <View style={styles.workerInfo}>
                        <Text style={styles.workerName}>{worker.name}</Text>
                        <Text style={styles.workerCategory}>{worker.category}</Text>
                        <View style={styles.distanceRow}>
                          <Ionicons name="location-outline" size={12} color="#888" />
                          <Text style={styles.distanceText}>{worker.distance}</Text>
                        </View>
                      </View>

                      <TouchableOpacity 
                        style={styles.bookNowButton}
                        onPress={() => handleBookNow(worker)}
                      >
                        <Text style={styles.bookNowText}>Book Now</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            );
          }
          return null;
        })()}



        {/* Emergency Section Banner */}
        <TouchableOpacity 
          style={styles.emergencyBanner}
          onPress={() => setEmergencyModalVisible(true)}
        >
          <View style={styles.emergencyIconWrapper}>
            <MaterialCommunityIcons name="alert-decagram" size={28} color="#FF6B6B" />
          </View>
          <View style={styles.emergencyTextWrapper}>
            <Text style={styles.emergencyTitle}>Need Urgent Help?</Text>
            <Text style={styles.emergencySubtitle}>
              Book verified workers for emergency services
            </Text>
          </View>
          <View style={styles.emergencyButton}>
            <Text style={styles.emergencyButtonText}>View Emergency</Text>
            <Ionicons name="chevron-forward" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>

        {/* Why Choose Us Section */}
        <View style={styles.whyChooseSection}>
          <Text style={styles.whyChooseTitle}>Why Choose WorkMatch?</Text>

          <View style={styles.whyChooseGrid}>
            <View style={styles.whyChooseCard}>
              <View style={[styles.chooseIconCircle, { backgroundColor: '#EBFBFA' }]}>
                <Ionicons name="shield-checkmark" size={24} color="#008B94" />
              </View>
              <Text style={styles.chooseCardTitle}>Verified Workers</Text>
              <Text style={styles.chooseCardDesc}>Background verified & trusted experts</Text>
            </View>

            <View style={styles.whyChooseCard}>
              <View style={[styles.chooseIconCircle, { backgroundColor: '#EBFBFA' }]}>
                <Ionicons name="time" size={24} color="#008B94" />
              </View>
              <Text style={styles.chooseCardTitle}>On-time Service</Text>
              <Text style={styles.chooseCardDesc}>Fast response & on-time arrival</Text>
            </View>

            <View style={styles.whyChooseCard}>
              <View style={[styles.chooseIconCircle, { backgroundColor: '#EBFBFA' }]}>
                <Ionicons name="wallet" size={24} color="#008B94" />
              </View>
              <Text style={styles.chooseCardTitle}>Affordable Pricing</Text>
              <Text style={styles.chooseCardDesc}>Transparent pricing with no hidden cost</Text>
            </View>

            <View style={styles.whyChooseCard}>
              <View style={[styles.chooseIconCircle, { backgroundColor: '#EBFBFA' }]}>
                <Ionicons name="thumbs-up" size={24} color="#008B94" />
              </View>
              <Text style={styles.chooseCardTitle}>Satisfaction Guaranteed</Text>
              <Text style={styles.chooseCardDesc}>100% satisfaction or re-service</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderBookingCard = (booking: any) => {
    const isCompleted = booking.status === 'completed';
    const isUpcoming = booking.status === 'upcoming';
    const isCancelled = booking.status === 'cancelled';
    
    return (
      <View key={booking.id} style={styles.bookingCardItem}>
        {/* Top Details Row */}
        <View style={styles.bookingCardTopRow}>
          {/* Left Service Icon */}
          <View style={styles.bookingCardIconCircle}>
            <MaterialCommunityIcons name={booking.icon} size={28} color="#008B94" />
          </View>
          
          {/* Middle Info */}
          <View style={styles.bookingCardMiddleInfo}>
            <Text style={styles.bookingCardServiceTitle}>{booking.service}</Text>
            <Text style={styles.bookingCardIdText}>Booking ID: {booking.bookingId}</Text>
            
            <View style={styles.bookingCardLocRow}>
              <Ionicons name="location-outline" size={13} color="#666" style={{ marginTop: 2, marginRight: 4 }} />
              <Text style={styles.bookingCardLocText} numberOfLines={2}>{booking.address}</Text>
            </View>
            
            <View style={styles.bookingCardDateRow}>
              <Ionicons name="calendar-outline" size={13} color="#666" style={{ marginRight: 4 }} />
              <Text style={styles.bookingCardDateText}>{booking.date}  •  {booking.time}</Text>
            </View>
          </View>
          
          {/* Right Price & Status Badge */}
          <View style={styles.bookingCardRightCol}>
            <View style={[
              styles.bookingStatusBadge,
              isCompleted && styles.statusCompletedBadge,
              isCancelled && styles.statusCancelledBadge,
            ]}>
              <Text style={[
                styles.bookingStatusText,
                isCompleted && styles.statusCompletedText,
                isCancelled && styles.statusCancelledText,
              ]}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Text>
            </View>
            
            <Text style={styles.bookingCardPrice}>{booking.price}</Text>
            <Text style={styles.bookingCardPaymentType}>{booking.paymentType}</Text>
            
            {isCompleted && (
              <View style={styles.completedStarsRow}>
                {[1, 2, 3, 4, 5].map(star => (
                  <Ionicons key={star} name="star" size={12} color="#008B94" />
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardInternalDivider} />

        {/* Rapido-Style Customer Job Completion OTP Badge */}
        {(isUpcoming || booking.status === 'in_progress') && (
          <View style={{
            backgroundColor: '#FEF3C7',
            borderWidth: 1,
            borderColor: '#F59E0B',
            borderRadius: 10,
            padding: 10,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="key" size={14} color="#D97706" style={{ marginRight: 5 }} />
                <Text style={{ fontSize: 11.5, fontWeight: 'bold', color: '#92400E' }}>Job Completion OTP</Text>
              </View>
              <Text style={{ fontSize: 10, color: '#78350F', marginTop: 2 }}>
                Share this 4-digit OTP with worker when job is finished to verify order completion.
              </Text>
            </View>

            <View style={{
              backgroundColor: '#D97706',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#D97706',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 3,
              elevation: 2,
            }}>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#FFF', letterSpacing: 2 }}>
                {booking.otp || userStorage.generateBookingOtp(booking.bookingId || booking.id)}
              </Text>
            </View>
          </View>
        )}

        {/* Bottom Worker Details Row */}
        <View style={{ marginTop: 10 }}>
          {booking.worker ? (
            <View style={styles.bookingCardBottomRow}>
              <View style={styles.bookingCardWorkerBox}>
                <Image source={booking.workerImage} style={styles.bookingCardWorkerAvatar} />
                <View style={styles.bookingCardWorkerInfo}>
                  <Text style={styles.bookingCardWorkerName} numberOfLines={1}>{booking.workerName}</Text>
                  <View style={styles.workerRatingLine}>
                    <Ionicons name="star" size={10} color="#FFD700" style={{ marginRight: 2 }} />
                    <Text style={styles.workerRatingNumber}>{booking.workerRating} ({booking.workerReviews})</Text>
                  </View>
                  <Text style={styles.bookingCardWorkerRole} numberOfLines={1}>
                    {booking.workerRole}  •  {booking.workerExp}
                  </Text>
                </View>
              </View>

              <View style={styles.bookingCardActions}>
                {isUpcoming && (
                  <TouchableOpacity 
                    style={[styles.rescheduleButton, { backgroundColor: '#E6F6F6', borderColor: '#008B94' }]}
                    onPress={() => handleOpenChatWithPartner(booking.workerName, booking.workerRole, booking)}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={12} color="#008B94" style={{ marginRight: 4 }} />
                    <Text style={[styles.rescheduleButtonText, { color: '#008B94' }]}>Chat</Text>
                  </TouchableOpacity>
                )}

                {isUpcoming && (
                  <TouchableOpacity 
                    style={styles.rescheduleButton}
                    onPress={() => {
                      setReschedulingId(booking.id);
                      setRescheduleDate(booking.date);
                      setRescheduleTime(booking.time);
                      setRescheduleModalVisible(true);
                    }}
                  >
                    <Ionicons name="calendar-outline" size={12} color="#008B94" style={{ marginRight: 4 }} />
                    <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                  </TouchableOpacity>
                )}

                {isUpcoming && (
                  <TouchableOpacity 
                    style={[styles.rescheduleButton, { backgroundColor: '#FFF5F5', borderColor: '#EF4444' }]}
                    onPress={() => handleCancelBooking(booking.id, booking.apiId)}
                  >
                    <Ionicons name="close-circle-outline" size={12} color="#EF4444" style={{ marginRight: 4 }} />
                    <Text style={[styles.rescheduleButtonText, { color: '#EF4444' }]}>Cancel</Text>
                  </TouchableOpacity>
                )}

                {isUpcoming && (
                  <TouchableOpacity 
                    style={styles.viewDetailsButton}
                    onPress={() => {
                      setSelectedBookingDetail(booking);
                      setDetailsModalVisible(true);
                    }}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                    <Ionicons name="chevron-forward" size={12} color="#FFF" style={{ marginLeft: 2 }} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {/* Waiting status line */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF9E6', borderColor: '#FFEBAA', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }}>
                <Ionicons name="time" size={15} color="#D97706" />
                <Text style={{ fontSize: 11, color: '#D97706', fontWeight: '600' }}>
                  Waiting for worker acceptance...
                </Text>
              </View>

              {/* Action Buttons row (pushed below the waiting line to avoid horizontal clipping) */}
              <View style={[styles.bookingCardActions, { justifyContent: 'flex-end', gap: 8 }]}>
                {isUpcoming && (
                  <TouchableOpacity 
                    style={[styles.rescheduleButton, { minWidth: 90 }]}
                    onPress={() => {
                      setReschedulingId(booking.id);
                      setRescheduleDate(booking.date);
                      setRescheduleTime(booking.time);
                      setRescheduleModalVisible(true);
                    }}
                  >
                    <Ionicons name="calendar-outline" size={12} color="#008B94" style={{ marginRight: 4 }} />
                    <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                  </TouchableOpacity>
                )}

                {isUpcoming && (
                  <TouchableOpacity 
                    style={[styles.rescheduleButton, { minWidth: 90, backgroundColor: '#FFF5F5', borderColor: '#EF4444' }]}
                    onPress={() => handleCancelBooking(booking.id, booking.apiId)}
                  >
                    <Ionicons name="close-circle-outline" size={12} color="#EF4444" style={{ marginRight: 4 }} />
                    <Text style={[styles.rescheduleButtonText, { color: '#EF4444' }]}>Cancel</Text>
                  </TouchableOpacity>
                )}

                {isUpcoming && (
                  <TouchableOpacity 
                    style={[styles.viewDetailsButton, { minWidth: 95 }]}
                    onPress={() => {
                      setSelectedBookingDetail(booking);
                      setDetailsModalVisible(true);
                    }}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                    <Ionicons name="chevron-forward" size={12} color="#FFF" style={{ marginLeft: 2 }} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Render Completed/Cancelled Actions */}
          {!isUpcoming && (
            <View style={[styles.bookingCardActions, { justifyContent: 'flex-end', marginTop: 6 }]}>
              {isCompleted && (
                <TouchableOpacity 
                  style={styles.bookAgainButton}
                  onPress={() => {
                    const newBooking = {
                      ...booking,
                      id: 'b' + (bookings.length + 1),
                      bookingId: '#WM' + Math.floor(10000 + Math.random() * 90000),
                      status: 'upcoming',
                      date: 'Tomorrow',
                      time: '10:00 AM',
                      paymentType: 'Payment Online',
                    };
                    delete newBooking.stars;
                    setBookings([newBooking, ...bookings]);
                    Alert.alert("Success", `Re-booked ${booking.service}! A new upcoming booking has been created.`);
                  }}
                >
                  <Ionicons name="refresh" size={13} color="#008B94" style={{ marginRight: 4 }} />
                  <Text style={styles.bookAgainText}>Book Again</Text>
                </TouchableOpacity>
              )}

              {isCancelled && (
                <TouchableOpacity 
                  style={styles.bookAgainButton}
                  onPress={() => {
                    const newBooking = {
                      ...booking,
                      id: 'b' + (bookings.length + 1),
                      bookingId: '#WM' + Math.floor(10000 + Math.random() * 90000),
                      status: 'upcoming',
                      date: 'Tomorrow',
                      time: '10:00 AM',
                      paymentType: 'Payment Online',
                    };
                    setBookings([newBooking, ...bookings]);
                    Alert.alert("Success", `Re-booked ${booking.service}! A new upcoming booking has been created.`);
                  }}
                >
                  <Ionicons name="refresh" size={13} color="#008B94" style={{ marginRight: 4 }} />
                  <Text style={styles.bookAgainText}>Re-book Service</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  // Book Service Tab View
  const renderBookServiceContent = () => {
    const popularServices = [
      { id: 'ps1', name: 'Electrician', icon: 'lightning-bolt' },
      { id: 'ps2', name: 'Plumber', icon: 'water-pump' },
      { id: 'ps3', name: 'Carpenter', icon: 'hammer' },
      { id: 'ps4', name: 'AC Repair', icon: 'air-conditioner' },
      { id: 'ps5', name: 'Painter', icon: 'brush' },
      { id: 'ps6', name: 'Cleaning', icon: 'broom' },
      { id: 'ps7', name: 'Appliance Repair', icon: 'washing-machine' },
      { id: 'ps8', name: 'Pest Control', icon: 'bug' },
    ];

    const budgetPresets = ['499', '799', '1299', '1999', '2500'];

    return (
      <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 140 + 15, paddingBottom: 110 }}
        >
          {/* Booking Mode Selector Toggle */}
          <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
            <View style={styles.bookingModeToggleBg}>
              <TouchableOpacity 
                style={[styles.bookingModeBtn, bookingMode === 'quick' && styles.bookingModeBtnActive]}
                onPress={() => setBookingMode('quick')}
              >
                <Ionicons name="flash" size={15} color={bookingMode === 'quick' ? '#FFF' : '#666'} style={{ marginRight: 6 }} />
                <Text style={[styles.bookingModeText, bookingMode === 'quick' && styles.bookingModeTextActive]}>
                  Quick Service Booking
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.bookingModeBtn, bookingMode === 'custom' && styles.bookingModeBtnActive]}
                onPress={() => setBookingMode('custom')}
              >
                <Ionicons name="create" size={15} color={bookingMode === 'custom' ? '#FFF' : '#666'} style={{ marginRight: 6 }} />
                <Text style={[styles.bookingModeText, bookingMode === 'custom' && styles.bookingModeTextActive]}>
                  Post Custom Job
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Booking View vs Custom Job Posting View */}
          {bookingMode === 'quick' ? (
            /* Popular Services Section */
            <View style={{ paddingHorizontal: 16 }}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { fontSize: 15 }]}>Select Service Category</Text>
                <TouchableOpacity onPress={() => setAllCategoriesModalVisible(true)}>
                  <Text style={styles.seeAllText}>View All <Ionicons name="chevron-forward" size={12} color="#008B94" /></Text>
                </TouchableOpacity>
              </View>

              <View style={styles.bookPopularServicesGrid}>
                {popularServices.map((service) => {
                  const isActive = selectedService === service.name;
                  return (
                    <TouchableOpacity 
                      key={service.id}
                      style={[styles.bookServiceCard, isActive && styles.bookServiceCardActive]}
                      onPress={() => {
                        setSelectedService(service.name);
                        const priceMap: Record<string, string> = {
                          'Electrician': '499',
                          'Plumber': '399',
                          'Carpenter': '450',
                          'AC Repair': '549',
                          'Painter': '1299',
                          'Cleaning': '699',
                          'Appliance Repair': '799',
                          'Pest Control': '899',
                        };
                        const est = priceMap[service.name] || '649';
                        setBookingBudget(est);
                      }}
                    >
                      <View style={styles.bookServiceCardIcon}>
                        <MaterialCommunityIcons name={service.icon as any} size={26} color={isActive ? '#FFF' : '#008B94'} />
                      </View>
                      <Text style={[styles.bookServiceCardText, isActive && { color: '#008B94', fontWeight: 'bold' }]}>
                        {service.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : (
            /* Custom Job Posting Section */
            <View style={{ paddingHorizontal: 16 }}>
              <Text style={[styles.sectionTitle, { fontSize: 15, marginBottom: 10 }]}>Post Custom Job Details</Text>
              
              <View style={styles.customJobBox}>
                <Text style={styles.inputLabelHeader}>Job Requirement Title *</Text>
                <TextInput 
                  style={styles.customJobInput}
                  placeholder="e.g. Full kitchen plumbing & tap replacement"
                  placeholderTextColor="#999"
                  value={customJobTitle}
                  onChangeText={setCustomJobTitle}
                />

                <Text style={[styles.inputLabelHeader, { marginTop: 14 }]}>Category (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {['Electrician', 'Plumber', 'Carpenter', 'AC Repair', 'Painter', 'Cleaning', 'Home Appliances', 'Drivers', 'CCTV', 'General Handyman'].map((cat) => (
                    <TouchableOpacity 
                      key={cat}
                      style={[styles.categoryChip, selectedService === cat && styles.categoryChipActive]}
                      onPress={() => {
                        const newCat = selectedService === cat ? '' : cat;
                        setSelectedService(newCat);
                        if (newCat) {
                          const priceMap: Record<string, string> = {
                            'Electrician': '499',
                            'Plumber': '399',
                            'Carpenter': '450',
                            'AC Repair': '549',
                            'Painter': '1299',
                            'Cleaning': '699',
                            'Home Appliances': '799',
                            'Drivers': '499',
                            'CCTV': '1199',
                            'General Handyman': '599',
                          };
                          setBookingBudget(priceMap[newCat] || '649');
                        }
                      }}
                    >
                      <Text style={[styles.categoryChipText, selectedService === cat && styles.categoryChipTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={[styles.inputLabelHeader, { marginTop: 14 }]}>Estimated Budget (₹)</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TextInput 
                    style={[styles.customJobInput, { width: 120, fontWeight: 'bold', color: '#008B94' }]}
                    keyboardType="numeric"
                    placeholder="649"
                    value={bookingBudget}
                    onChangeText={setBookingBudget}
                  />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {budgetPresets.map((b) => (
                      <TouchableOpacity 
                        key={b}
                        style={[styles.budgetChip, bookingBudget === b && styles.budgetChipActive]}
                        onPress={() => setBookingBudget(b)}
                      >
                        <Text style={[styles.budgetChipText, bookingBudget === b && styles.budgetChipTextActive]}>₹{b}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>
          )}

          {/* How It Works Section */}
          <View style={{ marginTop: 20 }}>
            <LinearGradient
              colors={['#012A4A', '#011A34']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.howItWorksGradient}
            >
              <Text style={styles.howItWorksTitle}>How it works?</Text>
              
              <View style={styles.howItWorksStepsRow}>
                {/* Step 1 */}
                <View style={styles.howItWorksStep}>
                  <View style={styles.howItWorksStepNumberCircle}>
                    <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#00CBD6' }}>1</Text>
                  </View>
                  <Ionicons name="document-text-outline" size={20} color="#FFF" style={styles.howItWorksStepIcon} />
                  <Text style={styles.howItWorksStepTitle}>Post / Select</Text>
                  <Text style={styles.howItWorksStepDesc}>Specify your job requirements</Text>
                </View>

                {/* Step 2 */}
                <View style={styles.howItWorksStep}>
                  <View style={styles.howItWorksStepNumberCircle}>
                    <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#00CBD6' }}>2</Text>
                  </View>
                  <Ionicons name="calendar-outline" size={20} color="#FFF" style={styles.howItWorksStepIcon} />
                  <Text style={styles.howItWorksStepTitle}>Pick Schedule</Text>
                  <Text style={styles.howItWorksStepDesc}>Choose date and time slot</Text>
                </View>

                {/* Step 3 */}
                <View style={styles.howItWorksStep}>
                  <View style={styles.howItWorksStepNumberCircle}>
                    <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#00CBD6' }}>3</Text>
                  </View>
                  <Ionicons name="people-outline" size={20} color="#FFF" style={styles.howItWorksStepIcon} />
                  <Text style={styles.howItWorksStepTitle}>Assign Expert</Text>
                  <Text style={styles.howItWorksStepDesc}>Connect with verified pros</Text>
                </View>

                {/* Step 4 */}
                <View style={styles.howItWorksStep}>
                  <View style={styles.howItWorksStepNumberCircle}>
                    <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#00CBD6' }}>4</Text>
                  </View>
                  <Ionicons name="shield-checkmark-outline" size={20} color="#FFF" style={styles.howItWorksStepIcon} />
                  <Text style={styles.howItWorksStepTitle}>Service Done</Text>
                  <Text style={styles.howItWorksStepDesc}>Enjoy hassle-free service</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Schedule Section */}
          <View style={styles.scheduleSection}>
            <Text style={styles.bookingSectionTitle}>Schedule your service</Text>

            {/* Date Card */}
            <View style={styles.scheduleRowCard}>
              <View style={styles.scheduleIconBox}>
                <Ionicons name="calendar" size={18} color="#008B94" />
              </View>
              <View style={styles.scheduleLabelBox}>
                <Text style={styles.scheduleRowTitle}>Select Date</Text>
                <Text style={styles.scheduleRowDesc}>Choose date for arrival</Text>
              </View>
              <TouchableOpacity 
                style={styles.scheduleDropdown}
                onPress={() => setDatePickerVisible(true)}
              >
                <Text style={styles.scheduleDropdownText}>{bookingDate}</Text>
                <Ionicons name="chevron-down" size={14} color="#666" style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>

            {/* Time Card */}
            <View style={[styles.scheduleRowCard, { marginTop: 12 }]}>
              <View style={styles.scheduleIconBox}>
                <Ionicons name="time" size={18} color="#008B94" />
              </View>
              <View style={styles.scheduleLabelBox}>
                <Text style={styles.scheduleRowTitle}>Select Time</Text>
                <Text style={styles.scheduleRowDesc}>Choose preferred time slot</Text>
              </View>
              <TouchableOpacity 
                style={styles.scheduleDropdown}
                onPress={() => setTimePickerVisible(true)}
              >
                <Text style={styles.scheduleDropdownText}>{bookingTime}</Text>
                <Ionicons name="chevron-down" size={14} color="#666" style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Address Section */}
          <View style={styles.scheduleSection}>
            <Text style={styles.bookingSectionTitle}>Add your address</Text>
            
            <View style={styles.addressLocationBox}>
              <View style={styles.scheduleIconBox}>
                <Ionicons name="location" size={18} color="#008B94" />
              </View>
              <View style={styles.scheduleLabelBox}>
                <Text style={styles.scheduleRowTitle}>Location</Text>
                <Text style={styles.scheduleRowDesc}>Service location address</Text>
              </View>
              <TouchableOpacity 
                style={styles.locationTargetButton}
                onPress={handleFetchRealGpsLocation}
                disabled={isGettingGps}
              >
                {isGettingGps ? (
                  <ActivityIndicator size="small" color="#008B94" style={{ marginRight: 4 }} />
                ) : (
                  <Ionicons name="locate-outline" size={14} color="#008B94" style={{ marginRight: 4 }} />
                )}
                <Text style={styles.locationTargetText}>
                  {isGettingGps ? 'Getting GPS...' : 'Use current location'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.addressInputRow}
              onPress={() => setAddressInputVisible(true)}
            >
              <Text style={bookingAddress ? styles.addressInputText : styles.addressInputPlaceholder}>
                {bookingAddress || 'House / Flat No., Street, Area, Landmark'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#BBB" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>

            {/* Real Google Maps Preview & Navigation Card */}
            <TouchableOpacity 
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#F0F9FF',
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderRadius: 12,
                marginTop: 8,
                borderWidth: 1,
                borderColor: '#BAE6FD',
              }}
              onPress={() => openGoogleMaps(bookingAddress || '2nd Floor, 35, Anna Nagar, Chennai - 600040')}
            >
              <Ionicons name="map" size={16} color="#0284C7" style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#0369A1' }}>PREVIEW IN GOOGLE MAPS</Text>
                <Text style={{ fontSize: 11.5, color: '#0F172A', fontWeight: '500' }} numberOfLines={1}>
                  {bookingAddress || '2nd Floor, 35, Anna Nagar, Chennai - 600040'}
                </Text>
              </View>
              <View style={{ backgroundColor: '#0284C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="navigate-sharp" size={11} color="#FFF" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#FFF' }}>Open Maps</Text>
              </View>
            </TouchableOpacity>
          </View>


          {/* Additional Details */}
          <View style={styles.scheduleSection}>
            <Text style={styles.bookingSectionTitle}>Add additional details (Optional)</Text>
            
            <TouchableOpacity 
              style={styles.detailsRowCard}
              onPress={() => setDetailsInputVisible(true)}
            >
              <View style={styles.scheduleIconBox}>
                <Ionicons name="create" size={18} color="#008B94" />
              </View>
              <View style={styles.scheduleLabelBox}>
                <Text style={styles.scheduleRowTitle}>Describe your issue / instructions</Text>
                <Text style={styles.scheduleRowDesc}>
                  {additionalDetails ? additionalDetails : 'Tell us more about your requirement'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#BBB" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>

          {/* Post Job / Confirm Button */}
          <View style={{ paddingHorizontal: 16, marginTop: 28 }}>
            <TouchableOpacity 
              style={styles.confirmBookingButton}
              onPress={handleContinueToConfirm}
            >
              <Ionicons name={bookingMode === 'custom' ? "paper-plane" : "document-text-outline"} size={18} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.confirmBookingText}>
                {bookingMode === 'custom' ? 'Post Job Requirement Now' : 'Continue to Confirm Booking'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#FFF" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  };

  // Messages Tab View
  const renderBookingsContent = () => {
    // Filter bookings based on active sub-tab and search query
    const filteredBookings = bookings.filter(b => {
      const matchesSearch = b.service.toLowerCase().includes(bookingSearchQuery.toLowerCase()) ||
                            b.bookingId.toLowerCase().includes(bookingSearchQuery.toLowerCase());
      if (selectedBookingTab === 'all') return matchesSearch;
      return b.status === selectedBookingTab && matchesSearch;
    });

    const upcomingList = filteredBookings.filter(b => b.status === 'upcoming');
    const completedList = filteredBookings.filter(b => b.status === 'completed');
    const cancelledList = filteredBookings.filter(b => b.status === 'cancelled');

    return (
      <View style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
        {/* Search & Filter bar overlay */}
        <View style={[styles.bookingsSearchRow, { top: insets.top + 115 }]}>
          <View style={styles.bookingsSearchBox}>
            <Ionicons name="search-outline" size={18} color="#888" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.bookingsSearchInput}
              placeholder="Search by service or booking ID"
              placeholderTextColor="#999"
              value={bookingSearchQuery}
              onChangeText={setBookingSearchQuery}
            />
          </View>
          <TouchableOpacity 
            style={styles.bookingsFilterButton}
            onPress={() => Alert.alert("Filter", "Booking filters toggled")}
          >
            <Ionicons name="funnel-outline" size={16} color="#008B94" style={{ marginRight: 6 }} />
            <Text style={styles.bookingsFilterText}>Filter</Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 115 + 55 + 10, paddingBottom: 110 }}
        >
          {filteredBookings.length === 0 ? (
            <View style={styles.emptyBookingsCard}>
              <Ionicons name="calendar-outline" size={60} color="#008B94" style={{ marginBottom: 15 }} />
              <Text style={styles.emptyBookingsTitle}>No Bookings Found</Text>
              <Text style={styles.emptyBookingsDesc}>
                We couldn't find any bookings matching your active filters or search terms.
              </Text>
              <TouchableOpacity style={styles.emptyBookingsButton} onPress={() => { setSelectedBookingTab('all'); setBookingSearchQuery(''); }}>
                <Text style={styles.emptyBookingsButtonText}>Reset Search</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 16 }}>
              {/* Upcoming Bookings Section */}
              {upcomingList.length > 0 && (
                <View>
                  <Text style={styles.bookingSectionTitle}>Upcoming Bookings</Text>
                  {upcomingList.map(renderBookingCard)}
                </View>
              )}

              {/* Completed Bookings Section */}
              {completedList.length > 0 && (
                <View style={{ marginTop: 15 }}>
                  <Text style={styles.bookingSectionTitle}>Completed Bookings</Text>
                  {completedList.map(renderBookingCard)}
                </View>
              )}

              {/* Cancelled Bookings Section */}
              {cancelledList.length > 0 && (
                <View style={{ marginTop: 15 }}>
                  <Text style={styles.bookingSectionTitle}>Cancelled Bookings</Text>
                  {cancelledList.map(renderBookingCard)}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  // Messages Tab View
  const renderMessagesContent = () => {
    // Filter chats based on tab filter
    const filteredChats = chats.filter(chat => {
      if (activeMessageFilter === 'all') return true;
      return chat.type === activeMessageFilter;
    });

    if (selectedChatId === null) {
      // 1. Chat List (Recent Chats) view
      return (
        <View style={{ flex: 1, backgroundColor: '#FFF' }}>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: insets.top + 115 + 12, paddingBottom: 110 }}
          >
            <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={[styles.sectionTitle, { fontSize: 15 }]}>Recent Chats</Text>
              <TouchableOpacity onPress={() => Alert.alert("Filters", "Filter chats clicked")}>
                <Ionicons name="filter-outline" size={18} color="#008B94" />
              </TouchableOpacity>
            </View>

            <View style={{ borderTopWidth: 1, borderTopColor: '#F3F4F6' }}>
              {filteredChats.map((chat) => {
                const isSupport = chat.type === 'support';
                const isOffers = chat.type === 'offers';
                return (
                  <TouchableOpacity 
                    key={chat.id} 
                    style={styles.chatItem} 
                    onPress={() => {
                      // Mark as read
                      setChats(chats.map(c => String(c.id) === String(chat.id) ? { ...c, unread: 0 } : c));
                      setSelectedChatId(chat.id);
                    }}
                  >
                    {chat.avatar ? (
                      <Image source={chat.avatar} style={styles.chatAvatar} />
                    ) : (
                      <View style={[styles.chatAvatar, { backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center' }]}>
                        <Ionicons 
                          name={isSupport ? "headset" : isOffers ? "pricetag" : "notifications"} 
                          size={22} 
                          color="#008B94" 
                        />
                      </View>
                    )}
                    
                    <View style={styles.chatInfo}>
                      <View style={styles.chatHeaderRow}>
                        <Text style={styles.chatName}>{chat.name}</Text>
                        <Text style={styles.chatTime}>{chat.time}</Text>
                      </View>
                      <Text style={[styles.chatCategoryText, isSupport && { color: '#FF9F43' }, isOffers && { color: '#28C76F' }]}>
                        {chat.category}
                      </Text>
                      <Text style={[styles.chatLastMessage, chat.unread > 0 && { fontWeight: 'bold', color: '#111' }]} numberOfLines={1}>
                        {chat.lastMessage}
                      </Text>
                    </View>

                    {chat.unread > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{chat.unread}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      );
    }

    // 2. Chat Room (Active Conversation) view
    const activeChat = chats.find(c => String(c.id) === String(selectedChatId));
    if (!activeChat) {
      setSelectedChatId(null);
      return null;
    }

    const isSupport = activeChat.type === 'support';
    const isOffers = activeChat.type === 'offers';

    const handleSendMessage = async () => {
      if (newMessageText.trim() === '') return;
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const timeStr = `${hours}:${minutes} ${ampm}`;

      const userText = newMessageText.trim();
      const currentChatId = selectedChatId;
      setNewMessageText('');

      const otherUserId = typeof currentChatId === 'number' ? currentChatId : parseInt(currentChatId || '', 10);

      if (isDjangoOnline() && !isNaN(otherUserId) && currentChatId !== 'support' && currentChatId !== 'offers') {
        // Send to backend database
        try {
          await apiService.sendChatMessage(otherUserId, userText);
          // Immediately fetch the fresh messages
          const rawMsgs = await apiService.fetchChatMessages(otherUserId);
          const msgsList = Array.isArray(rawMsgs) ? rawMsgs : (rawMsgs?.results || []);
          const mappedMsgs = msgsList.map((m: any) => ({
            id: m.id,
            text: m.message,
            time: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
            isSender: m.sender === currentUser?.id || m.sender_id === currentUser?.id || m.sender_name === currentUser?.name
          }));

          setChats(prevChats => prevChats.map(c => {
            if (String(c.id) === String(currentChatId)) {
              return {
                ...c,
                messages: mappedMsgs,
                lastMessage: userText,
                time: timeStr,
                unread: 0
              };
            }
            return c;
          }));
        } catch (err) {
          console.log('[Chat] Error sending message to Django backend:', err);
        }
      } else {
        // Offline / Mock fallback
        const newMsg = {
          id: 'm_' + Date.now(),
          text: userText,
          time: timeStr,
          isSender: true
        };

        setChats(prevChats => prevChats.map(c => {
          if (String(c.id) === String(currentChatId)) {
            return {
              ...c,
              lastMessage: userText,
              time: timeStr,
              unread: 0,
              messages: [...c.messages, newMsg]
            };
          }
          return c;
        }));

        // Real-Time 2-Way Chat Auto Reply System
        setTimeout(() => {
          let replyText = "Thank you for the message! I'm on it and will keep you updated.";
          const lowerText = userText.toLowerCase();

          if (lowerText.includes('time') || lowerText.includes('reach') || lowerText.includes('when') || lowerText.includes('coming') || lowerText.includes('location') || lowerText.includes('where')) {
            replyText = "I am currently en route to your location. I will arrive in approximately 10-15 minutes!";
          } else if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('rate') || lowerText.includes('discount') || lowerText.includes('money') || lowerText.includes('budget')) {
            replyText = "The price is confirmed as listed on your booking receipt. No extra hidden charges!";
          } else if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('hey')) {
            replyText = "Hello! Thanks for getting in touch. How can I assist you today?";
          } else if (lowerText.includes('otp') || lowerText.includes('code')) {
            replyText = "Got it! Please share the 4-digit completion OTP once the service work is finished.";
          } else if (lowerText.includes('thanks') || lowerText.includes('thank you') || lowerText.includes('ok')) {
            replyText = "You're welcome! Glad to assist you.";
          }

          const replyMsg = {
            id: 'm_reply_' + Date.now(),
            text: replyText,
            time: timeStr,
            isSender: false
          };

          setChats(prevChats => prevChats.map(c => {
            if (String(c.id) === String(currentChatId)) {
              return {
                ...c,
                lastMessage: replyText,
                time: timeStr,
                unread: 0,
                messages: [...c.messages, replyMsg]
              };
            }
            return c;
          }));
        }, 1200);
      }
    };

    return (
      <KeyboardAvoidingView 
        style={{ flex: 1, backgroundColor: '#FFF' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.msgChatRoomContainer}>
          {/* Chat Room White Header */}
          <View style={[styles.msgChatRoomHeader, { paddingTop: insets.top + 6 }]}>
            <TouchableOpacity onPress={() => setSelectedChatId(null)} style={{ padding: 6 }}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            
            {activeChat.avatar ? (
              <Image source={activeChat.avatar} style={styles.msgChatRoomHeaderAvatar} />
            ) : (
              <View style={[styles.msgChatRoomHeaderAvatar, { backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons 
                  name={isSupport ? "headset" : isOffers ? "pricetag" : "notifications"} 
                  size={18} 
                  color="#008B94" 
                />
              </View>
            )}

            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.msgChatRoomHeaderTitle}>{activeChat.name}</Text>
              <Text style={styles.msgChatRoomHeaderSub}>{activeChat.category}</Text>
            </View>

            <View style={styles.msgChatRoomHeaderActions}>
              <TouchableOpacity onPress={() => Alert.alert("Calling", `Calling ${activeChat.name}...`)} style={{ padding: 6 }}>
                <Ionicons name="call-outline" size={20} color="#333" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Alert.alert("Info", `Showing details for ${activeChat.name}`)} style={{ padding: 6 }}>
                <Ionicons name="information-circle-outline" size={22} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Chat Room Body */}
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
            style={{ flex: 1, backgroundColor: '#F8F9FA' }}
          >
            {/* Active Booking Banner */}
            {activeChat.booking && (
              <View style={styles.msgActiveBookingCard}>
                <View style={styles.msgActiveBookingIconCircle}>
                  <MaterialCommunityIcons 
                    name={activeChat.booking.icon as any} 
                    size={20} 
                    color="#008B94" 
                  />
                </View>
                
                <View style={styles.msgActiveBookingInfo}>
                  <Text style={styles.msgActiveBookingTitle}>{activeChat.booking.service}</Text>
                  <Text style={styles.msgActiveBookingId}>Booking ID: {activeChat.booking.bookingId}</Text>
                  <View style={styles.msgActiveBookingDateRow}>
                    <Ionicons name="calendar-outline" size={11} color="#666" style={{ marginRight: 4 }} />
                    <Text style={styles.msgActiveBookingDateText}>{activeChat.booking.date}</Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', minHeight: 45 }}>
                  <View style={[styles.bookingStatusBadge, { backgroundColor: '#E6F6F6', paddingVertical: 2, paddingHorizontal: 6 }]}>
                    <Text style={[styles.bookingStatusText, { color: '#00CBD6', fontSize: 9, fontWeight: 'bold' }]}>
                      {activeChat.booking.status}
                    </Text>
                  </View>
                  <Text style={styles.msgActiveBookingPrice}>{activeChat.booking.price}</Text>
                </View>
              </View>
            )}

            {/* Messages Listing */}
            <View style={{ marginTop: 15 }}>
              <View style={styles.msgDateDivider}>
                <Text style={styles.msgDateDividerText}>Today</Text>
              </View>

              {activeChat.messages.map((msg: any) => {
                const isMe = msg.isSender;
                return (
                  <View 
                    key={msg.id} 
                    style={[styles.msgMessageRow, isMe && styles.msgMessageRowSender]}
                  >
                    {!isMe && (
                      activeChat.avatar ? (
                        <Image source={activeChat.avatar} style={styles.msgMessageAvatar} />
                      ) : (
                        <View style={[styles.msgMessageAvatar, { backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center' }]}>
                          <Ionicons 
                            name={isSupport ? "headset" : isOffers ? "pricetag" : "notifications"} 
                            size={12} 
                            color="#008B94" 
                          />
                        </View>
                      )
                    )}

                    <View style={[{ maxWidth: '80%' }, isMe && { alignItems: 'flex-end' }]}>
                      <View style={[styles.msgBubble, isMe && styles.msgBubbleSender]}>
                        <Text style={[styles.msgBubbleText, isMe && styles.msgBubbleTextSender]}>
                          {msg.text}
                        </Text>
                      </View>
                      
                      <View style={[styles.msgTimeRow, isMe && styles.msgTimeRowSender]}>
                        <Text style={styles.msgTimeText}>{msg.time}</Text>
                        {isMe && (
                          <Ionicons name="checkmark-done" size={13} color="#00CBD6" style={{ marginLeft: 4 }} />
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          {/* Full Screen Typing Input Bar */}
          <View style={[
            styles.msgInputBar, 
            { 
              paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 14,
              paddingTop: 10,
              backgroundColor: '#FFF',
              borderTopWidth: 1,
              borderTopColor: '#EBF0F5',
            }
          ]}>
            <View style={[styles.msgInputBox, { height: 44, backgroundColor: '#F3F4F6', borderRadius: 22, paddingHorizontal: 12 }]}>
              <TouchableOpacity onPress={() => Alert.alert("Emoji", "Emojis selected")} style={{ padding: 4 }}>
                <Ionicons name="happy-outline" size={22} color="#666" />
              </TouchableOpacity>
              
              <TextInput 
                style={[styles.msgInput, { color: '#111', fontSize: 13.5, height: '100%' }]}
                placeholder="Type a message..."
                placeholderTextColor="#888"
                value={newMessageText}
                onChangeText={setNewMessageText}
                onSubmitEditing={handleSendMessage}
                autoFocus={false}
                returnKeyType="send"
              />

              <TouchableOpacity onPress={() => Alert.alert("Attach File", "Attachment option selected")} style={{ padding: 4 }}>
                <Ionicons name="attach" size={22} color="#666" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[
                styles.msgSendBtn, 
                { 
                  width: 42, 
                  height: 42, 
                  borderRadius: 21, 
                  backgroundColor: newMessageText.trim() ? '#008B94' : '#CCC' 
                }
              ]} 
              onPress={handleSendMessage}
              disabled={!newMessageText.trim()}
            >
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  };

  // Profile Tab View
  const renderProfileContent = () => {
    const totalBookingsCount = bookings.length;
    const completedBookingsCount = bookings.filter(b => b.status === 'completed').length;
    const upcomingBookingsCount = bookings.filter(b => b.status === 'upcoming' || b.status === 'in_progress').length;

    const avatarSource = currentUser?.profile_photo
      ? { uri: currentUser.profile_photo }
      : require('@/assets/images/user_profile.png');

    const accountSettingsList = [
      { 
        id: 'as1', 
        title: 'Personal Information', 
        desc: 'Edit name, email, phone & profile photo', 
        icon: 'person-outline', 
        action: () => {
          setEditProfileName(currentUser?.name || 'Priya Sharma');
          setEditProfileEmail(currentUser?.email || 'customer@workmatch.com');
          setEditProfilePhone(currentUser?.phone || '+91 98765 43210');
          setPersonalInfoModalVisible(true);
        }
      },
      { 
        id: 'as2', 
        title: 'Saved Addresses', 
        desc: 'Manage home, office & work locations', 
        icon: 'location-outline', 
        action: () => setSavedAddressesModalVisible(true) 
      },
      { 
        id: 'as3', 
        title: 'Payment Methods', 
        desc: 'Manage UPI, cards & WorkMatch wallet', 
        icon: 'card-outline', 
        action: () => setPaymentMethodsModalVisible(true) 
      },
      { 
        id: 'as4', 
        title: 'My Bookings', 
        desc: 'View active, completed & past jobs', 
        icon: 'calendar-outline', 
        action: () => { setActiveTab('bookings'); setSelectedBookingTab('all'); } 
      },
      { 
        id: 'as5', 
        title: 'My Reviews', 
        desc: 'View ratings & feedback you submitted', 
        icon: 'star-outline', 
        action: () => setCustomerReviewsModalVisible(true) 
      },
      { 
        id: 'as6', 
        title: 'Help & Support Desk', 
        desc: 'Live chat support & FAQs', 
        icon: 'headset-outline', 
        action: () => setCustomerSupportModalVisible(true) 
      },
      { 
        id: 'as7', 
        title: 'Notification Settings', 
        desc: 'Configure push, email & SMS alerts', 
        icon: 'notifications-outline', 
        action: () => setNotifSettingsModalVisible(true) 
      },
      { 
        id: 'as8', 
        title: 'Privacy Policy', 
        desc: 'Read data security & privacy policies', 
        icon: 'shield-outline', 
        action: () => setPrivacyPolicyModalVisible(true) 
      },
      { 
        id: 'as9', 
        title: 'Terms & Conditions', 
        desc: 'Read service agreement & rules', 
        icon: 'document-text-outline', 
        action: () => setTermsModalVisible(true) 
      },
      { 
        id: 'as10', 
        title: 'Sign Out', 
        desc: 'Exit from your account session', 
        icon: 'log-out-outline', 
        action: handleSignOut 
      },
    ];

    const handleCopyReferralCode = () => {
      Alert.alert("Referral Code Copied", "Referral code 'PRIYA200' copied to clipboard!");
    };

    return (
      <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 70, paddingBottom: 110 }}
        >
          {/* Dark Header/User Card Container */}
          <View style={styles.profileDarkCard}>
            <View style={styles.profileUserRow}>
              {/* Avatar on Left with Camera Overlay */}
              <TouchableOpacity 
                style={styles.profileAvatarContainer}
                onPress={() => setPhotoPickerModalVisible(true)}
              >
                <Image 
                  source={avatarSource} 
                  style={styles.profileAvatarImg} 
                />
                <View style={styles.profileCameraBtn}>
                  <Ionicons name="camera" size={12} color="#FFF" />
                </View>
              </TouchableOpacity>

              {/* User Info details on Right */}
              <View style={styles.profileUserInfoContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <Text style={styles.profileUserNameText}>{currentUser?.name || 'Priya Sharma'}</Text>
                  <View style={styles.profileVerifiedBadgePill}>
                    <Ionicons name="checkmark-circle" size={10} color="#00CBD6" style={{ marginRight: 2 }} />
                    <Text style={styles.profileVerifiedBadgeText}>Verified</Text>
                  </View>
                </View>
                
                <View style={styles.profileInfoDetailsColumn}>
                  <View style={styles.profileInfoDetailItemRow}>
                    <Ionicons name="mail-outline" size={12} color="#CCCCCC" style={{ marginRight: 6 }} />
                    <Text style={styles.profileInfoDetailText}>{currentUser?.email || 'customer@workmatch.com'}</Text>
                  </View>
                  <View style={styles.profileInfoDetailItemRow}>
                    <Ionicons name="call-outline" size={12} color="#CCCCCC" style={{ marginRight: 6 }} />
                    <Text style={styles.profileInfoDetailText}>{currentUser?.phone || '+91 98765 43210'}</Text>
                  </View>
                  <View style={styles.profileInfoDetailItemRow}>
                    <Ionicons name="location-outline" size={12} color="#CCCCCC" style={{ marginRight: 6 }} />
                    <Text style={styles.profileInfoDetailText}>Chennai, Tamil Nadu</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* White Bottom Section containing details */}
          <View style={styles.profileWhiteOverlayContent}>
            {/* My Activity Section */}
            <View style={{ marginTop: 10 }}>
              <Text style={styles.profileBlockHeaderTitle}>My Activity</Text>
              
              <View style={styles.profileActivityGridBox}>
                {/* 1. Bookings Column */}
                <TouchableOpacity 
                  style={styles.profileActivityColBox}
                  onPress={() => { setActiveTab('bookings'); setSelectedBookingTab('all'); }}
                >
                  <View style={styles.profileActivityCircleIcon}>
                    <Ionicons name="clipboard-outline" size={18} color="#008B94" />
                  </View>
                  <Text style={styles.profileActivityColCountText}>{totalBookingsCount}</Text>
                  <Text style={styles.profileActivityColLabelText}>Bookings</Text>
                  <Text style={styles.profileActivityColSublabelText}>Total Bookings</Text>
                </TouchableOpacity>

                {/* Vertical Divider */}
                <View style={styles.profileActivityColDivider} />

                {/* 2. Completed Column */}
                <TouchableOpacity 
                  style={styles.profileActivityColBox}
                  onPress={() => { setActiveTab('bookings'); setSelectedBookingTab('completed'); }}
                >
                  <View style={styles.profileActivityCircleIcon}>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#008B94" />
                  </View>
                  <Text style={styles.profileActivityColCountText}>{completedBookingsCount}</Text>
                  <Text style={styles.profileActivityColLabelText}>Completed</Text>
                  <Text style={styles.profileActivityColSublabelText}>Services</Text>
                </TouchableOpacity>

                {/* Vertical Divider */}
                <View style={styles.profileActivityColDivider} />

                {/* 3. Upcoming Column */}
                <TouchableOpacity 
                  style={styles.profileActivityColBox}
                  onPress={() => { setActiveTab('bookings'); setSelectedBookingTab('upcoming'); }}
                >
                  <View style={styles.profileActivityCircleIcon}>
                    <Ionicons name="time-outline" size={18} color="#008B94" />
                  </View>
                  <Text style={styles.profileActivityColCountText}>{upcomingBookingsCount}</Text>
                  <Text style={styles.profileActivityColLabelText}>Upcoming</Text>
                  <Text style={styles.profileActivityColSublabelText}>Bookings</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Refer & Earn Section */}
            <View style={styles.referCardOuter}>
              <View style={styles.referCardRow}>
                {/* Left side texts & button */}
                <View style={{ flex: 1.2, justifyContent: 'center' }}>
                  <Text style={styles.referCardTitle}>Refer & Earn</Text>
                  <Text style={styles.referCardSub}>Refer your friends and get ₹200 wallet cash</Text>
                  <TouchableOpacity 
                    style={styles.referCardBtn}
                    onPress={() => setReferralModalVisible(true)}
                  >
                    <Text style={styles.referCardBtnText}>Refer Now</Text>
                  </TouchableOpacity>
                </View>

                {/* Center gift box illustration */}
                <Image 
                  source={require('@/assets/images/refer_gift.png')}
                  style={styles.referGiftIllustration} 
                />

                {/* Right side referral code */}
                <View style={{ flex: 0.9, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={styles.referCodeLabel}>Your Referral Code</Text>
                  <TouchableOpacity 
                    style={styles.referCodeCopyBox}
                    onPress={handleCopyReferralCode}
                  >
                    <Text style={styles.referCodeText}>PRIYA200</Text>
                    <Ionicons name="copy-outline" size={12} color="#008B94" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Account Settings List */}
            <View style={{ marginTop: 22 }}>
              <Text style={styles.profileBlockHeaderTitle}>Account Settings</Text>
              
              <View style={styles.profileSettingsListBox}>
                {accountSettingsList.map((item) => (
                  <TouchableOpacity 
                    key={item.id}
                    style={styles.profileSettingsRowCard}
                    onPress={item.action}
                  >
                    <View style={styles.profileSettingsIconCircle}>
                      <Ionicons name={item.icon as any} size={18} color="#008B94" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.profileSettingsRowTitle}>{item.title}</Text>
                      <Text style={styles.profileSettingsRowDesc}>{item.desc}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={14} color="#BBB" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Customer Profile Modals */}
        {renderPhotoPickerModal()}
        {renderPersonalInfoModal()}
        {renderSavedAddressesModal()}
        {renderPaymentMethodsModal()}
        {renderCustomerReviewsModal()}
        {renderCustomerSupportModal()}
        {renderNotifSettingsModal()}
        {renderPrivacyPolicyModal()}
        {renderTermsModal()}
        {renderReferralModal()}
      </View>
    );
  };

  // 1. Photo Picker Modal
  const renderPhotoPickerModal = () => {
    return (
      <Modal
        visible={photoPickerModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPhotoPickerModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Upload Profile Picture</Text>
              <TouchableOpacity onPress={() => setPhotoPickerModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12, marginBottom: 15 }}>
              {/* Option 1: Take Photo */}
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', padding: 14, borderRadius: 12 }}
                onPress={handleTakeCameraPhoto}
              >
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name="camera" size={20} color="#008B94" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>Take Photo with Camera</Text>
                  <Text style={{ fontSize: 11, color: '#777' }}>Use your device camera</Text>
                </View>
              </TouchableOpacity>

              {/* Option 2: Choose from Gallery */}
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', padding: 14, borderRadius: 12 }}
                onPress={handlePickImageFromLibrary}
              >
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#EBF5FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name="images" size={20} color="#2563EB" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>Choose from Photo Gallery</Text>
                  <Text style={{ fontSize: 11, color: '#777' }}>Pick an image file from storage</Text>
                </View>
              </TouchableOpacity>

              {/* Option 3: Direct URL Input */}
              <View style={{ backgroundColor: '#F8F9FA', padding: 12, borderRadius: 12 }}>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 6 }}>Or Paste Image URL / File Path</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TextInput 
                    style={{ flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 10, fontSize: 12, height: 38 }}
                    placeholder="https://example.com/photo.jpg"
                    placeholderTextColor="#999"
                    value={customUrlInput}
                    onChangeText={setCustomUrlInput}
                  />
                  <TouchableOpacity 
                    style={{ backgroundColor: '#008B94', paddingHorizontal: 14, justifyContent: 'center', borderRadius: 8 }}
                    onPress={() => {
                      if (!customUrlInput.trim()) {
                        Alert.alert("Error", "Please enter a valid photo URL");
                        return;
                      }
                      updateProfilePhotoRealtime(customUrlInput.trim());
                      setPhotoPickerModalVisible(false);
                      Alert.alert("Real-Time Update", "Profile photo updated from link!");
                    }}
                  >
                    <Text style={{ color: '#FFF', fontSize: 12, fontWeight: 'bold' }}>Set Photo</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Option 4: Remove Photo */}
              {(userProfilePhoto || currentUser?.profile_photo) && (
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10 }}
                  onPress={() => {
                    updateProfilePhotoRealtime(null);
                    setPhotoPickerModalVisible(false);
                    Alert.alert("Photo Removed", "Profile picture reset to default avatar.");
                  }}
                >
                  <Ionicons name="trash-outline" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                  <Text style={{ color: '#EF4444', fontSize: 12, fontWeight: 'bold' }}>Remove Current Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // 2. Personal Information Modal
  const renderPersonalInfoModal = () => {
    return (
      <Modal
        visible={personalInfoModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPersonalInfoModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Personal Information</Text>
              <TouchableOpacity onPress={() => setPersonalInfoModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Profile Avatar & Change button */}
            <View style={{ alignItems: 'center', marginBottom: 15 }}>
              <Image 
                source={userProfilePhoto || currentUser?.profile_photo ? { uri: userProfilePhoto || currentUser?.profile_photo } : require('@/assets/images/user_profile.png')} 
                style={{ width: 70, height: 70, borderRadius: 35, marginBottom: 8 }}
              />
              <TouchableOpacity 
                style={{ backgroundColor: '#E6F6F6', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 }}
                onPress={() => {
                  setPersonalInfoModalVisible(false);
                  setPhotoPickerModalVisible(true);
                }}
              >
                <Text style={{ color: '#008B94', fontSize: 11, fontWeight: 'bold' }}>Change Profile Photo</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12, marginBottom: 20 }}>
              <View>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#555', marginBottom: 4 }}>Full Name</Text>
                <TextInput 
                  style={{ backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, height: 42, fontSize: 13 }}
                  value={editProfileName}
                  onChangeText={setEditProfileName}
                />
              </View>

              <View>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#555', marginBottom: 4 }}>Email Address</Text>
                <TextInput 
                  style={{ backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, height: 42, fontSize: 13 }}
                  value={editProfileEmail}
                  onChangeText={setEditProfileEmail}
                  keyboardType="email-address"
                />
              </View>

              <View>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#555', marginBottom: 4 }}>Phone Number</Text>
                <TextInput 
                  style={{ backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, height: 42, fontSize: 13 }}
                  value={editProfilePhone}
                  onChangeText={setEditProfilePhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#555', marginBottom: 4 }}>Location / City</Text>
                <TextInput 
                  style={{ backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, height: 42, fontSize: 13 }}
                  value={editProfileCity}
                  onChangeText={setEditProfileCity}
                />
              </View>
            </View>

            <TouchableOpacity 
              style={{ backgroundColor: '#008B94', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
              onPress={async () => {
                const updatedUser = {
                  ...currentUser,
                  name: editProfileName,
                  email: editProfileEmail,
                  phone: editProfilePhone,
                };
                setCurrentUser(updatedUser);
                userStorage.saveUser(updatedUser);
                userStorage.saveCurrentUserSession(updatedUser);
                setPersonalInfoModalVisible(false);

                try {
                  await apiService.updateProfile({
                    name: editProfileName,
                    email: editProfileEmail,
                    phone: editProfilePhone,
                    location: editProfileCity,
                  });
                } catch (e) {
                  console.log('[API] Backend sync notice for profile update');
                }

                Alert.alert("Success 🎉", "Personal information updated and saved in database!");
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>Save Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // 3. Saved Addresses Modal
  const renderSavedAddressesModal = () => {
    return (
      <Modal
        visible={savedAddressesModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSavedAddressesModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Saved Addresses</Text>
              <TouchableOpacity onPress={() => setSavedAddressesModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { title: 'Home (Default)', address: 'Plot No. 42, 3rd Main Road, Anna Nagar, Chennai - 600040', icon: 'home' },
                { title: 'Office', address: '5th Floor, Ascendas Tech Park, Taramani, Chennai - 600113', icon: 'business' },
                { title: 'Parents Residence', address: 'Door 15, Lake View Street, Velachery, Chennai - 600042', icon: 'heart' },
              ].map((loc, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                  onPress={() => {
                    setSelectedLocation(loc.address.split(',')[0]);
                    setSavedAddressesModalVisible(false);
                    Alert.alert("Address Selected", `Service address set to: ${loc.title}`);
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name={loc.icon as any} size={18} color="#008B94" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>{loc.title}</Text>
                    <Text style={{ fontSize: 11.5, color: '#666', marginTop: 2 }}>{loc.address}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity 
              style={{ backgroundColor: '#008B94', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 15 }}
              onPress={() => {
                setSavedAddressesModalVisible(false);
                setLocationModalVisible(true);
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>+ Add New Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // 4. Payment Methods Modal
  const renderPaymentMethodsModal = () => {
    return (
      <Modal
        visible={paymentMethodsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPaymentMethodsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Payment Methods</Text>
              <TouchableOpacity onPress={() => setPaymentMethodsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Wallet Balance Banner */}
            <View style={{ backgroundColor: '#005F66', borderRadius: 12, padding: 16, marginBottom: 15 }}>
              <Text style={{ fontSize: 11, color: '#D0F0F0' }}>WorkMatch Wallet Cash</Text>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFF', marginTop: 2 }}>₹200.00</Text>
              <Text style={{ fontSize: 10.5, color: '#D0F0F0', marginTop: 6 }}>Use on your next service booking for instant discount.</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { title: 'Google Pay / PhonePe UPI', desc: 'priya@okaxis (Default)', icon: 'qr-code' },
                { title: 'HDFC Bank Credit Card', desc: '•••• •••• •••• 4321', icon: 'card' },
                { title: 'Pay Cash After Service', desc: 'Pay technician directly', icon: 'cash' },
              ].map((pm, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name={pm.icon as any} size={18} color="#008B94" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333' }}>{pm.title}</Text>
                    <Text style={{ fontSize: 11, color: '#666', marginTop: 2 }}>{pm.desc}</Text>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#008B94" />
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // 5. Customer Reviews Modal
  const renderCustomerReviewsModal = () => {
    return (
      <Modal
        visible={customerReviewsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCustomerReviewsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>My Reviews & Ratings</Text>
              <TouchableOpacity onPress={() => setCustomerReviewsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { worker: 'Ravi Kumar (Electrician)', rating: '5.0', comment: 'Installed ceiling fans cleanly and explained everything.', date: '12 May 2024' },
                { worker: 'Suresh Babu (Plumber)', rating: '5.0', comment: 'Fixed pipe leakage quickly. Reasonable pricing.', date: '11 May 2024' },
                { worker: 'Arun Kumar (AC Tech)', rating: '4.5', comment: 'Good AC service and cooling check.', date: '5 May 2024' },
              ].map((rev, idx) => (
                <View key={idx} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>{rev.worker}</Text>
                  <Text style={{ fontSize: 11, color: '#D97706', fontWeight: 'bold', marginVertical: 3 }}>★ {rev.rating}  •  {rev.date}</Text>
                  <Text style={{ fontSize: 12, color: '#555' }}>"{rev.comment}"</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // 6. Customer Support Modal
  const renderCustomerSupportModal = () => {
    return (
      <Modal
        visible={customerSupportModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCustomerSupportModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>WorkMatch Help & Support</Text>
              <TouchableOpacity onPress={() => setCustomerSupportModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10, marginBottom: 15 }}>
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E6F6F6', padding: 14, borderRadius: 10 }}
                onPress={() => {
                  setCustomerSupportModalVisible(false);
                  Alert.alert("Calling Support", "Dialing customer care 1800-123-4567...");
                }}
              >
                <Ionicons name="call" size={20} color="#008B94" style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#008B94' }}>Call Customer Support</Text>
                  <Text style={{ fontSize: 11, color: '#555' }}>Toll Free: 1800-123-4567 (24/7)</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#EBF5FF', padding: 14, borderRadius: 10 }}
                onPress={() => {
                  setCustomerSupportModalVisible(false);
                  const matchingConvo = chats.find(c => c.type === 'support' || c.id === 'c3');
                  if (matchingConvo) {
                    setSelectedChatId(matchingConvo.id);
                    setActiveTab('messages');
                  } else {
                    Alert.alert("Live Support", "Opening support desk chat...");
                  }
                }}
              >
                <Ionicons name="chatbubbles" size={20} color="#2563EB" style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#2563EB' }}>Live Chat with Desk</Text>
                  <Text style={{ fontSize: 11, color: '#555' }}>Instant help for active bookings</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // 7. Notification Settings Modal
  const renderNotifSettingsModal = () => {
    return (
      <Modal
        visible={notifSettingsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setNotifSettingsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Notification Preferences</Text>
              <TouchableOpacity onPress={() => setNotifSettingsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12, marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                <View>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>Push Notifications</Text>
                  <Text style={{ fontSize: 11, color: '#666' }}>Receive booking status updates</Text>
                </View>
                <TouchableOpacity 
                  style={{ backgroundColor: pushNotifEnabled ? '#10B981' : '#E5E7EB', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 }}
                  onPress={() => setPushNotifEnabled(!pushNotifEnabled)}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: pushNotifEnabled ? '#FFF' : '#666' }}>{pushNotifEnabled ? 'ON' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                <View>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>Email Summaries</Text>
                  <Text style={{ fontSize: 11, color: '#666' }}>Invoices and booking receipts</Text>
                </View>
                <TouchableOpacity 
                  style={{ backgroundColor: emailNotifEnabled ? '#10B981' : '#E5E7EB', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 }}
                  onPress={() => setEmailNotifEnabled(!emailNotifEnabled)}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: emailNotifEnabled ? '#FFF' : '#666' }}>{emailNotifEnabled ? 'ON' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 }}>
                <View>
                  <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>SMS Offers & Coupons</Text>
                  <Text style={{ fontSize: 11, color: '#666' }}>Discounts and referral promo codes</Text>
                </View>
                <TouchableOpacity 
                  style={{ backgroundColor: smsNotifEnabled ? '#10B981' : '#E5E7EB', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 }}
                  onPress={() => setSmsNotifEnabled(!smsNotifEnabled)}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: smsNotifEnabled ? '#FFF' : '#666' }}>{smsNotifEnabled ? 'ON' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // 8. Privacy Policy Modal
  const renderPrivacyPolicyModal = () => {
    return (
      <Modal
        visible={privacyPolicyModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPrivacyPolicyModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Privacy Policy</Text>
              <TouchableOpacity onPress={() => setPrivacyPolicyModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#008B94', marginBottom: 6 }}>WorkMatch User Data Protection Notice (2026)</Text>
              <Text style={{ fontSize: 12, color: '#555', lineHeight: 18 }}>
                We respect your personal privacy. All personal data including name, phone number, address, and payment history are encrypted in transit and at rest. We never share your contact information with unauthorized third parties except verified service providers assigned to your bookings.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // 9. Terms & Conditions Modal
  const renderTermsModal = () => {
    return (
      <Modal
        visible={termsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setTermsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Terms & Conditions</Text>
              <TouchableOpacity onPress={() => setTermsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#008B94', marginBottom: 6 }}>WorkMatch Service Terms</Text>
              <Text style={{ fontSize: 12, color: '#555', lineHeight: 18 }}>
                1. Free cancellation up to 1 hour before scheduled booking time.{"\n"}
                2. 30-day service warranty on all electrical, plumbing & AC repairs.{"\n"}
                3. All technicians are background verified and background checked.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // 10. Referral Share Modal
  const renderReferralModal = () => {
    return (
      <Modal
        visible={referralModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setReferralModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Refer Friends & Earn ₹200</Text>
              <TouchableOpacity onPress={() => setReferralModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: 'center', marginBottom: 15 }}>
              <Image 
                source={require('@/assets/images/refer_gift.png')}
                style={{ width: 100, height: 100, marginBottom: 10 }}
              />
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>Your Code: PRIYA200</Text>
              <Text style={{ fontSize: 11.5, color: '#666', textAlign: 'center', marginTop: 4 }}>
                Share your referral link with friends. They get ₹100 off their first job, and you get ₹200 in your wallet!
              </Text>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity 
                style={{ flex: 1, backgroundColor: '#25D366', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
                onPress={() => {
                  Alert.alert("Share WhatsApp", "Opening WhatsApp with referral code PRIYA200...");
                  setReferralModalVisible(false);
                }}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: 'bold' }}>Share on WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flex: 1, backgroundColor: '#008B94', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
                onPress={() => {
                  Alert.alert("Code Copied", "Referral code 'PRIYA200' copied to clipboard!");
                  setReferralModalVisible(false);
                }}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: 'bold' }}>Copy Code</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // 11. Customer Toast Banner
  const renderCustomerToastBanner = () => {
    if (!customerToastMessage) return null;
    return (
      <View style={{
        position: 'absolute',
        top: insets.top + 10,
        left: 16,
        right: 16,
        backgroundColor: '#005F66',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
        zIndex: 9999,
      }}>
        <Ionicons name="notifications" size={22} color="#00CBD6" style={{ marginRight: 10 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#00CBD6', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Customer Notification</Text>
          <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '600', marginTop: 2 }}>{customerToastMessage}</Text>
        </View>
        <TouchableOpacity onPress={() => setCustomerToastMessage(null)}>
          <Ionicons name="close" size={18} color="#AAA" />
        </TouchableOpacity>
      </View>
    );
  };

  // 12. Customer Notifications Center Modal
  const renderCustomerNotifModal = () => {
    return (
      <Modal
        visible={customerNotifModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCustomerNotifModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="notifications" size={22} color="#008B94" style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Notifications</Text>
              </View>
              <TouchableOpacity onPress={() => setCustomerNotifModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {customerNotificationsList.length > 0 && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                <TouchableOpacity 
                  onPress={async () => {
                    setCustomerNotificationsList(prev => prev.map(n => ({ ...n, read: true, is_read: true })));
                    if (isDjangoOnline()) {
                      try {
                        await apiService.markAllNotificationsRead();
                      } catch (e) {
                        console.log('Error marking all notifications read:', e);
                      }
                    }
                    Alert.alert("Notifications", "All marked as read");
                  }}
                >
                  <Text style={{ fontSize: 11.5, color: '#008B94', fontWeight: 'bold' }}>Mark all as read</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => {
                    setCustomerNotificationsList([]);
                    Alert.alert("Cleared", "All notifications cleared.");
                  }}
                >
                  <Text style={{ fontSize: 11.5, color: '#EF4444', fontWeight: 'bold' }}>Clear all</Text>
                </TouchableOpacity>
              </View>
            )}

            <ScrollView showsVerticalScrollIndicator={false}>
              {customerNotificationsList.length === 0 ? (
                <View style={{ padding: 30, alignItems: 'center' }}>
                  <Ionicons name="notifications-off-outline" size={44} color="#CCC" />
                  <Text style={{ color: '#888', marginTop: 10, fontSize: 13 }}>No new notifications</Text>
                </View>
              ) : (
                customerNotificationsList.map((n) => (
                  <TouchableOpacity 
                    key={n.id}
                    style={{
                      flexDirection: 'row',
                      paddingVertical: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: '#F0F0F0',
                      backgroundColor: (n.read || n.is_read) ? '#FFF' : '#E6F6F6',
                      paddingHorizontal: 10,
                      borderRadius: 8,
                      marginBottom: 6,
                    }}
                    onPress={async () => {
                      setCustomerNotificationsList(prev => prev.map(item => item.id === n.id ? { ...item, read: true, is_read: true } : item));
                      if (isDjangoOnline() && n.id && typeof n.id === 'number') {
                        try {
                          await apiService.markNotificationRead(n.id);
                        } catch (e) {
                          console.log('Error marking notification read:', e);
                        }
                      }
                      setCustomerNotifModalVisible(false);
                      if (n.bookingId) {
                        setActiveTab('bookings');
                        setSelectedBookingTab('all');
                      }
                    }}
                  >
                    <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#008B94', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <Ionicons name={n.type === 'in_progress' ? 'construct' : n.type === 'completed' ? 'checkmark-done' : 'notifications'} size={18} color="#FFF" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#01213F' }}>{n.title}</Text>
                        <Text style={{ fontSize: 10, color: '#888' }}>{n.time}</Text>
                      </View>
                      <Text style={{ fontSize: 11.5, color: '#555', marginTop: 3, lineHeight: 16 }}>{n.message}</Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // 13. Main App Settings Modal
  const renderSettingsModal = () => {
    return (
      <Modal
        visible={settingsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '85%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="settings" size={22} color="#008B94" style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>App Settings</Text>
              </View>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Account Role Switch */}
              <View style={{ backgroundColor: '#F8F9FA', padding: 14, borderRadius: 12, marginBottom: 15 }}>
                <Text style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: 6 }}>Current Account Role</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#01213F' }}>
                    Logged in as: {currentUser?.role?.toUpperCase() || 'CUSTOMER'}
                  </Text>
                  <TouchableOpacity 
                    style={{ backgroundColor: '#008B94', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}
                    onPress={() => {
                      const nextRole = currentUser?.role === 'worker' ? 'customer' : 'worker';
                      const updated = { ...currentUser, role: nextRole };
                      setCurrentUser(updated);
                      userStorage.saveUser(updated);
                      userStorage.saveCurrentUserSession(updated);
                      setSettingsModalVisible(false);
                      Alert.alert("Role Changed", `Switched mode to ${nextRole.toUpperCase()}`);
                    }}
                  >
                    <Text style={{ color: '#FFF', fontSize: 11, fontWeight: 'bold' }}>Switch Role</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Preferences List */}
              <View style={{ gap: 10, marginBottom: 15 }}>
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                  onPress={() => {
                    setSettingsModalVisible(false);
                    setNotifSettingsModalVisible(true);
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name="notifications-outline" size={18} color="#008B94" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>Notification Preferences</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>Push, Email & SMS alert settings</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#BBB" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                  onPress={() => {
                    setSettingsModalVisible(false);
                    setSavedAddressesModalVisible(true);
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#EBF5FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name="location-outline" size={18} color="#2563EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>Saved Locations & City</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>{selectedLocation}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#BBB" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                  onPress={() => {
                    Alert.alert("App Language", "Selected language: English (Default)");
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name="language-outline" size={18} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>App Language</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>English (Tamil & Hindi available)</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#BBB" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                  onPress={() => {
                    setSettingsModalVisible(false);
                    setPrivacyPolicyModalVisible(true);
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name="shield-checkmark-outline" size={18} color="#7C3AED" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>Security & Privacy</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>Data privacy policies & permissions</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#BBB" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={{ backgroundColor: '#FFEBEE', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 }}
                onPress={() => {
                  setSettingsModalVisible(false);
                  handleSignOut();
                }}
              >
                <Text style={{ color: '#EF4444', fontSize: 13, fontWeight: 'bold' }}>Sign Out Account</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderLoginScreen = () => {
    const isRegister = authMode === 'register';

    return (
      <View style={styles.loginContainer}>
        <StatusBar style="light" />
        <LinearGradient
          colors={['#01213F', '#001020']}
          style={[styles.loginHeaderGradient, { paddingTop: insets.top }]}
        >
          <View style={styles.loginLogoContainer}>
            <View style={styles.loginLogoIcon}>
              <Text style={styles.loginLogoW}>W</Text>
            </View>
            <Text style={styles.loginLogoText}>WorkMatch</Text>
            <Text style={styles.loginLogoSubtitle}>Connect. Work. Earn.</Text>
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.loginFormScroll} keyboardShouldPersistTaps="handled">
          <View style={styles.loginCard}>
            {(authMode === 'login' || authMode === 'register') && (
              <View>
                <Text style={styles.loginWelcomeTitle}>{isRegister ? 'Create Account' : 'Welcome Back'}</Text>
                <Text style={styles.loginWelcomeSubtitle}>
                  {isRegister ? `Register as a new ${loginRole}` : 'Sign in to your account'}
                </Text>

                {/* Role selector tab (Only visible during registration) */}
                {isRegister && (
                  <View style={styles.loginRoleToggleBox}>
                    <TouchableOpacity
                      style={[styles.loginRoleTab, loginRole === 'customer' && styles.loginRoleTabActive]}
                      onPress={() => {
                        setLoginRole('customer');
                        setLoginApiError('');
                      }}
                    >
                      <Ionicons name="people-outline" size={16} color={loginRole === 'customer' ? '#FFF' : '#666'} style={{ marginRight: 6 }} />
                      <Text style={[styles.loginRoleTabText, loginRole === 'customer' && styles.loginRoleTabTextActive]}>Customer</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.loginRoleTab, loginRole === 'worker' && styles.loginRoleTabActive]}
                      onPress={() => {
                        setLoginRole('worker');
                        setLoginApiError('');
                      }}
                    >
                      <Ionicons name="construct-outline" size={16} color={loginRole === 'worker' ? '#FFF' : '#666'} style={{ marginRight: 6 }} />
                      <Text style={[styles.loginRoleTabText, loginRole === 'worker' && styles.loginRoleTabTextActive]}>Worker</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Api error banner */}
                {loginApiError ? (
                  <View style={styles.loginApiErrorCard}>
                    <Ionicons name="alert-circle" size={16} color="#C62828" style={{ marginRight: 8 }} />
                    <Text style={styles.loginApiErrorText}>{loginApiError}</Text>
                  </View>
                ) : null}

                {/* Register Full Name Field (Register Mode Only) */}
                {isRegister && (
                  <View style={styles.loginFieldGroup}>
                    <Text style={styles.loginFieldLabel}>Full Name</Text>
                    <View style={[styles.loginInputWrapper, loginErrors.name && styles.loginInputWrapperError]}>
                      <Ionicons name="person-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                      <TextInput
                        style={styles.loginInput}
                        placeholder="e.g. Ramesh Kumar"
                        placeholderTextColor="#999"
                        value={registerName}
                        onChangeText={(txt) => {
                          setRegisterName(txt);
                          if (loginErrors.name) setLoginErrors({ ...loginErrors, name: '' });
                        }}
                      />
                    </View>
                    {loginErrors.name ? (
                      <Text style={styles.loginValidationErrorText}>{loginErrors.name}</Text>
                    ) : null}
                  </View>
                )}

                {/* Email Field */}
                <View style={styles.loginFieldGroup}>
                  <Text style={styles.loginFieldLabel}>Email Address</Text>
                  <View style={[styles.loginInputWrapper, loginErrors.email && styles.loginInputWrapperError]}>
                    <Ionicons name="mail-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                    <TextInput
                      style={styles.loginInput}
                      placeholder={loginRole === 'customer' ? "customer@workmatch.com" : "worker@workmatch.com"}
                      placeholderTextColor="#999"
                      value={loginEmail}
                      onChangeText={(txt) => {
                        setLoginEmail(txt);
                        if (loginErrors.email) setLoginErrors({ ...loginErrors, email: '' });
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {loginErrors.email ? (
                    <Text style={styles.loginValidationErrorText}>{loginErrors.email}</Text>
                  ) : null}
                </View>

                {/* Phone Number Field (Register Mode Only) */}
                {isRegister && (
                  <View style={styles.loginFieldGroup}>
                    <Text style={styles.loginFieldLabel}>Phone Number</Text>
                    <View style={[styles.loginInputWrapper, loginErrors.phone && styles.loginInputWrapperError]}>
                      <Ionicons name="call-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                      <TextInput
                        style={styles.loginInput}
                        placeholder="+91 98765 43210"
                        placeholderTextColor="#999"
                        keyboardType="phone-pad"
                        value={registerPhone}
                        onChangeText={(txt) => {
                          setRegisterPhone(txt);
                          if (loginErrors.phone) setLoginErrors({ ...loginErrors, phone: '' });
                        }}
                      />
                    </View>
                    {loginErrors.phone ? (
                      <Text style={styles.loginValidationErrorText}>{loginErrors.phone}</Text>
                    ) : null}
                  </View>
                )}

                {/* Worker Category Selector (Register Mode & Worker Role Only) */}
                {isRegister && loginRole === 'worker' && (
                  <View style={styles.loginFieldGroup}>
                    <Text style={styles.loginFieldLabel}>Select Your Skill / Specialty</Text>
                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={false} 
                      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
                    >
                      {['Electrician', 'Plumber', 'Carpenter', 'AC Repair', 'Painter', 'Cleaning', 'Home Appliances', 'Drivers', 'Fridge Repair', 'Washing Machine', 'TV Repair', 'All'].map((cat) => {
                        const isSelected = registerCategory === cat;
                        return (
                          <TouchableOpacity 
                            key={cat}
                            style={[
                              styles.categoryChip, 
                              isSelected && styles.categoryChipActive,
                              { height: 36, justifyContent: 'center' }
                            ]}
                            onPress={() => setRegisterCategory(cat)}
                          >
                            <Text style={[
                              styles.categoryChipText, 
                              isSelected && styles.categoryChipTextActive
                            ]}>
                              {cat}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                )}

                {/* Password Field */}
                <View style={styles.loginFieldGroup}>
                  <Text style={styles.loginFieldLabel}>Password</Text>
                  <View style={[styles.loginInputWrapper, loginErrors.password && styles.loginInputWrapperError]}>
                    <Ionicons name="lock-closed-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                    <TextInput
                      style={styles.loginInput}
                      placeholder="••••••••"
                      placeholderTextColor="#999"
                      secureTextEntry={!showLoginPassword}
                      value={loginPassword}
                      onChangeText={(txt) => {
                        setLoginPassword(txt);
                        if (loginErrors.password) setLoginErrors({ ...loginErrors, password: '' });
                      }}
                    />
                    <TouchableOpacity onPress={() => setShowLoginPassword(!showLoginPassword)} style={{ padding: 4 }}>
                      <Ionicons name={showLoginPassword ? "eye-off-outline" : "eye-outline"} size={18} color="#666" />
                    </TouchableOpacity>
                  </View>
                  {loginErrors.password ? (
                    <Text style={styles.loginValidationErrorText}>{loginErrors.password}</Text>
                  ) : null}
                </View>

                {/* Forgot Password trigger link */}
                {!isRegister && (
                  <TouchableOpacity 
                    style={{ alignSelf: 'flex-end', marginTop: -5, marginBottom: 15 }}
                    onPress={() => {
                      setAuthMode('forgot_password');
                      setLoginApiError('');
                      setLoginErrors({});
                    }}
                  >
                    <Text style={{ fontSize: 12, color: '#008B94', fontWeight: '600' }}>Forgot Password?</Text>
                  </TouchableOpacity>
                )}

                {/* Submit Button */}
                <TouchableOpacity 
                  style={styles.loginSubmitBtn} 
                  onPress={isRegister ? handleRegisterSubmit : handleLoginSubmit}
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Text style={styles.loginSubmitBtnText}>
                      {isRegister ? 'Register Account' : 'Sign In'}
                    </Text>
                  )}
                </TouchableOpacity>

                {/* Switch Mode Prompt Link */}
                <TouchableOpacity 
                  style={{ marginTop: 16, alignItems: 'center' }}
                  onPress={() => {
                    setAuthMode(isRegister ? 'login' : 'register');
                    setLoginApiError('');
                    setLoginErrors({});
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    {isRegister ? "Already have an account? " : "Don't have an account? "}
                    <Text style={{ color: '#008B94', fontWeight: 'bold' }}>
                      {isRegister ? "Sign In" : "Register Now"}
                    </Text>
                  </Text>
                </TouchableOpacity>

                {/* Info note */}
                {!isRegister && (
                  <Text style={styles.loginDemoHelpText}>
                    Demo accounts: Use <Text style={{fontWeight: 'bold'}}>customer@workmatch.com</Text> or <Text style={{fontWeight: 'bold'}}>worker@workmatch.com</Text> with password <Text style={{fontWeight: 'bold'}}>password123</Text> for offline demo.
                  </Text>
                )}
              </View>
            )}

            {/* Forgot Password Input Email screen */}
            {authMode === 'forgot_password' && (
              <View>
                <Text style={styles.loginWelcomeTitle}>Reset Password</Text>
                <Text style={styles.loginWelcomeSubtitle}>Enter your email address to receive a verification code</Text>
                
                {loginApiError ? (
                  <View style={styles.loginApiErrorCard}>
                    <Ionicons name="alert-circle" size={16} color="#C62828" style={{ marginRight: 8 }} />
                    <Text style={styles.loginApiErrorText}>{loginApiError}</Text>
                  </View>
                ) : null}

                {/* Email input field */}
                <View style={styles.loginFieldGroup}>
                  <Text style={styles.loginFieldLabel}>Email Address</Text>
                  <View style={styles.loginInputWrapper}>
                    <Ionicons name="mail-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                    <TextInput
                      style={styles.loginInput}
                      placeholder="Enter your email address"
                      placeholderTextColor="#999"
                      value={loginEmail}
                      onChangeText={(txt) => {
                        setLoginEmail(txt);
                        setLoginApiError('');
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Submit button */}
                <TouchableOpacity 
                  style={styles.loginSubmitBtn} 
                  onPress={() => startPasswordReset(loginEmail)}
                >
                  <Text style={styles.loginSubmitBtnText}>Send Reset Code</Text>
                </TouchableOpacity>

                {/* Back to sign in link */}
                <TouchableOpacity 
                  style={{ marginTop: 16, alignItems: 'center' }}
                  onPress={() => {
                    setAuthMode('login');
                    setLoginApiError('');
                    setLoginErrors({});
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#008B94', fontWeight: 'bold' }}>
                    Back to Sign In
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Reset Password details and new passwords screen */}
            {authMode === 'reset_password' && (
              <View>
                {!otpVerified ? (
                  // Step 1: Verify OTP
                  <View>
                    <Text style={styles.loginWelcomeTitle}>Verify Reset Code</Text>
                    <Text style={styles.loginWelcomeSubtitle}>Enter the 6-digit verification code sent to {loginEmail}</Text>

                    {/* API error banner */}
                    {loginApiError ? (
                      <View style={styles.loginApiErrorCard}>
                        <Ionicons name="alert-circle" size={16} color="#C62828" style={{ marginRight: 8 }} />
                        <Text style={styles.loginApiErrorText}>{loginApiError}</Text>
                      </View>
                    ) : null}

                    {/* OTP code single input */}
                    <View style={styles.loginFieldGroup}>
                      <Text style={styles.loginFieldLabel}>6-Digit OTP Code</Text>
                      <View style={styles.otpInputWrapper}>
                        <TextInput
                          style={styles.otpInput}
                          keyboardType="number-pad"
                          maxLength={6}
                          value={authOtp}
                          onChangeText={(txt) => {
                            setAuthOtp(txt);
                            setLoginApiError('');
                          }}
                          placeholder="Enter 6-digit code"
                          placeholderTextColor="#999"
                        />
                      </View>
                    </View>

                    {/* Demo banner */}
                    {resetOtp !== 'sent_via_backend' && (
                      <View style={styles.demoOtpBanner}>
                        <Ionicons name="information-circle-outline" size={16} color="#00796B" style={{ marginRight: 6 }} />
                        <Text style={styles.demoOtpText}>Demo OTP Code: <Text style={{fontWeight: 'bold'}}>{resetOtp}</Text></Text>
                      </View>
                    )}

                    {/* Timer details */}
                    <View style={{ marginBottom: 15, alignItems: 'center' }}>
                      {timerSeconds > 0 ? (
                        <Text style={{ fontSize: 12, color: '#666' }}>
                          Resend code in <Text style={{ fontWeight: 'bold' }}>{timerSeconds}s</Text>
                        </Text>
                      ) : (
                        <TouchableOpacity onPress={() => startPasswordReset(loginEmail)}>
                          <Text style={{ fontSize: 12, color: '#008B94', fontWeight: 'bold' }}>
                            Resend Verification Code
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {/* Submit button with loading state */}
                    <TouchableOpacity 
                      style={styles.loginSubmitBtn} 
                      onPress={handleVerifyResetOtp}
                      disabled={loginLoading}
                    >
                      {loginLoading ? (
                        <ActivityIndicator color="#FFF" size="small" />
                      ) : (
                        <Text style={styles.loginSubmitBtnText}>Verify Code</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : (
                  // Step 2: Set New Password
                  <View>
                    <Text style={styles.loginWelcomeTitle}>Update Password</Text>
                    <Text style={styles.loginWelcomeSubtitle}>Set a secure new password for your account</Text>

                    {/* API error banner */}
                    {loginApiError ? (
                      <View style={styles.loginApiErrorCard}>
                        <Ionicons name="alert-circle" size={16} color="#C62828" style={{ marginRight: 8 }} />
                        <Text style={styles.loginApiErrorText}>{loginApiError}</Text>
                      </View>
                    ) : null}

                    {/* New password input */}
                    <View style={styles.loginFieldGroup}>
                      <Text style={styles.loginFieldLabel}>New Password</Text>
                      <View style={styles.loginInputWrapper}>
                        <Ionicons name="lock-closed-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                        <TextInput
                          style={styles.loginInput}
                          placeholder="Min. 8 characters"
                          placeholderTextColor="#999"
                          secureTextEntry={!showNewPassword}
                          value={newPassword}
                          onChangeText={(txt) => {
                            setNewPassword(txt);
                            setLoginApiError('');
                          }}
                        />
                        <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)} style={{ padding: 4 }}>
                          <Ionicons name={showNewPassword ? "eye-off-outline" : "eye-outline"} size={18} color="#666" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Confirm new password input */}
                    <View style={styles.loginFieldGroup}>
                      <Text style={styles.loginFieldLabel}>Confirm New Password</Text>
                      <View style={styles.loginInputWrapper}>
                        <Ionicons name="lock-closed-outline" size={18} color="#666" style={{ marginRight: 10 }} />
                        <TextInput
                          style={styles.loginInput}
                          placeholder="Confirm new password"
                          placeholderTextColor="#999"
                          secureTextEntry={!showConfirmPassword}
                          value={confirmPassword}
                          onChangeText={(txt) => {
                            setConfirmPassword(txt);
                            setLoginApiError('');
                          }}
                        />
                        <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={{ padding: 4 }}>
                          <Ionicons name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} size={18} color="#666" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Submit button with loading state */}
                    <TouchableOpacity 
                      style={styles.loginSubmitBtn} 
                      onPress={handleResetPasswordSubmit}
                      disabled={loginLoading}
                    >
                      {loginLoading ? (
                        <ActivityIndicator color="#FFF" size="small" />
                      ) : (
                        <Text style={styles.loginSubmitBtnText}>Reset Password</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {/* Back to sign in link */}
                <TouchableOpacity 
                  style={{ marginTop: 16, alignItems: 'center' }}
                  onPress={() => {
                    setAuthMode('login');
                    setLoginApiError('');
                    setLoginErrors({});
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    Cancel and <Text style={{ color: '#008B94', fontWeight: 'bold' }}>Back to Sign In</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Gmail Verification during Registration */}
            {authMode === 'verify_email' && (
              <View>
                {/* Gmail icon wrapper */}
                <View style={{ alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.gmailIconCircle}>
                    <MaterialCommunityIcons name="gmail" size={36} color="#EA4335" />
                  </View>
                </View>
                
                <Text style={[styles.loginWelcomeTitle, { textAlign: 'center' }]}>Verify Your Gmail</Text>
                <Text style={[styles.loginWelcomeSubtitle, { textAlign: 'center', marginBottom: 15 }]}>
                  We sent a 6-digit verification code to <Text style={{ fontWeight: 'bold' }}>{loginEmail}</Text>
                </Text>

                {/* API error banner */}
                {loginApiError ? (
                  <View style={styles.loginApiErrorCard}>
                    <Ionicons name="alert-circle" size={16} color="#C62828" style={{ marginRight: 8 }} />
                    <Text style={styles.loginApiErrorText}>{loginApiError}</Text>
                  </View>
                ) : null}

                {/* OTP code single input */}
                <View style={styles.loginFieldGroup}>
                  <View style={styles.otpInputWrapper}>
                    <TextInput
                      style={styles.otpInput}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={authOtp}
                      onChangeText={(txt) => {
                        setAuthOtp(txt);
                        setLoginApiError('');
                      }}
                      placeholder="Enter 6-digit code"
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                {/* Demo banner */}
                {verificationOtp !== 'sent_via_backend' && (
                  <View style={styles.demoOtpBanner}>
                    <Ionicons name="information-circle-outline" size={16} color="#00796B" style={{ marginRight: 6 }} />
                    <Text style={styles.demoOtpText}>Demo Gmail Code: <Text style={{fontWeight: 'bold'}}>{verificationOtp}</Text></Text>
                  </View>
                )}

                {/* Timer details */}
                <View style={{ marginBottom: 20, alignItems: 'center' }}>
                  {timerSeconds > 0 ? (
                    <Text style={{ fontSize: 12, color: '#666' }}>
                      Resend code in <Text style={{ fontWeight: 'bold' }}>{timerSeconds}s</Text>
                    </Text>
                  ) : (
                    <TouchableOpacity onPress={() => startEmailVerification(loginEmail)}>
                      <Text style={{ fontSize: 12, color: '#008B94', fontWeight: 'bold' }}>
                        Resend Verification Code
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Submit button with loading state */}
                <TouchableOpacity 
                  style={styles.loginSubmitBtn} 
                  onPress={handleVerifyGmailSubmit}
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Text style={styles.loginSubmitBtnText}>Verify & Register</Text>
                  )}
                </TouchableOpacity>

                {/* Back to sign in link */}
                <TouchableOpacity 
                  style={{ marginTop: 16, alignItems: 'center' }}
                  onPress={() => {
                    setAuthMode('register');
                    setLoginApiError('');
                    setLoginErrors({});
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    Change details? <Text style={{ color: '#008B94', fontWeight: 'bold' }}>Go Back</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    );
  };

  // Dedicated Toast Notification for Worker Dashboard
  const renderWorkerToastBanner = () => {
    if (!workerToastMessage) return null;
    return (
      <View style={{
        position: 'absolute',
        top: insets.top + 10,
        left: 16,
        right: 16,
        backgroundColor: '#01213F',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
        zIndex: 9999,
      }}>
        <Ionicons name="checkmark-circle" size={22} color="#00CBD6" style={{ marginRight: 10 }} />
        <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '600', flex: 1 }}>{workerToastMessage}</Text>
        <TouchableOpacity onPress={() => setWorkerToastMessage(null)}>
          <Ionicons name="close" size={18} color="#AAA" />
        </TouchableOpacity>
      </View>
    );
  };

  // Main Worker Dashboard matching the Reference Image Design
  const renderWorkerDashboard = () => {
    const workerName = currentUser?.name || 'Ravi Kumar';
    const workerRating = currentUser?.rating || '4.8';
    const workerCategory = currentUser?.category || 'Electrician';
    const workerLocation = currentUser?.location || 'Chennai, Tamil Nadu';
    const workerAvatarSource = (userProfilePhoto || currentUser?.profile_photo)
      ? { uri: userProfilePhoto || currentUser.profile_photo }
      : require('@/assets/images/worker_electrician.png');

    return (
      <View style={{ flex: 1, backgroundColor: '#F5F7FA' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 110 }}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              colors={['#008B94']} 
              tintColor="#008B94" 
            />
          }
        >
          {/* 1. Header Area - Deep Teal Curved Header */}
          <View style={{
            backgroundColor: '#005F66',
            paddingTop: insets.top + 10,
            paddingHorizontal: 20,
            paddingBottom: 45,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
            {/* Top Navigation Row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              {/* Left Hamburger Menu Button */}
              <TouchableOpacity 
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => setWorkerDrawerVisible(true)}
              >
                <Ionicons name="menu-outline" size={24} color="#FFF" />
              </TouchableOpacity>

              {/* Right Avatar & Online Status Badge */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <TouchableOpacity 
                  style={{ position: 'relative', alignItems: 'center' }}
                  onPress={() => setPhotoPickerModalVisible(true)}
                >
                  <Image 
                    source={workerAvatarSource} 
                    style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#FFF' }}
                  />
                  <View style={{
                    position: 'absolute',
                    bottom: -8,
                    backgroundColor: isWorkerOnline ? '#10B981' : '#6B7280',
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1.5,
                    borderColor: '#FFF',
                  }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF', marginRight: 4 }} />
                    <Text style={{ color: '#FFF', fontSize: 9.5, fontWeight: 'bold' }}>
                      {isWorkerOnline ? 'Online' : 'Offline'}
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* Notifications Bell Button */}
                <TouchableOpacity 
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                  onPress={() => setWorkerNotifModalVisible(true)}
                >
                  <Ionicons name="notifications-outline" size={22} color="#FFF" />
                  {customerNotificationsList.some(n => !n.read && !n.is_read) && (
                    <View style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      backgroundColor: '#EF4444',
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1.5,
                      borderColor: '#005F66',
                    }}>
                      <Text style={{ color: '#FFF', fontSize: 8.5, fontWeight: 'bold' }}>
                        {customerNotificationsList.filter(n => !n.read && !n.is_read).length}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Welcome & Worker Greeting Details */}
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13.5, fontWeight: '400' }}>Welcome back,</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2, flexWrap: 'wrap', gap: 8 }}>
                <Text style={{ color: '#FFF', fontSize: 22, fontWeight: 'bold', letterSpacing: 0.3 }}>{workerName}</Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 12,
                }}>
                  <Ionicons name="star" size={12} color="#FFD700" style={{ marginRight: 3 }} />
                  <Text style={{ color: '#FFF', fontSize: 11, fontWeight: 'bold' }}>{workerRating}</Text>
                </View>
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 4 }}>
                {workerCategory}  •  📍 {workerLocation}
              </Text>

              {/* Real-Time Worker Earnings Summary Banner */}
              <TouchableOpacity 
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  borderRadius: 12,
                  padding: 10,
                  marginTop: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.25)',
                }}
                onPress={() => setWorkerEarningsModalVisible(true)}
              >
                <View>
                  <Text style={{ color: '#E0F2FE', fontSize: 10, textTransform: 'uppercase', fontWeight: 'bold' }}>
                    This Month's Earnings
                  </Text>
                  <Text style={{ color: '#FFF', fontSize: 18, fontWeight: 'bold', marginTop: 2 }}>
                    ₹{workerEarningsTotal.toLocaleString()}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 }}>
                  <Ionicons name="wallet-outline" size={13} color="#FFF" style={{ marginRight: 4 }} />
                  <Text style={{ color: '#FFF', fontSize: 10.5, fontWeight: 'bold' }}>
                    Payout: ₹{workerEarningsBalance.toLocaleString()}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Offline Warning Banner */}
          {!isDjangoOnline() && (
            <View style={{
              backgroundColor: '#FFF3CD',
              borderColor: '#FFEBAA',
              borderWidth: 1,
              padding: 12,
              marginHorizontal: 16,
              borderRadius: 12,
              marginTop: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}>
              <Ionicons name="warning" size={18} color="#856404" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#856404' }}>Django Backend Offline</Text>
                <Text style={{ fontSize: 10, color: '#856404', lineHeight: 14 }}>
                  Real-time synchronization is disabled. Run "python manage.py runserver 0.0.0.0:8000" in your backend directory to allow mobile device connection.
                </Text>
              </View>
            </View>
          )}

          {/* 2. Performance Metrics Stats Card (Floating Overlap) */}
          <View style={{ paddingHorizontal: 16, marginTop: !isDjangoOnline() ? 12 : -26 }}>
            <View style={{
              backgroundColor: '#FFF',
              borderRadius: 16,
              paddingVertical: 14,
              paddingHorizontal: 8,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 4,
            }}>
              {/* Stat 1: Total Jobs */}
              <TouchableOpacity 
                style={{ alignItems: 'center', flex: 1 }}
                onPress={() => setActiveWorkerBottomTab('bookings')}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <Ionicons name="briefcase" size={16} color="#0284C7" />
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>
                    {bookings.filter(b => b.worker === currentUser?.id || b.worker === `w_api_${currentUser?.id}` || b.workerName === currentUser?.name).length}
                  </Text>
                </View>
                <Text style={{ fontSize: 10, color: '#6B7280', fontWeight: '500' }}>Total Jobs</Text>
              </TouchableOpacity>

              <View style={{ width: 1, height: 28, backgroundColor: '#F0F0F0' }} />

              {/* Stat 2: Completed */}
              <TouchableOpacity 
                style={{ alignItems: 'center', flex: 1 }}
                onPress={() => setActiveWorkerBottomTab('bookings')}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#D1FAE5', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <Ionicons name="checkmark-circle" size={16} color="#059669" />
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>
                    {bookings.filter(b => (b.worker === currentUser?.id || b.worker === `w_api_${currentUser?.id}` || b.workerName === currentUser?.name) && b.status === 'completed').length}
                  </Text>
                </View>
                <Text style={{ fontSize: 10, color: '#6B7280', fontWeight: '500' }}>Completed</Text>
              </TouchableOpacity>

              <View style={{ width: 1, height: 28, backgroundColor: '#F0F0F0' }} />

              {/* Stat 3: Rating */}
              <TouchableOpacity 
                style={{ alignItems: 'center', flex: 1 }}
                onPress={() => setWorkerReviewsModalVisible(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <Ionicons name="star" size={16} color="#D97706" />
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>
                    {(currentUser?.rating !== undefined && currentUser?.rating !== null) ? Number(currentUser.rating).toFixed(1) : '4.8'}
                  </Text>
                </View>
                <Text style={{ fontSize: 10, color: '#6B7280', fontWeight: '500' }}>Rating</Text>
              </TouchableOpacity>

              <View style={{ width: 1, height: 28, backgroundColor: '#F0F0F0' }} />

              {/* Stat 4: Response Rate */}
              <TouchableOpacity 
                style={{ alignItems: 'center', flex: 1 }}
                onPress={() => showWorkerToast(`Excellent ${(currentUser?.response_rate !== undefined && currentUser?.response_rate !== null) ? currentUser.response_rate : 95}% Response Rate! Keep accepting jobs promptly.`)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <Ionicons name="trending-up" size={16} color="#7C3AED" />
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>
                    {(currentUser?.response_rate !== undefined && currentUser?.response_rate !== null) ? `${currentUser.response_rate}%` : '95%'}
                  </Text>
                </View>
                <Text style={{ fontSize: 9.5, color: '#6B7280', fontWeight: '500' }}>Response Rate</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 3. Complete Profile Banner */}
          <TouchableOpacity 
            style={{
              backgroundColor: '#E8F7F7',
              borderWidth: 1,
              borderColor: '#BBE6E6',
              borderRadius: 14,
              marginHorizontal: 16,
              marginTop: 16,
              padding: 14,
              flexDirection: 'row',
              alignItems: 'center',
            }}
            onPress={() => setWorkerProfileModalVisible(true)}
          >
            <View style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: '#008B94',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#FFF" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#01213F' }}>Complete your profile</Text>
              <Text style={{ fontSize: 11, color: '#4B5563', marginTop: 2 }}>
                Get more bookings by completing your profile
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color="#008B94" />
          </TouchableOpacity>

          {/* 4. Today's Bookings Section */}
          <View style={{ marginTop: 22, paddingHorizontal: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16.5, fontWeight: 'bold', color: '#01213F' }}>Today's Bookings</Text>
              <TouchableOpacity onPress={() => setActiveWorkerBottomTab('bookings')}>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#008B94' }}>View All</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12 }}>
              {todayBookingsList.length === 0 ? (
                <View style={{
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  padding: 24,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  borderStyle: 'dashed',
                }}>
                  <Ionicons name="calendar-outline" size={32} color="#9CA3AF" style={{ marginBottom: 8 }} />
                  <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#4B5563', textAlign: 'center' }}>No bookings assigned to you today</Text>
                  <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2, textAlign: 'center' }}>
                    Available nearby jobs will appear in your bookings tab.
                  </Text>
                </View>
              ) : (
                todayBookingsList.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={{
                      backgroundColor: '#FFF',
                      borderRadius: 14,
                      padding: 14,
                      flexDirection: 'row',
                      alignItems: 'center',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.05,
                      shadowRadius: 6,
                      elevation: 2,
                      borderWidth: 1,
                      borderColor: '#F0F0F0',
                    }}
                    onPress={() => {
                      setSelectedWorkerJobDetail(item);
                      setWorkerJobModalVisible(true);
                    }}
                  >
                    {/* Service Thumbnail Icon Box */}
                    <View style={{
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      backgroundColor: '#F3F4F6',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                    }}>
                      <MaterialCommunityIcons name={item.icon || 'lightning-bolt'} size={30} color="#008B94" />
                    </View>

                    {/* Booking Info */}
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#008B94', marginBottom: 2 }}>
                        {item.time}
                      </Text>
                      <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#111827' }}>
                        {item.service}
                      </Text>
                      <TouchableOpacity 
                        style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}
                        onPress={() => openGoogleMaps(item.location)}
                      >
                        <Ionicons name="location" size={13} color="#EF4444" style={{ marginRight: 4 }} />
                        <Text style={{ fontSize: 11.5, color: '#2563EB', textDecorationLine: 'underline', fontWeight: '500' }} numberOfLines={1}>
                          {item.location}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Price & Status Tag */}
                    <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                      <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#10B981', marginBottom: 6 }}>
                        {item.price}
                      </Text>
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#FEF3C7',
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 12,
                      }}>
                        <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#D97706', marginRight: 2 }}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Text>
                        <Ionicons name="chevron-forward" size={11} color="#D97706" />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>

          {/* 5. Quick Access Grid */}
          <View style={{ marginTop: 22 }}>
            <Text style={{ fontSize: 16.5, fontWeight: 'bold', color: '#01213F', marginHorizontal: 16, marginBottom: 12 }}>
              Quick Access
            </Text>

            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {/* My Bookings */}
              <TouchableOpacity 
                style={{
                  width: 80,
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#F0F0F0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
                onPress={() => setActiveWorkerBottomTab('bookings')}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#E8F7F7', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  <Ionicons name="calendar-outline" size={22} color="#008B94" />
                </View>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#374151', textAlign: 'center' }}>My Bookings</Text>
              </TouchableOpacity>

              {/* Earnings */}
              <TouchableOpacity 
                style={{
                  width: 80,
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#F0F0F0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
                onPress={() => setWorkerEarningsModalVisible(true)}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#EBF5FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  <Ionicons name="wallet-outline" size={22} color="#2563EB" />
                </View>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#374151', textAlign: 'center' }}>Earnings</Text>
              </TouchableOpacity>

              {/* Reviews */}
              <TouchableOpacity 
                style={{
                  width: 80,
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#F0F0F0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
                onPress={() => setWorkerReviewsModalVisible(true)}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  <Ionicons name="star-outline" size={22} color="#D97706" />
                </View>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#374151', textAlign: 'center' }}>Reviews</Text>
              </TouchableOpacity>

              {/* Services */}
              <TouchableOpacity 
                style={{
                  width: 80,
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#F0F0F0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
                onPress={() => setWorkerServicesModalVisible(true)}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  <Ionicons name="build-outline" size={22} color="#0284C7" />
                </View>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#374151', textAlign: 'center' }}>Services</Text>
              </TouchableOpacity>

              {/* Profile */}
              <TouchableOpacity 
                style={{
                  width: 80,
                  backgroundColor: '#FFF',
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#F0F0F0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
                onPress={() => setActiveWorkerBottomTab('profile')}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  <Ionicons name="person-outline" size={22} color="#7C3AED" />
                </View>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#374151', textAlign: 'center' }}>Profile</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* 6. Get More Bookings Banner */}
          <TouchableOpacity 
            style={{
              backgroundColor: '#004D54',
              borderRadius: 16,
              marginHorizontal: 16,
              marginTop: 22,
              padding: 18,
              flexDirection: 'row',
              alignItems: 'center',
              shadowColor: '#004D54',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 8,
              elevation: 4,
            }}
            onPress={() => setWorkerProfileModalVisible(true)}
          >
            <View style={{
              width: 65,
              height: 65,
              borderRadius: 32.5,
              backgroundColor: 'rgba(255,255,255,0.15)',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 14,
            }}>
              <Ionicons name="construct" size={32} color="#00CBD6" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#FFF' }}>Get more bookings!</Text>
              <Text style={{ fontSize: 11, color: '#D0F0F0', marginTop: 3, lineHeight: 15 }}>
                Keep your profile updated and available to get more jobs.
              </Text>

              <View style={{
                backgroundColor: '#FFF',
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 20,
                alignSelf: 'flex-start',
                marginTop: 10,
                flexDirection: 'row',
                alignItems: 'center',
              }}>
                <Text style={{ color: '#004D54', fontSize: 11, fontWeight: 'bold', marginRight: 4 }}>Update Profile</Text>
                <Ionicons name="chevron-forward" size={12} color="#004D54" />
              </View>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  };

  const renderWorkerJobs = () => {
    const assignedJobs = bookings.filter(b => b.worker !== null && b.worker !== undefined);
    const availableJobs = bookings.filter(b => {
      const isUnassigned = !b.worker;
      if (!isUnassigned) return false;
      
      const workerCategory = currentUser?.category || '';
      if (!workerCategory || workerCategory.toLowerCase() === 'all') {
        return true;
      }
      
      const bookingCategory = (b.categoryName || b.service || '').toLowerCase();
      const workerCat = workerCategory.toLowerCase();
      
      if (bookingCategory.includes(workerCat) || workerCat.includes(bookingCategory)) {
        return true;
      }
      
      const words = workerCat.split(/\s+/);
      return words.some(w => {
        if (w.length < 3) return false;
        const root = w.slice(0, 4);
        return bookingCategory.includes(root);
      });
    });
    const currentTabJobs = activeWorkerJobTab === 'assigned' ? assignedJobs : availableJobs;

    return (
      <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: 110 }}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              colors={['#008B94']} 
              tintColor="#008B94" 
            />
          }
        >
          <View style={{ paddingHorizontal: 16, marginBottom: 15 }}>
            <Text style={styles.sectionTitle}>My Job Portal</Text>
            <Text style={{ fontSize: 11, color: '#777', marginTop: 2 }}>Manage accepted jobs and browse nearby requests</Text>
          </View>

          {/* Tabs Selector */}
          <View style={{ 
            flexDirection: 'row', 
            paddingHorizontal: 16, 
            marginBottom: 20, 
            gap: 10 
          }}>
            <TouchableOpacity 
              style={{
                flex: 1,
                backgroundColor: activeWorkerJobTab === 'assigned' ? '#008B94' : '#F0F4F8',
                paddingVertical: 10,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: activeWorkerJobTab === 'assigned' ? '#008B94' : '#E0E0E0'
              }}
              onPress={() => setActiveWorkerJobTab('assigned')}
            >
              <Text style={{ 
                color: activeWorkerJobTab === 'assigned' ? '#FFF' : '#666', 
                fontSize: 11.5, 
                fontWeight: 'bold' 
              }}>
                Assigned Jobs ({assignedJobs.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{
                flex: 1,
                backgroundColor: activeWorkerJobTab === 'available' ? '#008B94' : '#F0F4F8',
                paddingVertical: 10,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: activeWorkerJobTab === 'available' ? '#008B94' : '#E0E0E0'
              }}
              onPress={() => setActiveWorkerJobTab('available')}
            >
              <Text style={{ 
                color: activeWorkerJobTab === 'available' ? '#FFF' : '#666', 
                fontSize: 11.5, 
                fontWeight: 'bold' 
              }}>
                Available Nearby ({availableJobs.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ paddingHorizontal: 16, gap: 15 }}>
            {currentTabJobs.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Ionicons name={activeWorkerJobTab === 'assigned' ? "briefcase-outline" : "search-outline"} size={48} color="#CCC" />
                <Text style={{ color: '#888', marginTop: 10, fontSize: 13, textAlign: 'center' }}>
                  {activeWorkerJobTab === 'assigned' 
                    ? "No active jobs assigned yet.\nCheck 'Available Nearby' to find work!"
                    : "No available jobs nearby at this moment.\nPlease check back later!"}
                </Text>
              </View>
            ) : (
              currentTabJobs.map((booking) => {
                const isCompleted = booking.status === 'completed';
                const isCancelled = booking.status === 'cancelled';
                
                return (
                  <TouchableOpacity 
                    key={booking.id} 
                    style={styles.bookingCardItem}
                    onPress={() => {
                      setSelectedWorkerJobDetail(booking);
                      setWorkerJobModalVisible(true);
                    }}
                  >
                    {/* Top Details Row */}
                    <View style={styles.bookingCardTopRow}>
                      <View style={styles.bookingCardIconCircle}>
                        <MaterialCommunityIcons name={booking.icon || 'lightning-bolt'} size={28} color="#008B94" />
                      </View>
                      
                      <View style={styles.bookingCardMiddleInfo}>
                        <Text style={styles.bookingCardServiceTitle}>{booking.service}</Text>
                        <Text style={styles.bookingCardIdText}>Booking ID: {booking.bookingId}</Text>
                        
                        <TouchableOpacity 
                          style={[styles.bookingCardLocRow, { backgroundColor: '#F0F9FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginTop: 4, borderWidth: 1, borderColor: '#BAE6FD' }]}
                          onPress={() => openGoogleMaps(booking.address)}
                        >
                          <Ionicons name="location" size={14} color="#EF4444" style={{ marginRight: 4 }} />
                          <Text style={[styles.bookingCardLocText, { color: '#0369A1', fontWeight: '600', flex: 1 }]} numberOfLines={2}>
                            {booking.address}
                          </Text>
                          <View style={{ backgroundColor: '#0284C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginLeft: 4, flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="navigate-sharp" size={10} color="#FFF" style={{ marginRight: 3 }} />
                            <Text style={{ fontSize: 9.5, fontWeight: '800', color: '#FFF' }}>Maps</Text>
                          </View>
                        </TouchableOpacity>

                        <View style={styles.bookingCardDateRow}>
                          <Ionicons name="calendar-outline" size={13} color="#666" style={{ marginRight: 4 }} />
                          <Text style={styles.bookingCardDateText}>{booking.date}  •  {booking.time}</Text>
                        </View>
                      </View>
                      
                      <View style={styles.bookingCardRightCol}>
                        <View style={[
                          styles.bookingStatusBadge,
                          isCompleted && styles.statusCompletedBadge,
                          isCancelled && styles.statusCancelledBadge,
                        ]}>
                          <Text style={[
                            styles.bookingStatusText,
                            isCompleted && styles.statusCompletedText,
                            isCancelled && styles.statusCancelledText,
                          ]}>
                            {booking.status.toUpperCase()}
                          </Text>
                        </View>
                        
                        <Text style={styles.bookingCardPrice}>{booking.price}</Text>
                        <Text style={styles.bookingCardPaymentType}>{booking.paymentType}</Text>
                      </View>
                    </View>

                    <View style={styles.cardInternalDivider} />

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View>
                        <Text style={{ fontSize: 10, color: '#888' }}>Client Payout</Text>
                        <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#008B94' }}>{booking.price}</Text>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {activeWorkerJobTab === 'available' ? (
                          <TouchableOpacity 
                            style={{
                              backgroundColor: '#008B94',
                              paddingHorizontal: 14,
                              paddingVertical: 8,
                              borderRadius: 8,
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 4
                            }}
                            onPress={() => handleAcceptJob(booking)}
                          >
                            <Ionicons name="checkmark-circle" size={12} color="#FFF" />
                            <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>Accept Job Offer</Text>
                          </TouchableOpacity>
                        ) : (
                          <>
                            {booking.status === 'upcoming' && (
                              <TouchableOpacity 
                                style={[styles.rescheduleButton, { backgroundColor: '#E6F6F6', borderColor: '#008B94' }]}
                                onPress={() => handleWorkerUpdateStatus(booking.id, 'in_progress')}
                              >
                                <Text style={{ color: '#008B94', fontSize: 10, fontWeight: 'bold' }}>Start Job</Text>
                              </TouchableOpacity>
                            )}
                            {booking.status === 'in_progress' && (
                              <TouchableOpacity 
                                style={[styles.viewDetailsButton, { backgroundColor: '#008B94' }]}
                                onPress={() => {
                                  setVerifyingJob(booking);
                                  setEnteredOtp('');
                                  setOtpError('');
                                  setWorkerOtpModalVisible(true);
                                }}
                              >
                                <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>Mark Completed (OTP)</Text>
                              </TouchableOpacity>
                            )}
                            <TouchableOpacity 
                              style={[styles.rescheduleButton, { borderColor: '#008B94', backgroundColor: '#E6F6F6' }]}
                              onPress={() => handleOpenChatWithPartner(booking.customerName || 'Priya Sharma', 'Customer Client', booking)}
                            >
                              <Ionicons name="chatbubble-ellipses-outline" size={12} color="#008B94" style={{ marginRight: 4 }} />
                              <Text style={{ color: '#008B94', fontSize: 10, fontWeight: 'bold' }}>Chat Client</Text>
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderWorkerProfile = () => {
    const workerAvatarSource = (userProfilePhoto || currentUser?.profile_photo)
      ? { uri: userProfilePhoto || currentUser.profile_photo }
      : require('@/assets/images/worker_electrician.png');

    const settingsOptions = [
      { id: 'w0', title: 'Upload Profile Photo', desc: 'Take photo with camera or choose from gallery', icon: 'camera-outline', action: () => setPhotoPickerModalVisible(true) },
      { id: 'w1', title: 'Worker Services & Pricing', desc: 'Manage your active services', icon: 'construct-outline', action: () => setWorkerServicesModalVisible(true) },
      { id: 'w2', title: 'Service Location', desc: 'Anna Nagar, Chennai (10km radius)', icon: 'location-outline', action: () => Alert.alert("Location", "Service area set to Anna Nagar, Chennai") },
      { id: 'w3', title: 'Payout Settings', desc: 'Manage Bank Accounts & Instant UPI', icon: 'card-outline', action: () => setWorkerEarningsModalVisible(true) },
      { id: 'w4', title: 'Customer Reviews', desc: 'View 4.8 star ratings & feedback', icon: 'star-outline', action: () => setWorkerReviewsModalVisible(true) },
      { id: 'w5', title: 'Switch to Customer Role', desc: 'Book services as a customer', icon: 'swap-horizontal-outline', action: () => {
        setCurrentUser({ ...currentUser, role: 'customer' });
        showWorkerToast("Switched to Customer Mode");
      }},
      { id: 'w6', title: 'Sign Out', desc: 'Exit from your partner account session', icon: 'log-out-outline', action: handleSignOut },
    ];

    return (
      <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: 110 }}
        >
          <View style={[styles.profileDarkCard, { backgroundColor: '#005F66', paddingVertical: 25, paddingHorizontal: 20, borderRadius: 0 }]}>
            <View style={styles.profileUserRow}>
              <TouchableOpacity 
                style={styles.profileAvatarContainer}
                onPress={() => setPhotoPickerModalVisible(true)}
              >
                <Image 
                  source={workerAvatarSource} 
                  style={styles.profileAvatarImg} 
                />
                <View style={styles.profileCameraBtn}>
                  <Ionicons name="camera" size={12} color="#FFF" />
                </View>
              </TouchableOpacity>

              <View style={styles.profileUserInfoContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.profileUserNameText}>{currentUser?.name || 'Ravi Kumar'}</Text>
                  <View style={[styles.profileVerifiedBadgePill, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={[styles.profileVerifiedBadgeText, { color: '#FFF' }]}>PRO</Text>
                  </View>
                </View>
                
                <View style={styles.profileInfoDetailsColumn}>
                  <Text style={[styles.profileInfoDetailText, { color: '#E0F0F0' }]}>{currentUser?.email || 'worker@workmatch.com'}</Text>
                  <Text style={[styles.profileInfoDetailText, { color: '#00CBD6', fontWeight: 'bold', marginTop: 4 }]}>
                    {currentUser?.category || 'Electrician'} Partner  •  4.8 ★ (23 reviews)
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
            <TouchableOpacity 
              style={{ backgroundColor: '#F8F9FA', borderRadius: 12, borderWidth: 1, borderColor: '#EBF0F5', padding: 15, flexDirection: 'row', justifyContent: 'space-between' }}
              onPress={() => setWorkerEarningsModalVisible(true)}
            >
              <View>
                <Text style={{ fontSize: 10, color: '#666' }}>This Month's Earnings</Text>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#01213F', marginTop: 2 }}>
                  ₹{workerEarningsTotal.toLocaleString()}
                </Text>
              </View>
              <View style={{ borderLeftWidth: 1, borderLeftColor: '#E0E0E0', paddingLeft: 20 }}>
                <Text style={{ fontSize: 10, color: '#666' }}>Jobs Completed</Text>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#008B94', marginTop: 2 }}>
                  {workerCompletedJobsCount}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ paddingHorizontal: 16, marginTop: 25 }}>
            <Text style={styles.profileBlockHeaderTitle}>Partner Settings</Text>
            
            <View style={[styles.profileSettingsListBox, { marginTop: 10 }]}>
              {settingsOptions.map((item) => (
                <TouchableOpacity 
                  key={item.id}
                  style={styles.profileSettingsRowCard}
                  onPress={item.action}
                >
                  <View style={styles.profileSettingsIconCircle}>
                    <Ionicons name={item.icon as any} size={18} color="#008B94" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.profileSettingsRowTitle}>{item.title}</Text>
                    <Text style={styles.profileSettingsRowDesc}>{item.desc}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color="#BBB" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  };

  // Dedicated Worker Job Detail Action Modal
  const renderWorkerJobDetailModal = () => {
    if (!selectedWorkerJobDetail) return null;
    const job = selectedWorkerJobDetail;

    return (
      <Modal
        visible={workerJobModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerJobModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <View>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>{job.service}</Text>
                <Text style={{ fontSize: 11, color: '#666' }}>Booking ID: {job.bookingId}</Text>
              </View>
              <TouchableOpacity onPress={() => setWorkerJobModalVisible(false)}>
                <Ionicons name="close-circle" size={26} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ backgroundColor: '#F8F9FA', padding: 12, borderRadius: 10, marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 12, color: '#666' }}>Scheduled Time</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#008B94' }}>{job.time}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 12, color: '#666' }}>Job Price / Payout</Text>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#10B981' }}>{job.price}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, color: '#666' }}>Customer</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333' }}>{job.customerName}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#EAEAEA' }}>
                <Text style={{ fontSize: 12, color: '#666' }}>Customer Phone</Text>
                <TouchableOpacity onPress={() => {
                  const cleanPhone = (job.customerPhone || '').replace(/[^\d+]/g, '');
                  Linking.openURL(`tel:${cleanPhone}`).catch(() => {});
                }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#008B94', textDecorationLine: 'underline' }}>
                    {job.customerPhone || '+91 99999 99999'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#444', marginBottom: 4 }}>Location Address</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 15 }}>
              <Ionicons name="location" size={16} color="#EF4444" style={{ marginTop: 2, marginRight: 6 }} />
              <Text style={{ fontSize: 12, color: '#555', flex: 1 }}>{job.fullAddress || job.location}</Text>
            </View>

            {/* Quick Action Buttons */}
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
              <TouchableOpacity 
                style={{ flex: 1, backgroundColor: '#E6F6F6', paddingVertical: 10, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}
                onPress={() => {
                  if (job.customerPhone) {
                    const cleanPhone = job.customerPhone.replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
                      Alert.alert("Call Customer", `Calling ${job.customerName} at ${job.customerPhone}...`);
                    });
                  }
                }}
              >
                <Ionicons name="call" size={16} color="#008B94" style={{ marginRight: 6 }} />
                <Text style={{ color: '#008B94', fontSize: 12, fontWeight: 'bold' }}>Call Client</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flex: 1, backgroundColor: '#EBF5FF', paddingVertical: 10, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}
                onPress={() => Alert.alert("Navigation", `Opening Maps for ${job.location}...`)}
              >
                <Ionicons name="navigate" size={16} color="#2563EB" style={{ marginRight: 6 }} />
                <Text style={{ color: '#2563EB', fontSize: 12, fontWeight: 'bold' }}>Directions</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={{ backgroundColor: '#008B94', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginBottom: 10 }}
              onPress={() => {
                if (job.status === 'upcoming') {
                  setTodayBookingsList(prev => prev.map(b => b.id === job.id ? { ...b, status: 'in_progress' } : b));
                  handleWorkerUpdateStatus(job.id, 'in_progress');
                  showWorkerToast('Job Started! Client notified.');
                  setWorkerJobModalVisible(false);
                } else {
                  setVerifyingJob(job);
                  setEnteredOtp('');
                  setOtpError('');
                  setWorkerJobModalVisible(false);
                  setWorkerOtpModalVisible(true);
                }
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>
                {job.status === 'upcoming' ? 'Start Job Now' : 'Mark Job Completed (Enter Customer OTP)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerEarningsModal = () => {
    return (
      <Modal
        visible={workerEarningsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerEarningsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Earnings Summary</Text>
              <TouchableOpacity onPress={() => setWorkerEarningsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ backgroundColor: '#005F66', borderRadius: 14, padding: 18, marginBottom: 15 }}>
              <Text style={{ fontSize: 11, color: '#D0F0F0' }}>Available Payout Balance</Text>
              <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#FFF', marginTop: 4 }}>
                ₹{workerEarningsBalance.toLocaleString()}
              </Text>
              <Text style={{ fontSize: 11, color: '#D0F0F0', marginTop: 10 }}>
                Total Earnings This Month: ₹{workerEarningsTotal.toLocaleString()}
              </Text>
            </View>

            <View style={{ backgroundColor: '#F8F9FA', padding: 12, borderRadius: 10, marginBottom: 15 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 6 }}>Linked Payout Account</Text>
              <Text style={{ fontSize: 12, color: '#666' }}>HDFC Bank  •  A/C ending in 9876</Text>
              <Text style={{ fontSize: 11, color: '#008B94', marginTop: 2 }}>Instant UPI Payout Enabled</Text>
            </View>

            <TouchableOpacity 
              style={{ backgroundColor: workerEarningsBalance > 0 ? '#10B981' : '#9CA3AF', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
              onPress={() => {
                if (workerEarningsBalance <= 0) {
                  Alert.alert("Payout", "No available payout balance to withdraw.");
                  return;
                }
                const withdrawnTotal = workerEarningsTotal;
                showWorkerToast(`Withdrawal Submitted! ₹${workerEarningsBalance.toLocaleString()} sent to Bank.`);
                setWorkerEarningsBalance(0);
                if (currentUser?.email) {
                  const updatedUser = {
                    ...currentUser,
                    earningsBalance: 0,
                    withdrawn_amount: withdrawnTotal,
                  };
                  setCurrentUser(updatedUser);
                  userStorage.saveUser(updatedUser);
                  userStorage.saveCurrentUserSession(updatedUser);
                }
                if (isDjangoOnline()) {
                  apiService.updateProfile({
                    withdrawn_amount: withdrawnTotal
                  } as any);
                }
                setWorkerEarningsModalVisible(false);
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>
                {workerEarningsBalance > 0 ? `Withdraw ₹${workerEarningsBalance.toLocaleString()} to Bank` : 'No Balance to Withdraw'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerReviewsModal = () => {
    return (
      <Modal
        visible={workerReviewsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerReviewsModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Customer Reviews & Ratings</Text>
              <TouchableOpacity onPress={() => setWorkerReviewsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', padding: 14, borderRadius: 12, marginBottom: 15 }}>
              <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#D97706', marginRight: 12 }}>4.8</Text>
              <View>
                <View style={{ flexDirection: 'row', marginBottom: 2 }}>
                  {[1, 2, 3, 4, 5].map(s => (
                    <Ionicons key={s} name="star" size={14} color="#D97706" style={{ marginRight: 2 }} />
                  ))}
                </View>
                <Text style={{ fontSize: 11, color: '#92400E' }}>Based on 23 verified client reviews</Text>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 250 }}>
              {[
                { name: 'Priya Sharma', rating: '5.0', comment: 'Ravi was very punctual, professional, and installed our ceiling fans perfectly!', time: '2 days ago' },
                { name: 'Suresh Kumar', rating: '4.5', comment: 'Great job fixing the wiring issue in our kitchen. High quality work.', time: '1 week ago' },
                { name: 'Anand V.', rating: '5.0', comment: 'Quick switchboard replacement and clean cleanup afterwards.', time: '2 weeks ago' },
              ].map((rev, idx) => (
                <View key={idx} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333' }}>{rev.name}</Text>
                    <Text style={{ fontSize: 10, color: '#888' }}>{rev.time}</Text>
                  </View>
                  <Text style={{ fontSize: 11, color: '#D97706', fontWeight: 'bold', marginVertical: 2 }}>★ {rev.rating}</Text>
                  <Text style={{ fontSize: 12, color: '#555' }}>{rev.comment}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerServicesModal = () => {
    return (
      <Modal
        visible={workerServicesModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerServicesModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Manage My Services</Text>
              <TouchableOpacity onPress={() => setWorkerServicesModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {workerServicesList.map((service) => (
                <View key={service.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                  <View>
                    <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: '#333' }}>{service.title}</Text>
                    <Text style={{ fontSize: 12, color: '#008B94', fontWeight: 'bold', marginTop: 2 }}>{service.price}</Text>
                  </View>

                  <TouchableOpacity 
                    style={{
                      backgroundColor: service.active ? '#10B981' : '#E5E7EB',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 16,
                    }}
                    onPress={() => {
                      setWorkerServicesList(prev => prev.map(s => s.id === service.id ? { ...s, active: !s.active } : s));
                      showWorkerToast(`Service "${service.title}" ${service.active ? 'disabled' : 'enabled'}`);
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: 'bold', color: service.active ? '#FFF' : '#6B7280' }}>
                      {service.active ? 'Active' : 'Disabled'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerProfileModal = () => {
    const workerAvatarSource = (currentUser?.role === 'worker' && currentUser?.profile_photo)
      ? { uri: currentUser.profile_photo }
      : require('@/assets/images/worker_electrician.png');

    return (
      <Modal
        visible={workerProfileModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerProfileModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Worker Partner Profile</Text>
              <TouchableOpacity onPress={() => setWorkerProfileModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: 'center', marginBottom: 15 }}>
              <View style={{ position: 'relative' }}>
                <Image 
                  source={workerAvatarSource} 
                  style={{ width: 74, height: 74, borderRadius: 37, marginBottom: 8 }}
                />
                <TouchableOpacity 
                  style={{ position: 'absolute', bottom: 6, right: -2, backgroundColor: '#008B94', width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' }}
                  onPress={() => {
                    setWorkerProfileModalVisible(false);
                    setPhotoPickerModalVisible(true);
                  }}
                >
                  <Ionicons name="camera" size={13} color="#FFF" />
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#333' }}>{currentUser?.name || 'Ravi Kumar'}</Text>
              <Text style={{ fontSize: 12, color: '#008B94' }}>Certified {currentUser?.category || 'Electrician'} Partner</Text>
              <TouchableOpacity 
                style={{ backgroundColor: '#E6F6F6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 6 }}
                onPress={() => {
                  setWorkerProfileModalVisible(false);
                  setPhotoPickerModalVisible(true);
                }}
              >
                <Text style={{ color: '#008B94', fontSize: 11, fontWeight: 'bold' }}>Upload / Change Photo</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10, marginBottom: 20 }}>
              <View style={{ backgroundColor: '#F8F9FA', padding: 10, borderRadius: 8 }}>
                <Text style={{ fontSize: 10, color: '#888' }}>Primary Skill Category</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333' }}>{currentUser?.category || 'Electrician'}</Text>
              </View>
              <View style={{ backgroundColor: '#F8F9FA', padding: 10, borderRadius: 8 }}>
                <Text style={{ fontSize: 10, color: '#888' }}>Work Service Area</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333' }}>Anna Nagar, Chennai (10 km radius)</Text>
              </View>
              <View style={{ backgroundColor: '#F8F9FA', padding: 10, borderRadius: 8 }}>
                <Text style={{ fontSize: 10, color: '#888' }}>Verification Status</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#10B981' }}>✓ Govt. ID & Skill Verified</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={{ backgroundColor: '#008B94', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
              onPress={() => {
                showWorkerToast("Profile Updated Successfully!");
                setWorkerProfileModalVisible(false);
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>Save Profile Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerNotifModal = () => {
    return (
      <Modal
        visible={workerNotifModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerNotifModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '75%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Worker Notifications</Text>
              <TouchableOpacity onPress={() => setWorkerNotifModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {customerNotificationsList.length > 0 && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                <TouchableOpacity 
                  onPress={async () => {
                    setCustomerNotificationsList(prev => prev.map(n => ({ ...n, read: true, is_read: true })));
                    if (isDjangoOnline()) {
                      try {
                        await apiService.markAllNotificationsRead();
                      } catch (e) {
                        console.log('Error marking all notifications read:', e);
                      }
                    }
                    Alert.alert("Notifications", "All marked as read");
                  }}
                >
                  <Text style={{ fontSize: 11.5, color: '#008B94', fontWeight: 'bold' }}>Mark all as read</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => {
                    setCustomerNotificationsList([]);
                    Alert.alert("Cleared", "All notifications cleared.");
                  }}
                >
                  <Text style={{ fontSize: 11.5, color: '#EF4444', fontWeight: 'bold' }}>Clear all</Text>
                </TouchableOpacity>
              </View>
            )}

            <ScrollView showsVerticalScrollIndicator={false}>
              {customerNotificationsList.length === 0 ? (
                <View style={{ padding: 30, alignItems: 'center' }}>
                  <Ionicons name="notifications-off-outline" size={44} color="#CCC" />
                  <Text style={{ color: '#888', marginTop: 10, fontSize: 13 }}>No new notifications</Text>
                </View>
              ) : (
                customerNotificationsList.map((n) => (
                  <TouchableOpacity 
                    key={n.id}
                    style={{
                      flexDirection: 'row',
                      paddingVertical: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: '#F0F0F0',
                      backgroundColor: (n.read || n.is_read) ? '#FFF' : '#E6F6F6',
                      paddingHorizontal: 10,
                      borderRadius: 8,
                      marginBottom: 6,
                    }}
                    onPress={async () => {
                      setCustomerNotificationsList(prev => prev.map(item => item.id === n.id ? { ...item, read: true, is_read: true } : item));
                      if (isDjangoOnline() && n.id && typeof n.id === 'number') {
                        try {
                          await apiService.markNotificationRead(n.id);
                        } catch (e) {
                          console.log('Error marking notification read:', e);
                        }
                      }
                      setWorkerNotifModalVisible(false);
                    }}
                  >
                    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F6F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <Ionicons name={n.type === 'job' || n.type === 'in_progress' ? 'briefcase' : n.type === 'payment' ? 'wallet' : 'notifications'} size={18} color="#008B94" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333' }}>{n.title}</Text>
                        <Text style={{ fontSize: 10, color: '#888' }}>{n.time}</Text>
                      </View>
                      <Text style={{ fontSize: 11.5, color: '#666', marginTop: 2 }}>{n.message}</Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerDrawerModal = () => {
    const workerAvatarSource = (userProfilePhoto || currentUser?.profile_photo)
      ? { uri: userProfilePhoto || currentUser.profile_photo }
      : require('@/assets/images/worker_electrician.png');

    return (
      <Modal
        visible={workerDrawerVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setWorkerDrawerVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', flexDirection: 'row' }}>
          <View style={{ width: '75%', backgroundColor: '#FFF', height: '100%', padding: 20, paddingTop: insets.top + 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 25 }}>
              <TouchableOpacity onPress={() => { setWorkerDrawerVisible(false); setPhotoPickerModalVisible(true); }}>
                <Image 
                  source={workerAvatarSource} 
                  style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 2, borderColor: '#008B94' }}
                />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#01213F' }}>{currentUser?.name || 'Ravi Kumar'}</Text>
                <Text style={{ fontSize: 11, color: '#008B94', fontWeight: '600' }}>{currentUser?.category || 'Electrician'} Partner</Text>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#F8F9FA' }}
                onPress={() => { setWorkerDrawerVisible(false); setActiveWorkerBottomTab('home'); }}
              >
                <Ionicons name="home-outline" size={20} color="#008B94" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Dashboard</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setWorkerDrawerVisible(false); setWorkerEarningsModalVisible(true); }}
              >
                <Ionicons name="wallet-outline" size={20} color="#2563EB" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Earnings & Payouts</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setWorkerDrawerVisible(false); setWorkerServicesModalVisible(true); }}
              >
                <Ionicons name="build-outline" size={20} color="#0284C7" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>My Services & Pricing</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setWorkerDrawerVisible(false); setWorkerReviewsModalVisible(true); }}
              >
                <Ionicons name="star-outline" size={20} color="#D97706" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Customer Reviews</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setWorkerDrawerVisible(false); setWorkerProfileModalVisible(true); }}
              >
                <Ionicons name="person-outline" size={20} color="#7C3AED" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Edit Partner Profile</Text>
              </TouchableOpacity>

              <View style={{ height: 1, backgroundColor: '#EEE', marginVertical: 10 }} />

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => {
                  setWorkerDrawerVisible(false);
                  const updated = { ...currentUser, role: 'customer' };
                  setCurrentUser(updated);
                  userStorage.saveUser(updated);
                  userStorage.saveCurrentUserSession(updated);
                  syncUserData(updated);
                  showWorkerToast("Switched to Customer Mode");
                }}
              >
                <Ionicons name="swap-horizontal-outline" size={20} color="#008B94" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#008B94' }}>Switch to Customer Mode</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setWorkerDrawerVisible(false); handleSignOut(); }}
              >
                <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#EF4444' }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setWorkerDrawerVisible(false)} />
        </View>
      </Modal>
    );
  };

  const renderCustomerDrawerModal = () => {
    const customerAvatarSource = (userProfilePhoto || currentUser?.profile_photo)
      ? { uri: userProfilePhoto || currentUser.profile_photo }
      : require('@/assets/images/user_profile.png');

    return (
      <Modal
        visible={customerDrawerVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setCustomerDrawerVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', flexDirection: 'row' }}>
          <View style={{ width: '75%', backgroundColor: '#FFF', height: '100%', padding: 20, paddingTop: insets.top + 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 25 }}>
              <TouchableOpacity onPress={() => { setCustomerDrawerVisible(false); setPhotoPickerModalVisible(true); }}>
                <Image 
                  source={customerAvatarSource} 
                  style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 2, borderColor: '#008B94' }}
                />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#01213F' }}>{currentUser?.name || 'Customer User'}</Text>
                <Text style={{ fontSize: 11, color: '#008B94', fontWeight: '600' }}>Customer Account</Text>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8, backgroundColor: activeTab === 'home' ? '#F8F9FA' : 'transparent' }}
                onPress={() => { setCustomerDrawerVisible(false); setActiveTab('home'); }}
              >
                <Ionicons name="home-outline" size={20} color="#008B94" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Home Dashboard</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8, backgroundColor: activeTab === 'bookings' ? '#F8F9FA' : 'transparent' }}
                onPress={() => { setCustomerDrawerVisible(false); setActiveTab('bookings'); }}
              >
                <Ionicons name="calendar-outline" size={20} color="#2563EB" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>My Bookings</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setCustomerDrawerVisible(false); setWalletModalVisible(true); }}
              >
                <Ionicons name="wallet-outline" size={20} color="#D97706" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>My Wallet</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setCustomerDrawerVisible(false); setSettingsModalVisible(true); }}
              >
                <Ionicons name="settings-outline" size={20} color="#7C3AED" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#333' }}>Account Settings</Text>
              </TouchableOpacity>

              <View style={{ height: 1, backgroundColor: '#EEE', marginVertical: 10 }} />

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => {
                  setCustomerDrawerVisible(false);
                  const updated = { ...currentUser, role: 'worker' };
                  setCurrentUser(updated);
                  userStorage.saveUser(updated);
                  userStorage.saveCurrentUserSession(updated);
                  syncUserData(updated);
                  Alert.alert("Role Changed", "Switched mode to WORKER");
                }}
              >
                <Ionicons name="swap-horizontal-outline" size={20} color="#008B94" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#008B94' }}>Switch to Worker Mode</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 }}
                onPress={() => { setCustomerDrawerVisible(false); handleSignOut(); }}
              >
                <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{ marginRight: 12 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#EF4444' }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setCustomerDrawerVisible(false)} />
        </View>
      </Modal>
    );
  };

  // Rapido-Style Worker Order Completion OTP Verification Modal
  const renderWorkerOtpModal = () => {
    if (!verifyingJob) return null;

    const correctOtp = verifyingJob.otp || userStorage.generateBookingOtp(verifyingJob.bookingId || verifyingJob.id);
    const bId = verifyingJob.bookingId || verifyingJob.id;

    const handleVerifyOtpSubmit = () => {
      if (!enteredOtp.trim()) {
        setOtpError('Please enter the 4-digit OTP provided by customer');
        return;
      }

      if (enteredOtp.trim() !== correctOtp) {
        setOtpError(`Incorrect OTP! Please ask ${verifyingJob.customerName || 'customer'} for their 4-digit completion OTP.`);
        return;
      }

      // OTP Verified Cleanly!
      setTodayBookingsList(prev => prev.map(b => b.id === verifyingJob.id ? { ...b, status: 'completed' } : b));
      handleWorkerUpdateStatus(verifyingJob.id, 'completed');
      
      setWorkerOtpModalVisible(false);
      setVerifyingJob(null);
      setEnteredOtp('');
      setOtpError('');
      
      showWorkerToast(`Order ${bId} Verified & Completed! Payout credited.`);
      Alert.alert("✅ OTP Verified", `Order ${bId} successfully completed! Customer has been notified.`);
    };

    return (
      <Modal
        visible={workerOtpModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerOtpModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="shield-checkmark" size={22} color="#008B94" style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#01213F' }}>Verify Order Completion</Text>
              </View>
              <TouchableOpacity onPress={() => setWorkerOtpModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Order Details Header */}
            <View style={{ backgroundColor: '#F8F9FA', borderRadius: 12, padding: 14, marginBottom: 15, borderWidth: 1, borderColor: '#EBF0F5' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontSize: 11, color: '#666' }}>Order ID</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#008B94' }}>{bId}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontSize: 11, color: '#666' }}>Customer</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333' }}>{verifyingJob.customerName || 'Priya Sharma'}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 11, color: '#666' }}>Payout Amount</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#10B981' }}>{verifyingJob.price || '₹500'}</Text>
              </View>
            </View>

            {/* OTP Input Card */}
            <View style={{ backgroundColor: '#FEF3C7', padding: 16, borderRadius: 14, marginBottom: 15, alignItems: 'center' }}>
              <Ionicons name="key" size={26} color="#D97706" style={{ marginBottom: 6 }} />
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#92400E' }}>Enter Customer 4-Digit OTP</Text>
              <Text style={{ fontSize: 11, color: '#78350F', textAlign: 'center', marginTop: 2, marginBottom: 12 }}>
                Ask customer for the OTP shown on their booking screen to complete order.
              </Text>

              <TextInput 
                style={{
                  backgroundColor: '#FFF',
                  borderWidth: 2,
                  borderColor: otpError ? '#EF4444' : '#D97706',
                  borderRadius: 10,
                  width: 160,
                  height: 48,
                  textAlign: 'center',
                  fontSize: 22,
                  fontWeight: 'bold',
                  letterSpacing: 8,
                  color: '#333',
                }}
                placeholder="••••"
                placeholderTextColor="#BBB"
                keyboardType="number-pad"
                maxLength={4}
                value={enteredOtp}
                onChangeText={(txt) => {
                  setEnteredOtp(txt);
                  if (otpError) setOtpError('');
                }}
              />

              {otpError ? (
                <Text style={{ fontSize: 11, color: '#EF4444', fontWeight: 'bold', marginTop: 8, textAlign: 'center' }}>
                  {otpError}
                </Text>
              ) : null}
            </View>

            {/* Submit OTP Verification Button */}
            <TouchableOpacity 
              style={{ backgroundColor: '#008B94', paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
              onPress={handleVerifyOtpSubmit}
            >
              <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>Verify OTP & Finish Work</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderWorkerPortal = () => {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        {renderWorkerToastBanner()}

        <View style={{ flex: 1 }}>
          {activeWorkerBottomTab === 'home' && renderWorkerDashboard()}
          {activeWorkerBottomTab === 'bookings' && renderWorkerJobs()}
          {activeWorkerBottomTab === 'messages' && renderMessagesContent()}
          {activeWorkerBottomTab === 'profile' && renderWorkerProfile()}
        </View>

        {/* Dedicated 5-Tab Worker Bottom Navigation Bar */}
        {(selectedChatId === null || activeWorkerBottomTab !== 'messages') && (
          <View style={[styles.tabBarContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 10 }]}>
            {/* Home */}
            <TouchableOpacity 
              style={styles.tabBarItem} 
              onPress={() => {
                setActiveWorkerBottomTab('home');
                setSelectedChatId(null);
              }}
            >
              <View style={activeWorkerBottomTab === 'home' ? styles.activeIndicator : styles.inactiveIndicator} />
              <Ionicons 
                name={activeWorkerBottomTab === 'home' ? "home" : "home-outline"} 
                size={22} 
                color={activeWorkerBottomTab === 'home' ? "#008B94" : "#6B7280"} 
              />
              <Text style={[styles.tabBarLabel, activeWorkerBottomTab === 'home' && styles.activeTabBarLabel]}>
                Home
              </Text>
            </TouchableOpacity>

            {/* Bookings */}
            <TouchableOpacity 
              style={styles.tabBarItem} 
              onPress={() => {
                setActiveWorkerBottomTab('bookings');
                setSelectedChatId(null);
              }}
            >
              <View style={activeWorkerBottomTab === 'bookings' ? styles.activeIndicator : styles.inactiveIndicator} />
              <Ionicons 
                name={activeWorkerBottomTab === 'bookings' ? "calendar" : "calendar-outline"} 
                size={22} 
                color={activeWorkerBottomTab === 'bookings' ? "#008B94" : "#6B7280"} 
              />
              <Text style={[styles.tabBarLabel, activeWorkerBottomTab === 'bookings' && styles.activeTabBarLabel]}>
                Bookings
              </Text>
            </TouchableOpacity>

            {/* Elevated Center Go Online (+) Toggle Button */}
            <TouchableOpacity 
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -22,
              }}
              onPress={() => {
                const newStatus = !isWorkerOnline;
                setIsWorkerOnline(newStatus);
                showWorkerToast(newStatus ? "Status: ONLINE. You are now receiving nearby job requests!" : "Status: OFFLINE. Booking requests paused.");
              }}
              activeOpacity={0.85}
            >
              <View style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: isWorkerOnline ? '#008B94' : '#6B7280',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 3,
                borderColor: '#FFF',
                shadowColor: '#008B94',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 6,
              }}>
                <Ionicons name={isWorkerOnline ? "add" : "power"} size={28} color="#FFF" />
              </View>
              <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: isWorkerOnline ? '#008B94' : '#6B7280', marginTop: 2 }}>
                {isWorkerOnline ? 'Go Online' : 'Go Offline'}
              </Text>
            </TouchableOpacity>

            {/* Messages */}
            <TouchableOpacity 
              style={styles.tabBarItem} 
              onPress={() => {
                setActiveWorkerBottomTab('messages');
                setSelectedChatId(null);
              }}
            >
              <View style={{ position: 'relative' }}>
                <View style={activeWorkerBottomTab === 'messages' ? styles.activeIndicator : styles.inactiveIndicator} />
                <Ionicons 
                  name={activeWorkerBottomTab === 'messages' ? "chatbubble" : "chatbubble-outline"} 
                  size={22} 
                  color={activeWorkerBottomTab === 'messages' ? "#008B94" : "#6B7280"} 
                />
                <View style={{
                  position: 'absolute',
                  top: -2,
                  right: -6,
                  backgroundColor: '#EF4444',
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Text style={{ color: '#FFF', fontSize: 8, fontWeight: 'bold' }}>2</Text>
                </View>
              </View>
              <Text style={[styles.tabBarLabel, activeWorkerBottomTab === 'messages' && styles.activeTabBarLabel]}>
                Messages
              </Text>
            </TouchableOpacity>

            {/* Profile */}
            <TouchableOpacity 
              style={styles.tabBarItem} 
              onPress={() => {
                setActiveWorkerBottomTab('profile');
                setSelectedChatId(null);
              }}
            >
              <View style={activeWorkerBottomTab === 'profile' ? styles.activeIndicator : styles.inactiveIndicator} />
              <Ionicons 
                name={activeWorkerBottomTab === 'profile' ? "person" : "person-outline"} 
                size={22} 
                color={activeWorkerBottomTab === 'profile' ? "#008B94" : "#6B7280"} 
              />
              <Text style={[styles.tabBarLabel, activeWorkerBottomTab === 'profile' && styles.activeTabBarLabel]}>
                Profile
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* All Interactive Modals */}
        {renderPhotoPickerModal()}
        {renderWorkerJobDetailModal()}
        {renderWorkerEarningsModal()}
        {renderWorkerReviewsModal()}
        {renderWorkerServicesModal()}
        {renderWorkerProfileModal()}
        {renderWorkerNotifModal()}
        {renderWorkerDrawerModal()}
        {renderWorkerOtpModal()}
      </View>
    );
  };

  if (!isLoggedIn) {
    return renderLoginScreen();
  }

  if (currentUser?.role === 'worker') {
    return renderWorkerPortal();
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* App Header (Always overlayed at top for continuity) */}
      <View style={[
        styles.headerContainer, 
        { 
          paddingTop: insets.top, 
          height: activeTab === 'book' 
            ? insets.top + 140 
            : (activeTab === 'bookings' || (activeTab === 'messages' && selectedChatId === null)) 
            ? insets.top + 115 
            : (activeTab === 'messages' && selectedChatId !== null) 
            ? 0 
            : insets.top + 70 
        }
      ]}>
        {activeTab === 'home' && (
          <View style={styles.headerContent}>
            {/* Hamburger Menu */}
            <TouchableOpacity style={styles.headerIconButton} onPress={() => setCustomerDrawerVisible(true)}>
              <Ionicons name="menu-outline" size={26} color="#FFF" />
            </TouchableOpacity>

            {/* Logo Title Center */}
            <View style={styles.logoContainer}>
              <View style={styles.logoTextRow}>
                <Text style={styles.logoW}>W</Text>
                <Text style={styles.logoText}>WorkMatch</Text>
              </View>
              <Text style={styles.logoSubtitle}>Right Worker. Right Time.</Text>
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={() => setSettingsModalVisible(true)}>
                <Ionicons name="settings-outline" size={22} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.headerIconButton} 
                onPress={() => setCustomerNotifModalVisible(true)}
              >
                <Ionicons name="notifications-outline" size={24} color="#FFF" />
                {customerNotificationsList.some(n => !n.read && !n.is_read) && (
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>
                      {customerNotificationsList.filter(n => !n.read && !n.is_read).length}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'messages' && selectedChatId === null && (
          <View style={styles.bookingsHeaderContent}>
            <View style={styles.bookingsHeaderTopRow}>
              <View>
                <Text style={styles.bookingsHeaderTitle}>Messages</Text>
                <Text style={styles.bookingsHeaderSubtitle}>Chat with workers and support</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <TouchableOpacity onPress={() => Alert.alert("Search Chats", "Search functionality triggered")}>
                  <Ionicons name="search" size={20} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert("Options", "Message options triggered")}>
                  <Ionicons name="ellipsis-vertical" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Messages Sub-Tabs */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookingsSubTabsScroll}
            >
              {[
                { filter: 'all', label: 'All', icon: 'chatbubbles-outline' },
                { filter: 'bookings', label: 'Bookings', icon: 'calendar-outline' },
                { filter: 'support', label: 'Support', icon: 'headset-outline' },
                { filter: 'offers', label: 'Offers', icon: 'pricetag-outline' }
              ].map(tab => (
                <TouchableOpacity 
                  key={tab.filter}
                  style={[styles.subTabButton, activeMessageFilter === tab.filter && styles.subTabActiveButton]}
                  onPress={() => setActiveMessageFilter(tab.filter)}
                >
                  <Ionicons 
                    name={tab.icon as any} 
                    size={14} 
                    color={activeMessageFilter === tab.filter ? '#008B94' : '#FFF'} 
                    style={{ marginRight: 6 }} 
                  />
                  <Text style={[styles.subTabText, activeMessageFilter === tab.filter && styles.subTabActiveText]}>{tab.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {activeTab === 'profile' && (
          <View style={styles.headerContent}>
            <View>
              <Text style={[styles.bookingsHeaderTitle, { fontSize: 18 }]}>Profile</Text>
              <Text style={[styles.bookingsHeaderSubtitle, { fontSize: 10 }]}>Manage your account and preferences</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={() => setSettingsModalVisible(true)}>
                <Ionicons name="settings-outline" size={22} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerIconButton} onPress={() => setCustomerNotifModalVisible(true)}>
                <Ionicons name="notifications-outline" size={22} color="#FFF" />
                {customerNotificationsList.some(n => !n.read) && (
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>{customerNotificationsList.filter(n => !n.read).length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'bookings' && (
          <View style={styles.bookingsHeaderContent}>
            <View style={styles.bookingsHeaderTopRow}>
              <View>
                <Text style={styles.bookingsHeaderTitle}>My Bookings</Text>
                <Text style={styles.bookingsHeaderSubtitle}>Track and manage all your bookings</Text>
              </View>
              {/* Notifications Bell */}
              <TouchableOpacity style={styles.headerIconButton} onPress={() => setCustomerNotifModalVisible(true)}>
                <Ionicons name="notifications-outline" size={24} color="#FFF" />
                {customerNotificationsList.some(n => !n.read) && (
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>{customerNotificationsList.filter(n => !n.read).length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
            
            {/* Bookings Sub-Tabs */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookingsSubTabsScroll}
            >
              <TouchableOpacity 
                style={[styles.subTabButton, selectedBookingTab === 'all' && styles.subTabActiveButton]}
                onPress={() => setSelectedBookingTab('all')}
              >
                <Ionicons 
                  name="list" 
                  size={14} 
                  color={selectedBookingTab === 'all' ? '#008B94' : '#FFF'} 
                  style={{ marginRight: 6 }} 
                />
                <Text style={[styles.subTabText, selectedBookingTab === 'all' && styles.subTabActiveText]}>All Bookings</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.subTabButton, selectedBookingTab === 'upcoming' && styles.subTabActiveButton]}
                onPress={() => setSelectedBookingTab('upcoming')}
              >
                <Ionicons 
                  name="calendar-outline" 
                  size={14} 
                  color={selectedBookingTab === 'upcoming' ? '#008B94' : '#FFF'} 
                  style={{ marginRight: 6 }} 
                />
                <Text style={[styles.subTabText, selectedBookingTab === 'upcoming' && styles.subTabActiveText]}>Upcoming</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.subTabButton, selectedBookingTab === 'completed' && styles.subTabActiveButton]}
                onPress={() => setSelectedBookingTab('completed')}
              >
                <Ionicons 
                  name="checkmark-circle-outline" 
                  size={14} 
                  color={selectedBookingTab === 'completed' ? '#008B94' : '#FFF'} 
                  style={{ marginRight: 6 }} 
                />
                <Text style={[styles.subTabText, selectedBookingTab === 'completed' && styles.subTabActiveText]}>Completed</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.subTabButton, selectedBookingTab === 'cancelled' && styles.subTabActiveButton]}
                onPress={() => setSelectedBookingTab('cancelled')}
              >
                <Ionicons 
                  name="close-circle-outline" 
                  size={14} 
                  color={selectedBookingTab === 'cancelled' ? '#008B94' : '#FFF'} 
                  style={{ marginRight: 6 }} 
                />
                <Text style={[styles.subTabText, selectedBookingTab === 'cancelled' && styles.subTabActiveText]}>Cancelled</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}

        {activeTab === 'book' && (
          <View style={styles.bookingsHeaderContent}>
            <View style={styles.bookingsHeaderTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => setActiveTab('home')} style={{ marginRight: 12 }}>
                  <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <View>
                  <Text style={styles.bookingsHeaderTitle}>Book Service</Text>
                  <Text style={styles.bookingsHeaderSubtitle}>Book trusted workers for your needs</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.bookHeaderLoc} onPress={() => setLocationModalVisible(true)}>
                <Ionicons name="location-sharp" size={14} color="#00CBD6" style={{ marginRight: 4 }} />
                <Text style={styles.bookHeaderLocText}>Chennai</Text>
                <Ionicons name="chevron-down" size={10} color="#FFF" style={{ marginLeft: 2 }} />
              </TouchableOpacity>
            </View>

            {/* Search Box inside header */}
            <View style={styles.bookHeaderSearchBox}>
              <Ionicons name="search-outline" size={18} color="#888" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.bookHeaderSearchInput}
                placeholder="Search for a service (e.g., Plumber, Electrician)"
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity style={styles.bookHeaderSearchBtn} onPress={() => {
                if (searchQuery !== '') {
                  const matched = CATEGORIES.find(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
                  if (matched) setSelectedService(matched.name);
                }
              }}>
                <Ionicons name="search" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Render active screen tab */}
      <View style={styles.screenBody}>
        {activeTab === 'home' && renderHomeContent()}
        {activeTab === 'bookings' && renderBookingsContent()}
        {activeTab === 'book' && renderBookServiceContent()}
        {activeTab === 'messages' && renderMessagesContent()}
        {activeTab === 'profile' && renderProfileContent()}
      </View>

      {/* Bottom Navigation Tab Bar */}
      {(selectedChatId === null || activeTab !== 'messages') && (
        <View style={[styles.tabBarContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 10 }]}>
          {/* Underline indicators inside tab items */}
          <TouchableOpacity 
            style={styles.tabBarItem} 
            onPress={() => setActiveTab('home')}
          >
            <View style={activeTab === 'home' ? styles.activeIndicator : styles.inactiveIndicator} />
            <Ionicons 
              name={activeTab === 'home' ? "home" : "home-outline"} 
              size={24} 
              color={activeTab === 'home' ? "#008B94" : "#666"} 
            />
            <Text style={[styles.tabBarLabel, activeTab === 'home' && styles.activeTabBarLabel]}>
              Home
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tabBarItem} 
            onPress={() => setActiveTab('bookings')}
          >
            <View style={activeTab === 'bookings' ? styles.activeIndicator : styles.inactiveIndicator} />
            <Ionicons 
              name={activeTab === 'bookings' ? "calendar" : "calendar-outline"} 
              size={24} 
              color={activeTab === 'bookings' ? "#008B94" : "#666"} 
            />
            <Text style={[styles.tabBarLabel, activeTab === 'bookings' && styles.activeTabBarLabel]}>
              Bookings
            </Text>
          </TouchableOpacity>

          {/* Floating Center Button */}
          <View style={styles.floatingButtonWrapper}>
            <TouchableOpacity 
              style={[styles.floatingButton, activeTab === 'book' && { backgroundColor: '#008B94', borderColor: '#EBFBFA' }]}
              onPress={() => setActiveTab('book')}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={32} color="#FFF" />
            </TouchableOpacity>
            <Text style={[styles.tabBarLabel, activeTab === 'book' && styles.activeTabBarLabel, { marginTop: 4 }]}>
              Book Service
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.tabBarItem} 
            onPress={() => setActiveTab('messages')}
          >
            <View style={activeTab === 'messages' ? styles.activeIndicator : styles.inactiveIndicator} />
            <Ionicons 
              name={activeTab === 'messages' ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} 
              size={24} 
              color={activeTab === 'messages' ? "#008B94" : "#666"} 
            />
            <Text style={[styles.tabBarLabel, activeTab === 'messages' && styles.activeTabBarLabel]}>
              Messages
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tabBarItem} 
            onPress={() => setActiveTab('profile')}
          >
            <View style={activeTab === 'profile' ? styles.activeIndicator : styles.inactiveIndicator} />
            <Ionicons 
              name={activeTab === 'profile' ? "person" : "person-outline"} 
              size={24} 
              color={activeTab === 'profile' ? "#008B94" : "#666"} 
            />
            <Text style={[styles.tabBarLabel, activeTab === 'profile' && styles.activeTabBarLabel]}>
              Profile
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Booking Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={bookingSuccessVisible}
        onRequestClose={() => setBookingSuccessVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bookingModalContent}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark-sharp" size={40} color="#FFF" />
            </View>
            <Text style={styles.modalTitle}>
              {postedJobDetail?.isCustom ? 'Job Requirement Posted!' : 'Booking Confirmed!'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {postedJobDetail?.isCustom
                ? 'Your custom job request has been successfully posted. Verified experts in your area are being notified.'
                : `You have successfully requested ${postedJobDetail?.workerName || 'an expert'} for ${postedJobDetail?.service}.`}
            </Text>
            
            <View style={styles.bookingDetailsBox}>
              <Text style={styles.detailLabel}>Job ID: <Text style={styles.detailValue}>{postedJobDetail?.bookingId || '#WM12399'}</Text></Text>
              <Text style={styles.detailLabel}>Service / Job: <Text style={styles.detailValue}>{postedJobDetail?.service || 'Service Request'}</Text></Text>
              <Text style={styles.detailLabel}>Budget / Price: <Text style={styles.detailValue}>{postedJobDetail?.price || '₹649'}</Text></Text>
              <Text style={styles.detailLabel}>Scheduled: <Text style={styles.detailValue}>{postedJobDetail?.date} ({postedJobDetail?.time})</Text></Text>
              <Text style={styles.detailLabel}>Location: <Text style={styles.detailValue}>{postedJobDetail?.address}</Text></Text>
            </View>

            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => {
                setBookingSuccessVisible(false);
                setActiveTab('bookings');
              }}
            >
              <Text style={styles.modalCloseButtonText}>Go to My Bookings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Location Picker Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={locationModalVisible}
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Location</Text>
              <TouchableOpacity onPress={() => setLocationModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.locationOptionList}>
              {['Chennai, Tamil Nadu', 'Adyar, Chennai', 'Velachery, Chennai', 'Nungambakkam, Chennai'].map((loc) => (
                <TouchableOpacity 
                  key={loc} 
                  style={styles.locationOption}
                  onPress={() => {
                    setSelectedLocation(loc);
                    setLocationModalVisible(false);
                  }}
                >
                  <Ionicons name="location-outline" size={20} color="#008B94" />
                  <Text style={[styles.locationOptionText, selectedLocation === loc && styles.selectedOptionText]}>
                    {loc}
                  </Text>
                  {selectedLocation === loc && (
                    <Ionicons name="checkmark" size={20} color="#008B94" style={{ marginLeft: 'auto' }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Emergency Help Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={emergencyModalVisible}
        onRequestClose={() => setEmergencyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>🚨 Emergency Services</Text>
              <TouchableOpacity onPress={() => setEmergencyModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.emergencyDescText}>
              Need urgent help right now? Call our emergency line or request an instant dispatch technician (arrives in &lt;15 mins).
            </Text>

            <TouchableOpacity 
              style={[styles.emergencyCallButton, { backgroundColor: '#FF6B6B' }]}
              onPress={() => {
                Alert.alert("Emergency Calling", "Dialing WorkMatch Emergency Help Desk...");
                setEmergencyModalVisible(false);
              }}
            >
              <Ionicons name="call" size={20} color="#FFF" style={{ marginRight: 10 }} />
              <Text style={styles.emergencyCallText}>Call Urgent Dispatch Desk</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.emergencyCallButton, { backgroundColor: '#008B94', marginTop: 12 }]}
              onPress={() => {
                Alert.alert("Booked", "Emergency plumber has been dispatched to your current location!");
                setEmergencyModalVisible(false);
              }}
            >
              <Ionicons name="flash-sharp" size={20} color="#FFF" style={{ marginRight: 10 }} />
              <Text style={styles.emergencyCallText}>Request Immediate Dispatch (Teal Squad)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Book Service Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={bookServiceModalVisible}
        onRequestClose={() => setBookServiceModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Request New Service</Text>
              <TouchableOpacity onPress={() => setBookServiceModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.emergencyDescText}>
              Select the service you wish to book right now. We will find the best match available in {selectedLocation}.
            </Text>

            <ScrollView contentContainerStyle={styles.serviceSelectorGrid}>
              {CATEGORIES.slice(0, 6).map((cat) => (
                <TouchableOpacity 
                  key={cat.id}
                  style={styles.serviceGridItem}
                  onPress={() => {
                    setBookServiceModalVisible(false);
                    Alert.alert(
                      "Service Requested", 
                      `Searching for the nearest verified ${cat.name} in ${selectedLocation}...`,
                      [
                        { 
                          text: "Find Match", 
                          onPress: () => {
                            // Find matching database worker
                            const match = workersList.find(w => w.category.toLowerCase().includes(cat.name.split(' ')[0].toLowerCase())) || null;
                            if (match) {
                              handleBookNow(match);
                            } else {
                              setSelectedService(cat.name);
                              setActiveTab('book');
                            }
                          } 
                        },
                        { text: "Cancel", style: "cancel" }
                      ]
                    );
                  }}
                >
                  <View style={styles.categoryIconCircle}>
                    <MaterialCommunityIcons name={cat.icon as any} size={24} color="#008B94" />
                  </View>
                  <Text style={styles.serviceGridLabel}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={rescheduleModalVisible}
        onRequestClose={() => setRescheduleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bookingModalContent}>
            <View style={[styles.successIconCircle, { backgroundColor: '#008B94' }]}>
              <Ionicons name="calendar" size={36} color="#FFF" />
            </View>
            <Text style={styles.modalTitle}>Reschedule Booking</Text>
            <Text style={styles.modalSubtitle}>
              Please select a new date and time for your booking.
            </Text>
            
            <View style={{ width: '100%', gap: 12, marginBottom: 20 }}>
              <View>
                <Text style={styles.rescheduleLabel}>New Date:</Text>
                <TextInput
                  style={styles.rescheduleInput}
                  value={rescheduleDate}
                  onChangeText={setRescheduleDate}
                  placeholder="e.g. 15 May 2024"
                />
              </View>
              <View>
                <Text style={styles.rescheduleLabel}>New Time:</Text>
                <TextInput
                  style={styles.rescheduleInput}
                  value={rescheduleTime}
                  onChangeText={setRescheduleTime}
                  placeholder="e.g. 11:30 AM"
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
              <TouchableOpacity 
                style={[styles.modalCloseButton, { backgroundColor: '#CCC', flex: 1 }]}
                onPress={() => setRescheduleModalVisible(false)}
              >
                <Text style={[styles.modalCloseButtonText, { color: '#333' }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalCloseButton, { flex: 2 }]}
                onPress={async () => {
                  const bookingObj = bookings.find(b => b.id === reschedulingId);
                  const apiId = bookingObj?.apiId;
                  
                  // Format Date to YYYY-MM-DD
                  let formattedDate = rescheduleDate;
                  try {
                    if (rescheduleDate.toLowerCase().includes('today')) {
                      const d = new Date();
                      formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    } else if (rescheduleDate.toLowerCase().includes('tomorrow')) {
                      const d = new Date();
                      d.setDate(d.getDate() + 1);
                      formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    } else {
                      const parsed = Date.parse(rescheduleDate);
                      if (!isNaN(parsed)) {
                        const d = new Date(parsed);
                        formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                      }
                    }
                  } catch (e) {}

                  // Update Django Backend Database in real time
                  if (isDjangoOnline() && apiId) {
                    try {
                      await apiService.updateBooking(apiId, {
                        date: formattedDate,
                        time_slot: rescheduleTime
                      });
                      console.log('[API] Booking rescheduled on Django backend database');
                    } catch (err) {
                      console.log('[API] Failed to reschedule booking on backend:', err);
                    }
                  }

                  // Update local state
                  setBookings(bookings.map(b => {
                    if (b.id === reschedulingId) {
                      return { ...b, date: rescheduleDate, time: rescheduleTime };
                    }
                    return b;
                  }));
                  setRescheduleModalVisible(false);
                  Alert.alert("Success", "Your booking has been successfully rescheduled!");
                }}
              >
                <Text style={styles.modalCloseButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Booking Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={detailsModalVisible}
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Booking Details</Text>
              <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.bookingCardIconCircle}>
                  <MaterialCommunityIcons name={selectedBookingDetail?.icon} size={28} color="#008B94" />
                </View>
                <View>
                  <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#333' }}>{selectedBookingDetail?.service}</Text>
                  <Text style={{ fontSize: 12, color: '#888' }}>ID: {selectedBookingDetail?.bookingId}</Text>
                </View>
              </View>

              <View style={styles.bookingDetailsBox}>
                <Text style={styles.detailLabel}>Status: <Text style={[styles.detailValue, { color: '#008B94' }]}>{selectedBookingDetail?.status.toUpperCase()}</Text></Text>
                <Text style={styles.detailLabel}>Price: <Text style={styles.detailValue}>{selectedBookingDetail?.price} ({selectedBookingDetail?.paymentType})</Text></Text>
                <Text style={styles.detailLabel}>Scheduled Date: <Text style={styles.detailValue}>{selectedBookingDetail?.date}</Text></Text>
                <Text style={styles.detailLabel}>Scheduled Time: <Text style={styles.detailValue}>{selectedBookingDetail?.time}</Text></Text>
                
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, backgroundColor: '#F0F9FF', padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#BAE6FD' }}
                  onPress={() => openGoogleMaps(selectedBookingDetail?.address)}
                >
                  <Ionicons name="location" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, color: '#0369A1', fontWeight: 'bold' }}>SERVICE LOCATION (TAP FOR NAV)</Text>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: '#0F172A' }}>{selectedBookingDetail?.address}</Text>
                  </View>
                  <View style={{ backgroundColor: '#0284C7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="navigate-sharp" size={10} color="#FFF" style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 9.5, fontWeight: '800', color: '#FFF' }}>Maps</Text>
                  </View>
                </TouchableOpacity>
              </View>


              <Text style={{ fontWeight: 'bold', fontSize: 14, color: '#333' }}>Assigned Worker</Text>
              
              {selectedBookingDetail?.worker ? (
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F8F9FA', padding: 12, borderRadius: 10 }}>
                    <Image source={selectedBookingDetail?.workerImage} style={{ width: 50, height: 50, borderRadius: 25 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 14, color: '#333' }}>{selectedBookingDetail?.workerName}</Text>
                      <Text style={{ fontSize: 11, color: '#666' }}>{selectedBookingDetail?.workerRole}  •  {selectedBookingDetail?.workerExp}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Ionicons name="star" size={12} color="#FFD700" style={{ marginRight: 2 }} />
                        <Text style={{ fontSize: 11, color: '#333', fontWeight: 'bold' }}>{selectedBookingDetail?.workerRating}</Text>
                      </View>
                    </View>
                  </View>

                  {selectedBookingDetail?.workerPhone ? (
                    <TouchableOpacity
                      style={{
                        backgroundColor: '#008B94',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingVertical: 11,
                        borderRadius: 10,
                        gap: 8,
                        elevation: 1,
                      }}
                      onPress={() => {
                        const cleanPhone = selectedBookingDetail.workerPhone.replace(/[^\d+]/g, '');
                        Linking.openURL(`tel:${cleanPhone}`).catch(() => {});
                      }}
                    >
                      <Ionicons name="call" size={15} color="#FFF" />
                      <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>
                        Call Worker ({selectedBookingDetail.workerPhone})
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF9E6', borderColor: '#FFEBAA', borderWidth: 1, padding: 14, borderRadius: 12 }}>
                  <Ionicons name="time" size={20} color="#D97706" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#B45309' }}>Waiting for Acceptance</Text>
                    <Text style={{ fontSize: 11, color: '#D97706', marginTop: 2 }}>
                      Technicians in your area are reviewing your job request. You'll see their details here as soon as they accept.
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* All Categories Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={allCategoriesModalVisible}
        onRequestClose={() => setAllCategoriesModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>All Service Categories</Text>
              <TouchableOpacity onPress={() => setAllCategoriesModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.serviceSelectorGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity 
                  key={cat.id}
                  style={styles.serviceGridItem}
                  onPress={() => {
                    setSelectedService(cat.name);
                    const est = cat.name === 'Electrician' ? '799' : cat.name === 'AC Repair' ? '549' : cat.name === 'Wall Painting' ? '1299' : '649';
                    setBookingBudget(est);
                    setAllCategoriesModalVisible(false);
                  }}
                >
                  <View style={styles.categoryIconCircle}>
                    <MaterialCommunityIcons name={cat.icon as any} size={24} color="#008B94" />
                  </View>
                  <Text style={styles.serviceGridLabel}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Booking Confirmation & Summary Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>📋 Review & Confirm Booking</Text>
              <TouchableOpacity onPress={() => setConfirmModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 20 }}>
              {/* Service Details Card */}
              <View style={styles.confirmServiceCard}>
                <View style={styles.scheduleIconBox}>
                  <MaterialCommunityIcons 
                    name={
                      (selectedService || customJobTitle || '').toLowerCase().includes('plumb') ? 'water-pump' :
                      (selectedService || customJobTitle || '').toLowerCase().includes('electr') ? 'lightning-bolt' :
                      (selectedService || customJobTitle || '').toLowerCase().includes('ac') ? 'air-conditioner' : 'wrench'
                    } 
                    size={22} 
                    color="#008B94" 
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#111' }}>
                    {bookingMode === 'custom' ? (customJobTitle || selectedService || 'Custom Service') : (selectedService || 'Electrician')}
                  </Text>
                  <Text style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                    Category: {selectedService || 'Home Service'}
                  </Text>
                </View>
              </View>

              {/* Schedule Info */}
              <View style={styles.confirmInfoRow}>
                <Ionicons name="calendar-outline" size={18} color="#008B94" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: '#777' }}>Scheduled Date & Time</Text>
                  <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#333', marginTop: 1 }}>
                    {bookingDate === 'Select Date' ? 'Today (Instant Dispatch)' : bookingDate} • {bookingTime === 'Select Time' ? '05:00 PM - 07:00 PM' : bookingTime}
                  </Text>
                </View>
              </View>

              {/* Location Info */}
              <View style={styles.confirmInfoRow}>
                <Ionicons name="location-outline" size={18} color="#008B94" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: '#777' }}>Service Location</Text>
                  <Text style={{ fontSize: 12.5, fontWeight: '500', color: '#333', marginTop: 1 }}>
                    {bookingAddress || '2nd Floor, 35, Anna Nagar, Chennai - 600040'}
                  </Text>
                </View>
              </View>

              {/* Additional Details */}
              {additionalDetails ? (
                <View style={styles.confirmInfoRow}>
                  <Ionicons name="document-text-outline" size={18} color="#008B94" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, color: '#777' }}>Instructions / Notes</Text>
                    <Text style={{ fontSize: 12, color: '#444', marginTop: 1 }}>{additionalDetails}</Text>
                  </View>
                </View>
              ) : null}

              {/* Payment Mode Selector */}
              <View style={{ marginTop: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>Payment Options</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity 
                    style={[styles.paymentMethodBtn, paymentMethod === 'online' && styles.paymentMethodBtnActive]}
                    onPress={() => setPaymentMethod('online')}
                  >
                    <Ionicons name="card-outline" size={16} color={paymentMethod === 'online' ? '#008B94' : '#666'} style={{ marginRight: 6 }} />
                    <Text style={[styles.paymentMethodText, paymentMethod === 'online' && styles.paymentMethodTextActive]}>Pay Online (UPI/Card)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.paymentMethodBtn, paymentMethod === 'cash' && styles.paymentMethodBtnActive]}
                    onPress={() => setPaymentMethod('cash')}
                  >
                    <Ionicons name="cash-outline" size={16} color={paymentMethod === 'cash' ? '#008B94' : '#666'} style={{ marginRight: 6 }} />
                    <Text style={[styles.paymentMethodText, paymentMethod === 'cash' && styles.paymentMethodTextActive]}>Cash after Service</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Pricing Breakdown */}
              <View style={styles.priceBreakdownBox}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Estimated Service Charge</Text>
                  <Text style={styles.priceVal}>₹{bookingBudget || '649'}</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Inspection & Convenience Fee</Text>
                  <Text style={styles.priceVal}>₹49</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={[styles.priceLabel, { color: '#2E7D32' }]}>WorkMatch Discount</Text>
                  <Text style={[styles.priceVal, { color: '#2E7D32' }]}>-₹49</Text>
                </View>
                <View style={styles.priceDivider} />
                <View style={styles.priceRow}>
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#111' }}>Total Amount</Text>
                  <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#008B94' }}>₹{bookingBudget || '649'}</Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity 
                  style={[styles.modalCloseButton, { backgroundColor: '#F0F4F8', flex: 1 }]}
                  onPress={() => setConfirmModalVisible(false)}
                >
                  <Text style={[styles.modalCloseButtonText, { color: '#555' }]}>Edit Details</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.modalCloseButton, { flex: 2, backgroundColor: '#008B94' }]}
                  onPress={handleFinalBookingSubmit}
                  disabled={isSubmittingBooking}
                >
                  {isSubmittingBooking ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginRight: 6 }} />
                      <Text style={styles.modalCloseButtonText}>Confirm & Book Now</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={datePickerVisible}
        onRequestClose={() => setDatePickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Arrival Date</Text>
              <TouchableOpacity onPress={() => setDatePickerVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.locationOptionList}>
              {['Today (Instant Dispatch)', 'Tomorrow', 'In 2 Days', 'In 3 Days', 'This Weekend'].map((d) => (
                <TouchableOpacity 
                  key={d} 
                  style={styles.locationOption}
                  onPress={() => {
                    setBookingDate(d);
                    setDatePickerVisible(false);
                  }}
                >
                  <Ionicons name="calendar-outline" size={20} color="#008B94" />
                  <Text style={[styles.locationOptionText, bookingDate === d && styles.selectedOptionText]}>
                    {d}
                  </Text>
                  {bookingDate === d && (
                    <Ionicons name="checkmark" size={20} color="#008B94" style={{ marginLeft: 'auto' }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ marginTop: 15, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#EEE' }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 6 }}>Or enter custom date:</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TextInput 
                  style={[styles.rescheduleInput, { flex: 1 }]}
                  placeholder="e.g. 25 July 2026"
                  placeholderTextColor="#999"
                  value={customDateInput}
                  onChangeText={setCustomDateInput}
                />
                <TouchableOpacity 
                  style={{ backgroundColor: '#008B94', paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center' }}
                  onPress={() => {
                    if (customDateInput.trim()) {
                      setBookingDate(customDateInput.trim());
                      setCustomDateInput('');
                      setDatePickerVisible(false);
                    }
                  }}
                >
                  <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>Set</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={timePickerVisible}
        onRequestClose={() => setTimePickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Time Slot</Text>
              <TouchableOpacity onPress={() => setTimePickerVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.locationOptionList}>
              {[
                '⚡ Immediate / Urgent (Within 1 Hour)',
                '09:00 AM - 11:00 AM (Morning)',
                '11:00 AM - 01:00 PM (Noon)',
                '02:00 PM - 04:00 PM (Afternoon)',
                '05:00 PM - 07:00 PM (Evening)',
                '07:00 PM - 09:00 PM (Night)'
              ].map((t) => (
                <TouchableOpacity 
                  key={t} 
                  style={styles.locationOption}
                  onPress={() => {
                    setBookingTime(t);
                    setTimePickerVisible(false);
                  }}
                >
                  <Ionicons name={t.includes('Immediate') ? "flash" : "time-outline"} size={20} color="#008B94" />
                  <Text style={[styles.locationOptionText, bookingTime === t && styles.selectedOptionText]}>
                    {t}
                  </Text>
                  {bookingTime === t && (
                    <Ionicons name="checkmark" size={20} color="#008B94" style={{ marginLeft: 'auto' }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Address Input Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addressInputVisible}
        onRequestClose={() => setAddressInputVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bookingModalContent}>
            <Text style={styles.modalTitle}>Enter Service Address</Text>
            <Text style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>Provide full address for technician dispatch</Text>
            
            <TextInput
              style={[styles.rescheduleInput, { height: 85, width: '100%', textAlignVertical: 'top', padding: 10 }]}
              multiline
              numberOfLines={3}
              placeholder="Door / Flat No., Building Name, Street, Landmark, Area..."
              placeholderTextColor="#999"
              value={bookingAddress}
              onChangeText={setBookingAddress}
            />

            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#444', marginTop: 12, marginBottom: 6 }}>Quick Address Presets:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, width: '100%' }}>
              {[
                '2nd Floor, 35, Anna Nagar, Chennai - 600040',
                'Flat 4B, Lotus Apartments, Velachery, Chennai',
                'No 12, Main Road, Adyar, Chennai - 600020'
              ].map((preset) => (
                <TouchableOpacity 
                  key={preset}
                  style={{ backgroundColor: '#E6F6F6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, width: '100%' }}
                  onPress={() => setBookingAddress(preset)}
                >
                  <Text style={{ fontSize: 11, color: '#008B94', fontWeight: '500' }}>📍 {preset}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.modalCloseButton, { marginTop: 18 }]}
              onPress={() => setAddressInputVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>Save Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Details Input Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={detailsInputVisible}
        onRequestClose={() => setDetailsInputVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bookingModalContent}>
            <Text style={styles.modalTitle}>Describe Job Requirements</Text>
            <Text style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>Help our expert understand what needs fixing</Text>
            
            <TextInput
              style={[styles.rescheduleInput, { height: 90, width: '100%', textAlignVertical: 'top', padding: 10 }]}
              multiline
              numberOfLines={4}
              placeholder="Describe the issue, required tools/spares, or specific instructions..."
              placeholderTextColor="#999"
              value={additionalDetails}
              onChangeText={setAdditionalDetails}
            />

            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#444', marginTop: 12, marginBottom: 6 }}>Quick Tags:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {['Bring spare parts', 'Urgent inspection needed', 'Material included', 'Inspection & quotation first', 'Need GST Invoice'].map((tag) => (
                <TouchableOpacity 
                  key={tag}
                  style={{ backgroundColor: '#F0F4F8', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}
                  onPress={() => {
                    const text = additionalDetails ? `${additionalDetails}. ${tag}` : tag;
                    setAdditionalDetails(text);
                  }}
                >
                  <Text style={{ fontSize: 10, color: '#333' }}>+ {tag}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.modalCloseButton, { marginTop: 18 }]}
              onPress={() => setDetailsInputVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>Save Instructions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Customer Real-Time Toast Banner & Center Modals */}
      {renderCustomerToastBanner()}
      {renderCustomerNotifModal()}
      {renderSettingsModal()}
      {renderCustomerDrawerModal()}

      {/* Live GPS Worker Tracking & Geofencing Modal */}
      <LiveTrackingModal
        visible={liveTrackingModalVisible}
        onClose={() => setLiveTrackingModalVisible(false)}
        workerName={trackingWorkerInfo?.name || 'Suresh Kumar'}
        workerCategory={trackingWorkerInfo?.category || 'Electrician'}
        workerPhone={trackingWorkerInfo?.phone || '+91 98765 43210'}
        bookingId={trackingWorkerInfo?.bookingId || '#WM12345'}
        onOpenChat={() => {
          setSelectedChatId('c1');
          setActiveTab('messages');
        }}
      />

      {/* OTP Verification Modal */}
      <OtpVerificationModal
        visible={otpModalVisible}
        onClose={() => setOtpModalVisible(false)}
        bookingId={selectedBookingDetail?.bookingId || '#WM12345'}
        expectedPin={activeBookingPin}
        onVerifiedSuccess={() => {
          Alert.alert('Verified! ✅', 'Booking completed and payment released.');
        }}
      />

      {/* Wallet Modal */}
      <WalletModal
        visible={walletModalVisible}
        onClose={() => setWalletModalVisible(false)}
        balance={walletBalance}
        onAddMoney={(amount) => {
          const updated = walletBalance + amount;
          setWalletBalance(updated);
          userStorage.setWalletBalance(updated, currentUser?.email);
          if (isDjangoOnline()) {
            apiService.updateProfile({
              wallet_balance: updated
            } as any);
          }
        }}
        onApplyCoupon={(code) => {
          console.log(`Applied coupon ${code}`);
        }}
      />

      {/* Incoming Job Dispatch Modal */}
      <IncomingJobAlertModal
        visible={incomingJobModalVisible}
        onClose={() => setIncomingJobModalVisible(false)}
        onAcceptJob={() => {
          console.log('Worker accepted job');
        }}
        onDeclineJob={() => {
          console.log('Worker declined job');
        }}
      />

      {renderAllWorkersModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#01213F', // match status bar
  },
  headerContainer: {
    backgroundColor: '#01213F',
    borderBottomWidth: 0,
    zIndex: 10,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  headerContent: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoW: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00CBD6',
    marginRight: 4,
    fontStyle: 'italic',
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  logoSubtitle: {
    fontSize: 10,
    color: '#CCCCCC',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#008B94',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#01213F',
  },
  bellBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
  },
  screenBody: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingTop: 70,
    paddingBottom: 110,
  },
  heroWrapper: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#01213F',
  },
  heroGradient: {
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 40,
  },
  heroContent: {
    flexDirection: 'column',
    position: 'relative',
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    width: '100%',
  },
  heroIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroNotificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#EF4444',
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#01213F',
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  heroTextContainer: {
    flex: 1,
    paddingRight: 8,
    zIndex: 2,
  },
  helloText: {
    fontSize: 15,
    color: '#00CBD6',
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 27,
  },
  highlightText: {
    color: '#00CBD6',
  },
  badgesContainer: {
    marginTop: 10,
    gap: 5,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgeText: {
    fontSize: 11,
    color: '#E0E5EA',
  },
  mascotWrapper: {
    width: 115,
    height: 125,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotImage: {
    width: 115,
    height: 125,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 10,
    marginBottom: -10,
    zIndex: 5,
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  locIcon: {
    marginRight: 6,
  },
  locationText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEE',
    marginVertical: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 38,
    fontSize: 13,
    color: '#333',
    paddingRight: 8,
  },
  searchButton: {
    backgroundColor: '#008B94',
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteSection: {
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingTop: 35,
    paddingBottom: 20,
    flex: 1,
  },
  categoriesScroll: {
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 10,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 18,
    width: 72,
  },
  categoryIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E6F6F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#008B94',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryLabel: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '500',
    height: 32,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0E1726',
  },
  seeAllText: {
    fontSize: 12,
    color: '#008B94',
    fontWeight: '500',
  },
  popularWorkersScroll: {
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 10,
  },
  workerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    width: 145,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  workerImageWrapper: {
    width: '100%',
    height: 100,
    position: 'relative',
    backgroundColor: '#EAEAEA',
  },
  workerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 139, 148, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratingText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  workerInfo: {
    padding: 8,
  },
  workerName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  workerCategory: {
    fontSize: 10,
    color: '#888',
    marginTop: 1,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 3,
  },
  distanceText: {
    fontSize: 9,
    color: '#666',
  },
  bookNowButton: {
    backgroundColor: '#008B94',
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    marginBottom: 8,
    borderRadius: 6,
  },
  bookNowText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  emergencyBanner: {
    backgroundColor: '#01213F',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emergencyIconWrapper: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  emergencyTextWrapper: {
    flex: 1,
    paddingRight: 6,
  },
  emergencyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  emergencySubtitle: {
    fontSize: 10,
    color: '#D1D5DB',
    marginTop: 2,
    lineHeight: 14,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 2,
  },
  emergencyButtonText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
  },
  whyChooseSection: {
    marginTop: 28,
    paddingHorizontal: 16,
  },
  whyChooseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0E1726',
    textAlign: 'center',
    marginBottom: 16,
  },
  whyChooseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  whyChooseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    width: (width - 44) / 2,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  chooseIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  chooseCardTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  chooseCardDesc: {
    fontSize: 9,
    color: '#777',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 12,
  },
  tabContainer: {
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    backgroundColor: '#F8F9FA',
    paddingBottom: 120,
  },
  tabTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0E1726',
    marginBottom: 15,
  },
  emptyBookingsCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEE',
    marginVertical: 40,
  },
  emptyBookingsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyBookingsDesc: {
    fontSize: 12,
    color: '#777',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  emptyBookingsButton: {
    backgroundColor: '#008B94',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  emptyBookingsButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  chatItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#FFF',
    alignItems: 'center',
  },
  chatAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#CCC',
    marginRight: 12,
  },
  chatInfo: {
    flex: 1,
  },
  chatHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  chatTime: {
    fontSize: 10,
    color: '#999',
  },
  chatLastMessage: {
    fontSize: 12,
    color: '#666',
  },
  unreadBadge: {
    backgroundColor: '#008B94',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  unreadText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  profileAvatarWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#008B94',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileAvatarText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileEmail: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  profileOptionsList: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEE',
    paddingHorizontal: 16,
  },
  profileOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  profileOptionText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    marginLeft: 12,
    flex: 1,
  },
  profileOptionValue: {
    fontSize: 12,
    color: '#888',
    marginRight: 6,
  },
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAEAEA',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 65,
    alignItems: 'center',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 10,
  },
  tabBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: '50%',
    height: 3,
    backgroundColor: '#008B94',
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  inactiveIndicator: {
    display: 'none',
  },
  tabBarLabel: {
    fontSize: 9,
    color: '#666',
    marginTop: 2,
    fontWeight: '500',
  },
  activeTabBarLabel: {
    color: '#008B94',
    fontWeight: '700',
  },
  floatingButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: '100%',
    marginTop: -22,
    zIndex: 12,
  },
  floatingButton: {
    backgroundColor: '#008B94',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#008B94',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 200,
  },
  bookingModalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  successIconCircle: {
    backgroundColor: '#008B94',
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  bookingDetailsBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
    width: '100%',
    marginBottom: 20,
    gap: 6,
  },
  detailLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    color: '#333',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    backgroundColor: '#008B94',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  bottomSheetContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 100,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 12,
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  locationOptionList: {
    gap: 8,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  locationOptionText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
  },
  selectedOptionText: {
    color: '#008B94',
    fontWeight: 'bold',
  },
  emergencyDescText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 16,
  },
  emergencyCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
  },
  emergencyCallText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  serviceSelectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  serviceGridItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceGridLabel: {
    fontSize: 10,
    color: '#333',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },

  // Bookings Header & Tabs
  bookingsHeaderContent: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: '#01213F',
  },
  bookingsHeaderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 15,
  },
  bookingsHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  bookingsHeaderSubtitle: {
    fontSize: 11,
    color: '#BBB',
    marginTop: 2,
  },
  bookingsSubTabsScroll: {
    gap: 10,
    paddingBottom: 5,
  },
  subTabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#02386E',
    backgroundColor: '#011A34',
  },
  subTabActiveButton: {
    backgroundColor: '#008B94',
    borderColor: '#008B94',
  },
  subTabText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '500',
  },
  subTabActiveText: {
    color: '#FFF',
    fontWeight: 'bold',
  },

  // Search & Filter (Bookings Page)
  bookingsSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    zIndex: 1,
    position: 'absolute',
    top: 130 + 35, // account for safe area and bookings header height
    left: 0,
    right: 0,
    height: 60,
  },
  bookingsSearchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
    marginRight: 10,
  },
  bookingsSearchInput: {
    flex: 1,
    fontSize: 12,
    color: '#333',
    height: '100%',
  },
  bookingsFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#008B94',
    borderRadius: 8,
    height: 38,
    paddingHorizontal: 12,
  },
  bookingsFilterText: {
    color: '#008B94',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Bookings Cards
  bookingSectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#01213F',
    marginVertical: 12,
  },
  bookingCardItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EBF0F5',
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 2,
  },
  bookingCardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bookingCardIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#EBF8F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bookingCardMiddleInfo: {
    flex: 1,
    paddingRight: 6,
  },
  bookingCardServiceTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0E1726',
  },
  bookingCardIdText: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  bookingCardLocRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 6,
  },
  bookingCardLocText: {
    fontSize: 10.5,
    color: '#555',
    lineHeight: 14,
    flex: 1,
  },
  bookingCardDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  bookingCardDateText: {
    fontSize: 10.5,
    color: '#555',
    fontWeight: '500',
  },
  bookingCardRightCol: {
    alignItems: 'flex-end',
  },
  bookingStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: '#E6F4F5',
    marginBottom: 8,
  },
  statusCompletedBadge: {
    backgroundColor: '#E8F5E9',
  },
  statusCancelledBadge: {
    backgroundColor: '#FFEBEE',
  },
  bookingStatusText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#008B94',
  },
  statusCompletedText: {
    color: '#2E7D32',
  },
  statusCancelledText: {
    color: '#C62828',
  },
  bookingCardPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#008B94',
  },
  bookingCardPaymentType: {
    fontSize: 8,
    color: '#888',
    marginTop: 1,
  },
  completedStarsRow: {
    flexDirection: 'row',
    gap: 1,
    marginTop: 8,
  },
  cardInternalDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 10,
  },
  bookingCardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingCardWorkerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  bookingCardWorkerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    backgroundColor: '#DDD',
  },
  bookingCardWorkerInfo: {
    flex: 1,
  },
  bookingCardWorkerName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#333',
  },
  workerRatingLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  workerRatingNumber: {
    fontSize: 9,
    color: '#555',
    fontWeight: '500',
  },
  bookingCardWorkerRole: {
    fontSize: 8,
    color: '#888',
    marginTop: 1,
  },
  bookingCardActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  rescheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#008B94',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  rescheduleButtonText: {
    color: '#008B94',
    fontSize: 10,
    fontWeight: 'bold',
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#008B94',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  viewDetailsText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#008B94',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#FFF',
  },
  bookAgainText: {
    color: '#008B94',
    fontSize: 10,
    fontWeight: 'bold',
  },
  rescheduleLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 4,
  },
  rescheduleInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    fontSize: 12,
    color: '#333',
  },
  // Book Service Styles
  confirmServiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#EBF0F5',
    borderRadius: 10,
    padding: 12,
  },
  confirmInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderRadius: 10,
    padding: 12,
  },
  paymentMethodBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  paymentMethodBtnActive: {
    backgroundColor: '#E6F6F6',
    borderColor: '#008B94',
  },
  paymentMethodText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#666',
  },
  paymentMethodTextActive: {
    color: '#008B94',
    fontWeight: 'bold',
  },
  priceBreakdownBox: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
  priceLabel: {
    fontSize: 12,
    color: '#666',
  },
  priceVal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  priceDivider: {
    height: 1,
    backgroundColor: '#EAEAEA',
    marginVertical: 8,
  },
  bookingModeToggleBg: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
  },
  bookingModeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  bookingModeBtnActive: {
    backgroundColor: '#008B94',
    shadowColor: '#008B94',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  bookingModeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  bookingModeTextActive: {
    color: '#FFF',
  },
  customJobBox: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EBF0F5',
    borderRadius: 12,
    padding: 14,
  },
  inputLabelHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  customJobInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#333',
  },
  categoryChip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryChipActive: {
    backgroundColor: '#E6F6F6',
    borderColor: '#008B94',
  },
  categoryChipText: {
    fontSize: 11,
    color: '#555',
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: '#008B94',
    fontWeight: 'bold',
  },
  budgetChip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  budgetChipActive: {
    backgroundColor: '#008B94',
    borderColor: '#008B94',
  },
  budgetChipText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#555',
  },
  budgetChipTextActive: {
    color: '#FFF',
  },
  bookHeaderLoc: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  bookHeaderLocText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookHeaderSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    paddingLeft: 10,
    height: 38,
    marginTop: 5,
  },
  bookHeaderSearchInput: {
    flex: 1,
    fontSize: 12,
    color: '#333',
    height: '100%',
  },
  bookHeaderSearchBtn: {
    backgroundColor: '#008B94',
    width: 38,
    height: 38,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookPopularServicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 10,
  },
  bookServiceCard: {
    width: (width - 44) / 4,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EBF0F5',
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.01,
    shadowRadius: 3,
    elevation: 1,
  },
  bookServiceCardActive: {
    borderColor: '#008B94',
    backgroundColor: '#E6F6F6',
  },
  bookServiceCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  bookServiceCardText: {
    fontSize: 10,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  howItWorksGradient: {
    padding: 16,
    borderRadius: 0,
  },
  howItWorksTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00CBD6',
    marginBottom: 16,
  },
  howItWorksStepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'relative',
  },
  howItWorksStep: {
    width: (width - 64) / 4,
    alignItems: 'center',
  },
  howItWorksStepNumberCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    left: 4,
    top: 0,
  },
  howItWorksStepIcon: {
    marginBottom: 8,
  },
  howItWorksStepTitle: {
    color: '#FFF',
    fontSize: 9.5,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  howItWorksStepDesc: {
    color: '#D1D5DB',
    fontSize: 7.5,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 10,
  },
  scheduleSection: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  scheduleRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderRadius: 10,
    padding: 10,
  },
  scheduleIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6F6F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  scheduleLabelBox: {
    flex: 1,
  },
  scheduleRowTitle: {
    fontSize: 12.5,
    fontWeight: 'bold',
    color: '#333',
  },
  scheduleRowDesc: {
    fontSize: 10,
    color: '#777',
    marginTop: 1,
  },
  scheduleDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  scheduleDropdownText: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
  },
  addressLocationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    padding: 10,
    borderBottomWidth: 0,
  },
  locationTargetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F6F6',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  locationTargetText: {
    color: '#008B94',
    fontSize: 10,
    fontWeight: 'bold',
  },
  addressInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    padding: 12,
    height: 48,
  },
  addressInputPlaceholder: {
    fontSize: 11,
    color: '#BBB',
  },
  addressInputText: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
  },
  detailsRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderRadius: 10,
    padding: 10,
  },
  confirmBookingButton: {
    backgroundColor: '#008B94',
    borderRadius: 10,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#008B94',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  confirmBookingText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  // Profile Styles
  profileDarkCard: {
    backgroundColor: '#01213F',
    paddingHorizontal: 16,
    paddingBottom: 25,
    paddingTop: 15,
  },
  profileUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  profileAvatarImg: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  profileCameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#008B94',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#01213F',
  },
  profileUserInfoContainer: {
    flex: 1,
  },
  profileUserNameText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  profileVerifiedBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 203, 214, 0.15)',
    paddingVertical: 2.5,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  profileVerifiedBadgeText: {
    color: '#00CBD6',
    fontSize: 9,
    fontWeight: 'bold',
  },
  profileInfoDetailsColumn: {
    marginTop: 8,
    gap: 4,
  },
  profileInfoDetailItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfoDetailText: {
    color: '#D1D5DB',
    fontSize: 10.5,
  },
  profileWhiteOverlayContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -12,
    paddingTop: 15,
    paddingHorizontal: 16,
    flex: 1,
  },
  profileBlockHeaderTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#01213F',
    marginBottom: 10,
  },
  profileActivityGridBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F0F2F5',
    borderRadius: 12,
    paddingVertical: 12,
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1,
  },
  profileActivityColBox: {
    alignItems: 'center',
    flex: 1,
  },
  profileActivityCircleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F6F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  profileActivityColCountText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  profileActivityColLabelText: {
    fontSize: 10.5,
    color: '#333',
    fontWeight: '600',
    marginTop: 1,
  },
  profileActivityColSublabelText: {
    fontSize: 8.5,
    color: '#888',
    marginTop: 1,
  },
  profileActivityColDivider: {
    width: 1,
    backgroundColor: '#EEE',
    height: '70%',
    alignSelf: 'center',
  },
  referCardOuter: {
    backgroundColor: '#EBFBFA',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  referCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  referCardTitle: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: '#01213F',
  },
  referCardSub: {
    fontSize: 9.5,
    color: '#555',
    marginTop: 3,
    lineHeight: 13,
  },
  referCardBtn: {
    backgroundColor: '#008B94',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  referCardBtnText: {
    color: '#FFF',
    fontSize: 9.5,
    fontWeight: 'bold',
  },
  referGiftIllustration: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginHorizontal: 8,
  },
  referCodeLabel: {
    fontSize: 8.5,
    color: '#666',
    textAlign: 'center',
  },
  referCodeCopyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#008B94',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  referCodeText: {
    fontSize: 10.5,
    fontWeight: 'bold',
    color: '#01213F',
  },
  profileSettingsListBox: {
    gap: 10,
    marginBottom: 20,
  },
  profileSettingsRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F5F5F5',
    borderRadius: 10,
    padding: 10,
  },
  profileSettingsIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F6F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileSettingsRowTitle: {
    fontSize: 12.5,
    fontWeight: 'bold',
    color: '#333',
  },
  profileSettingsRowDesc: {
    fontSize: 9.5,
    color: '#777',
    marginTop: 1,
  },
  // Messages Styles
  chatCategoryText: {
    fontSize: 10,
    color: '#008B94',
    fontWeight: 'bold',
    marginTop: 1,
  },
  msgChatRoomContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  msgChatRoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingHorizontal: 16,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    zIndex: 10,
  },
  msgChatRoomHeaderAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginLeft: 8,
  },
  msgChatRoomHeaderTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  msgChatRoomHeaderSub: {
    fontSize: 10,
    color: '#00CBD6',
    fontWeight: '600',
  },
  msgChatRoomHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  msgActiveBookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EBF0F5',
    padding: 12,
    marginTop: 12,
  },
  msgActiveBookingIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6F6F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  msgActiveBookingInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  msgActiveBookingTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  msgActiveBookingId: {
    fontSize: 10,
    color: '#777',
    marginTop: 1,
  },
  msgActiveBookingDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  msgActiveBookingDateText: {
    fontSize: 9.5,
    color: '#555',
  },
  msgActiveBookingPrice: {
    fontSize: 12.5,
    fontWeight: 'bold',
    color: '#008B94',
  },
  msgDateDivider: {
    alignItems: 'center',
    marginVertical: 15,
  },
  msgDateDividerText: {
    fontSize: 10.5,
    color: '#999',
    fontWeight: '500',
    backgroundColor: '#F3F4F6',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  msgMessageRow: {
    flexDirection: 'row',
    marginVertical: 8,
    alignItems: 'flex-end',
  },
  msgMessageRowSender: {
    justifyContent: 'flex-end',
  },
  msgMessageAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
  },
  msgBubble: {
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    borderBottomLeftRadius: 2,
    padding: 10,
    alignSelf: 'flex-start',
  },
  msgBubbleSender: {
    backgroundColor: '#E6F6F6',
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 2,
    alignSelf: 'flex-end',
  },
  msgBubbleText: {
    fontSize: 12.5,
    color: '#333',
    lineHeight: 17,
  },
  msgBubbleTextSender: {
    color: '#333',
  },
  msgTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    paddingHorizontal: 4,
  },
  msgTimeRowSender: {
    justifyContent: 'flex-end',
  },
  msgTimeText: {
    fontSize: 8.5,
    color: '#999',
  },
  msgInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  msgInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    flex: 1,
    paddingHorizontal: 10,
    height: 38,
    marginRight: 10,
  },
  msgInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#333',
    height: '100%',
    paddingHorizontal: 6,
  },
  msgSendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#008B94',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Login Page Styles
  loginContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  loginHeaderGradient: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLogoContainer: {
    alignItems: 'center',
  },
  loginLogoIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#00CBD6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  loginLogoW: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  loginLogoText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  loginLogoSubtitle: {
    color: '#00CBD6',
    fontSize: 11,
    marginTop: 2,
  },
  loginFormScroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    backgroundColor: '#FFF',
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
  },
  loginWelcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#01213F',
  },
  loginWelcomeSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
    marginBottom: 20,
  },
  loginRoleToggleBox: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 4,
    marginBottom: 15,
  },
  loginRoleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  loginRoleTabActive: {
    backgroundColor: '#008B94',
  },
  loginRoleTabText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  loginRoleTabTextActive: {
    color: '#FFF',
  },
  loginApiErrorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  loginApiErrorText: {
    fontSize: 11,
    color: '#C62828',
    flex: 1,
  },
  loginFieldGroup: {
    marginBottom: 15,
  },
  loginFieldLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  loginInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: '#FAFAFA',
  },
  loginInputWrapperError: {
    borderColor: '#E53935',
    backgroundColor: '#FFEBEE',
  },
  loginInput: {
    flex: 1,
    fontSize: 13,
    color: '#333',
  },
  loginValidationErrorText: {
    fontSize: 10,
    color: '#E53935',
    marginTop: 4,
    marginLeft: 2,
  },
  loginSubmitBtn: {
    backgroundColor: '#008B94',
    borderRadius: 10,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#008B94',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  loginSubmitBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loginDemoHelpText: {
    fontSize: 10.5,
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 15,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
    gap: 6,
  },
  otpInputWrapper: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  otpInput: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#01213F',
    letterSpacing: 4,
    textAlign: 'center',
    width: '100%',
  },
  demoOtpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2F1',
    borderWidth: 1,
    borderColor: '#B2DFDB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  demoOtpText: {
    fontSize: 12,
    color: '#00796B',
  },
  gmailIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDE8E8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EA4335',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
});

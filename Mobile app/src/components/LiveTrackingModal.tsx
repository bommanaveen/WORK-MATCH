import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import {
  Coordinates,
  LiveLocationSimulator,
  TrackingState,
  formatDistance,
} from '../services/locationService';

const { width, height } = Dimensions.get('window');

interface LiveTrackingModalProps {
  visible: boolean;
  onClose: () => void;
  workerName: string;
  workerCategory: string;
  workerPhone?: string;
  bookingId?: string;
  onWorkerArrived?: () => void;
  onOpenChat?: () => void;
}

// Default initial coordinates for demonstration
const DEFAULT_CUSTOMER_LOC: Coordinates = { latitude: 12.9716, longitude: 77.5946 };
const DEFAULT_WORKER_START_LOC: Coordinates = { latitude: 12.9850, longitude: 77.6100 };

export const LiveTrackingModal: React.FC<LiveTrackingModalProps> = ({
  visible,
  onClose,
  workerName,
  workerCategory,
  workerPhone = '+91 98765 43210',
  bookingId = '#WM12345',
  onWorkerArrived,
  onOpenChat,
}) => {
  const [trackingState, setTrackingState] = useState<TrackingState | null>(null);
  const [simulator, setSimulator] = useState<LiveLocationSimulator | null>(null);
  const [arrivedConfirmed, setArrivedConfirmed] = useState(false);

  // Pulse animation for radar map marker
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      setArrivedConfirmed(false);

      // Initialize real-time location simulator
      const sim = new LiveLocationSimulator(
        DEFAULT_WORKER_START_LOC,
        DEFAULT_CUSTOMER_LOC,
        (newState) => {
          setTrackingState(newState);
        },
        25
      );

      sim.start(1200); // Step every 1.2s
      setSimulator(sim);

      // Radar pulsing effect loop
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.4,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      ).start();

      return () => {
        sim.stop();
      };
    }
  }, [visible]);

  if (!visible) return null;

  const handleFastForwardGeofence = () => {
    if (simulator) {
      simulator.jumpToGeofence();
    }
  };

  const handleMarkArrived = () => {
    if (!trackingState?.isWithinGeofence) {
      Alert.alert(
        'Geofence Lock',
        `Worker is currently ${trackingState?.distanceKmFormatted || 'further than 100m'} away. "Mark Arrived" can only be tapped when within 100 meters of customer home.`,
        [{ text: 'OK' }]
      );
      return;
    }

    setArrivedConfirmed(true);
    if (onWorkerArrived) {
      onWorkerArrived();
    }
    Alert.alert(
      'Service Starting! 🚀',
      `${workerName} has officially arrived at the location (within 100m geofence). The service is now ready to begin.`,
      [{ text: 'Great!', onPress: onClose }]
    );
  };

  // Compute map rendering positions (normalized percentages)
  const workerLoc = trackingState?.workerLocation || DEFAULT_WORKER_START_LOC;
  const customerLoc = trackingState?.customerLocation || DEFAULT_CUSTOMER_LOC;

  // Simple bounding box projection for dynamic visual map canvas
  const latDiff = DEFAULT_WORKER_START_LOC.latitude - DEFAULT_CUSTOMER_LOC.latitude;
  const lngDiff = DEFAULT_WORKER_START_LOC.longitude - DEFAULT_CUSTOMER_LOC.longitude;

  const workerY = 15 + Math.min(65, Math.max(0, ((workerLoc.latitude - customerLoc.latitude) / (latDiff || 1)) * 55));
  const workerX = 20 + Math.min(60, Math.max(0, ((workerLoc.longitude - customerLoc.longitude) / (lngDiff || 1)) * 55));

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Live Worker GPS</Text>
              <Text style={styles.headerSubtitle}>Booking {bookingId}</Text>
            </View>
            <TouchableOpacity style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE GPS</Text>
            </TouchableOpacity>
          </View>

          {/* Interactive Visual Map View */}
          <View style={styles.mapContainer}>
            {/* Grid styling to look like modern navigation map */}
            <View style={styles.mapGridBackground}>
              <View style={styles.gridLineHorizontal} />
              <View style={styles.gridLineHorizontal2} />
              <View style={styles.gridLineVertical} />
              <View style={styles.gridLineVertical2} />
              {/* Simulated Road network paths */}
              <View style={styles.roadDiagonal} />
            </View>

            {/* Geofence Translucent Ring (100m zone around Home) */}
            <View style={[styles.geofenceCircle, { top: '65%', left: '42%' }]}>
              <Text style={styles.geofenceLabel}>100m Geofence</Text>
            </View>

            {/* Customer Home Target Marker */}
            <View style={[styles.markerContainer, { top: '70%', left: '50%' }]}>
              <View style={styles.homeBadge}>
                <Ionicons name="home" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.markerLabelBubble}>
                <Text style={styles.markerLabelText}>Customer Home</Text>
              </View>
            </View>

            {/* Worker Live Moving Radar Marker */}
            <View style={[styles.markerContainer, { top: `${workerY}%`, left: `${workerX}%` }]}>
              <Animated.View
                style={[
                  styles.radarPulseRing,
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.4],
                      outputRange: [0.6, 0.1],
                    }),
                  },
                ]}
              />
              <View style={styles.workerBadge}>
                <MaterialCommunityIcons name="motorbike" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.workerLabelBubble}>
                <Text style={styles.workerLabelText}>{workerName}</Text>
                <Text style={styles.workerSubText}>{trackingState?.distanceKmFormatted || 'En route'}</Text>
              </View>
            </View>

            {/* Route Status Badge Overlay */}
            <View style={styles.mapStatusOverlay}>
              <Ionicons
                name={trackingState?.isWithinGeofence ? 'checkmark-circle' : 'navigate'}
                size={18}
                color={trackingState?.isWithinGeofence ? '#10B981' : '#3B82F6'}
              />
              <Text style={styles.mapStatusText}>
                {trackingState?.isWithinGeofence
                  ? 'Worker arrived inside 100m zone!'
                  : `Navigating to customer location...`}
              </Text>
            </View>
          </View>

          {/* Dynamic ETA & Distance Card */}
          <View style={styles.infoCard}>
            <View style={styles.etaRow}>
              <View>
                <Text style={styles.etaLabel}>ESTIMATED ARRIVAL</Text>
                <Text style={styles.etaValue}>{trackingState?.etaFormatted || '~8 mins'}</Text>
              </View>
              <View style={styles.distanceBadge}>
                <Ionicons name="location-sharp" size={16} color="#4F46E5" />
                <Text style={styles.distanceText}>{trackingState?.distanceKmFormatted || '1.2 km'}</Text>
              </View>
            </View>

            {/* Progress bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${trackingState?.progressPercentage || 15}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{trackingState?.progressPercentage || 15}% Trip Completed</Text>
            </View>

            {/* Quick Fast-Forward Demo Trigger */}
            <TouchableOpacity style={styles.demoTrigger} onPress={handleFastForwardGeofence}>
              <Ionicons name="flash" size={14} color="#6366F1" />
              <Text style={styles.demoTriggerText}>Simulate Worker entering 100m Geofence</Text>
            </TouchableOpacity>

            {/* Geofenced Action Button */}
            {trackingState?.isWithinGeofence ? (
              <TouchableOpacity onPress={handleMarkArrived} activeOpacity={0.85}>
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.arrivedButton}
                >
                  <Ionicons name="checkmark-circle-outline" size={22} color="#FFFFFF" />
                  <Text style={styles.arrivedButtonText}>
                    {arrivedConfirmed ? 'Worker Arrived (Confirmed)' : 'Worker Arrived — Start Job'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.lockedButton} onPress={handleMarkArrived} activeOpacity={0.9}>
                <View style={styles.lockedBanner}>
                  <Ionicons name="lock-closed" size={16} color="#EF4444" />
                  <Text style={styles.lockedText}>
                    Outside 100m Zone ({trackingState?.distanceKmFormatted || '1.2 km'} away)
                  </Text>
                </View>
                <Text style={styles.lockedSubtext}>
                  "Mark Arrived" unlocks automatically when worker reaches within 100 meters.
                </Text>
              </TouchableOpacity>
            )}

            {/* Quick Actions (Google Maps, Call & Chat) */}
            <TouchableOpacity
              style={[styles.actionBtnSecondary, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE', marginBottom: 10 }]}
              onPress={() => {
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('2nd Floor, 35, Anna Nagar, Chennai - 600040')}`;
                Linking.openURL(mapsUrl);
              }}
            >
              <Ionicons name="map-sharp" size={18} color="#4F46E5" />
              <Text style={[styles.actionBtnText, { color: '#4F46E5', fontWeight: '700' }]}>
                Open Customer Location in Google Maps 🗺️
              </Text>
            </TouchableOpacity>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.actionBtnSecondary}
                onPress={() => {
                  if (onOpenChat) {
                    onClose();
                    onOpenChat();
                  } else {
                    Alert.alert('Chat', `Opening chat with ${workerName}...`);
                  }
                }}
              >
                <Ionicons name="chatbubble-ellipses" size={18} color="#4F46E5" />
                <Text style={styles.actionBtnText}>Chat with Worker</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtnSecondary}
                onPress={() => {
                  if (workerPhone) {
                    const cleanPhone = workerPhone.replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
                      Alert.alert('Calling Worker', `Dialing ${workerName} at ${workerPhone}`);
                    });
                  }
                }}
              >
                <Ionicons name="call" size={18} color="#10B981" />
                <Text style={styles.actionBtnText}>Call Worker</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: height * 0.88,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 5,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.5,
  },

  // Map Canvas styling
  mapContainer: {
    flex: 1,
    backgroundColor: '#E0F2FE',
    position: 'relative',
    overflow: 'hidden',
  },
  mapGridBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E2E8F0',
  },
  gridLineHorizontal: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    height: 14,
    backgroundColor: '#FFFFFF',
  },
  gridLineHorizontal2: {
    position: 'absolute',
    top: '68%',
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#FFFFFF',
  },
  gridLineVertical: {
    position: 'absolute',
    left: '48%',
    top: 0,
    bottom: 0,
    width: 16,
    backgroundColor: '#FFFFFF',
  },
  gridLineVertical2: {
    position: 'absolute',
    left: '20%',
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: '#FFFFFF',
  },
  roadDiagonal: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    width: '80%',
    height: 12,
    backgroundColor: '#CBD5E1',
    transform: [{ rotate: '25deg' }],
  },

  // Geofence styling
  geofenceCircle: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 2,
    borderColor: '#10B981',
    borderStyle: 'dashed',
    transform: [{ translateX: -70 }, { translateY: -70 }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  geofenceLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#047857',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },

  // Markers
  markerContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  homeBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  workerBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4.5,
  },
  radarPulseRing: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(79, 70, 229, 0.4)',
  },
  markerLabelBubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    elevation: 2,
  },
  markerLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
  },
  workerLabelBubble: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 4,
    alignItems: 'center',
    elevation: 3,
  },
  workerLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  workerSubText: {
    fontSize: 10,
    color: '#A5B4FC',
  },

  // Overlay status bar inside map
  mapStatusOverlay: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
    elevation: 3,
  },
  mapStatusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },

  // Information & ETA card
  infoCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  etaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  etaLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.6,
  },
  etaValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4F46E5',
  },

  // Progress Bar
  progressContainer: {
    marginBottom: 14,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'right',
  },

  // Demo Trigger
  demoTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F3FF',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  demoTriggerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366F1',
  },

  // Buttons
  arrivedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    marginBottom: 14,
  },
  arrivedButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  lockedButton: {
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    marginBottom: 14,
    alignItems: 'center',
  },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lockedText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
  lockedSubtext: {
    fontSize: 11,
    color: '#991B1B',
    marginTop: 4,
    textAlign: 'center',
  },

  // Secondary actions
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
});

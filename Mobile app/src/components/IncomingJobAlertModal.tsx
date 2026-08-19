import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface IncomingJobAlertModalProps {
  visible: boolean;
  onClose: () => void;
  jobDetails?: {
    id: string;
    title: string;
    category: string;
    customerName: string;
    location: string;
    distance: string;
    payout: string;
  };
  onAcceptJob: () => void;
  onDeclineJob: () => void;
}

export const IncomingJobAlertModal: React.FC<IncomingJobAlertModalProps> = ({
  visible,
  onClose,
  jobDetails = {
    id: '#JOB992',
    title: 'Ceiling Fan Wiring & Switchboard Repair',
    category: 'Electrician',
    customerName: 'Anand Sharma',
    location: '35, Anna Nagar, Chennai',
    distance: '1.4 km away',
    payout: '₹750',
  },
  onAcceptJob,
  onDeclineJob,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(30);

  useEffect(() => {
    let timer: any = null;
    if (visible) {
      setSecondsLeft(30);
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onDeclineJob();
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.cardContainer}>
          {/* Top Banner Alert */}
          <LinearGradient
            colors={['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topBanner}
          >
            <Ionicons name="notifications-sharp" size={24} color="#FFFFFF" />
            <Text style={styles.topBannerTitle}>NEW INCOMING JOB REQUEST!</Text>
            <View style={styles.timerBadge}>
              <Text style={styles.timerText}>{secondsLeft}s</Text>
            </View>
          </LinearGradient>

          {/* Job Info Details */}
          <View style={styles.body}>
            <View style={styles.categoryPill}>
              <MaterialCommunityIcons name="lightning-bolt" size={16} color="#059669" />
              <Text style={styles.categoryPillText}>{jobDetails.category}</Text>
            </View>

            <Text style={styles.jobTitle}>{jobDetails.title}</Text>

            <View style={styles.payoutBox}>
              <Text style={styles.payoutLabel}>ESTIMATED PAYOUT</Text>
              <Text style={styles.payoutAmount}>{jobDetails.payout}</Text>
            </View>

            {/* Location & Customer Info */}
            <View style={styles.detailRow}>
              <Ionicons name="person-circle" size={20} color="#4F46E5" />
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Customer</Text>
                <Text style={styles.detailValue}>{jobDetails.customerName}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Ionicons name="location" size={20} color="#EF4444" />
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Service Location ({jobDetails.distance})</Text>
                <Text style={styles.detailValue}>{jobDetails.location}</Text>
              </View>
            </View>

            {/* Accept & Decline Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.declineBtn}
                onPress={() => {
                  onDeclineJob();
                  onClose();
                }}
              >
                <Ionicons name="close-circle" size={20} color="#EF4444" />
                <Text style={styles.declineText}>Decline</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{ flex: 2 }}
                onPress={() => {
                  onAcceptJob();
                  onClose();
                  Alert.alert(
                    'Job Accepted! 🎉',
                    `You have accepted ${jobDetails.title}. Customer ${jobDetails.customerName} has been notified and map navigation is ready.`
                  );
                }}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.acceptBtn}
                >
                  <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
                  <Text style={styles.acceptText}>ACCEPT JOB</Text>
                </LinearGradient>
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
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  cardContainer: {
    width: width - 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  topBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 10,
  },
  topBannerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },

  body: {
    padding: 20,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginBottom: 10,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  jobTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 14,
    lineHeight: 22,
  },

  payoutBox: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginBottom: 16,
  },
  payoutLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  payoutAmount: {
    fontSize: 28,
    fontWeight: '900',
    color: '#10B981',
    marginTop: 2,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 1,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  declineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  declineText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 14,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  acceptText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});

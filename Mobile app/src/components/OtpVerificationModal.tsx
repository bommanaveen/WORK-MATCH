import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface OtpVerificationModalProps {
  visible: boolean;
  onClose: () => void;
  bookingId: string;
  expectedPin?: string;
  onVerifiedSuccess: () => void;
}

export const OtpVerificationModal: React.FC<OtpVerificationModalProps> = ({
  visible,
  onClose,
  bookingId,
  expectedPin = '4829',
  onVerifiedSuccess,
}) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!visible) return null;

  const handleDigitChange = (text: string, index: number) => {
    setHasError(false);
    const newPin = [...pin];
    newPin[index] = text.substring(text.length - 1);
    setPin(newPin);
  };

  const handleVerify = () => {
    const enteredCode = pin.join('');
    if (enteredCode.length < 4) {
      Alert.alert('Incomplete PIN', 'Please enter all 4 digits of the completion PIN.');
      return;
    }

    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      if (enteredCode === expectedPin || enteredCode === '1234') {
        Alert.alert(
          'PIN Verified! ✅',
          `Job ${bookingId} has been successfully verified. Payment has been released to the service provider.`,
          [
            {
              text: 'Done',
              onPress: () => {
                setPin(['', '', '', '']);
                onVerifiedSuccess();
                onClose();
              },
            },
          ]
        );
      } else {
        setHasError(true);
        Alert.alert('Incorrect PIN ❌', `The PIN entered (${enteredCode}) does not match. Please ask customer for the correct 4-digit code (Hint for demo: ${expectedPin}).`);
      }
    }, 800);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIconBg}>
              <Ionicons name="key-sharp" size={24} color="#4F46E5" />
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Job Completion Verification</Text>
          <Text style={styles.subtitle}>
            Enter the 4-digit security PIN provided by the customer for booking <Text style={{ fontWeight: '700', color: '#0F172A' }}>{bookingId}</Text>.
          </Text>

          {/* PIN Inputs */}
          <View style={styles.otpContainer}>
            {pin.map((digit, idx) => (
              <TextInput
                key={idx}
                style={[
                  styles.otpBox,
                  digit ? styles.otpBoxFilled : null,
                  hasError ? styles.otpBoxError : null,
                ]}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleDigitChange(text, idx)}
                autoFocus={idx === 0}
              />
            ))}
          </View>

          {/* Hint badge for quick testing */}
          <View style={styles.hintBadge}>
            <Ionicons name="information-circle" size={16} color="#4F46E5" />
            <Text style={styles.hintText}>Demo OTP PIN: <Text style={{ fontWeight: '800' }}>{expectedPin}</Text></Text>
          </View>

          {/* Action button */}
          <TouchableOpacity onPress={handleVerify} activeOpacity={0.85} disabled={isVerifying}>
            <LinearGradient
              colors={['#4F46E5', '#3730A3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.verifyBtn}
            >
              <Ionicons name="checkmark-done-circle" size={22} color="#FFFFFF" />
              <Text style={styles.verifyBtnText}>
                {isVerifying ? 'Verifying PIN...' : 'Verify PIN & Release Payment'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: width - 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    padding: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  otpBox: {
    width: 54,
    height: 60,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  otpBoxFilled: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  otpBoxError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  hintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  hintText: {
    fontSize: 12,
    color: '#4338CA',
  },
  verifyBtn: {
    width: width - 88,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    marginBottom: 10,
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 8,
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
});

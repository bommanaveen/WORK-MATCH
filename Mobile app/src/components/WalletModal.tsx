import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface WalletModalProps {
  visible: boolean;
  onClose: () => void;
  balance: number;
  onAddMoney: (amount: number) => void;
  onApplyCoupon: (code: string) => void;
  transactions?: Array<{
    id: string;
    title: string;
    date: string;
    amount: string;
    type: 'credit' | 'debit';
  }>;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  visible,
  onClose,
  balance,
  onAddMoney,
  onApplyCoupon,
  transactions = [
    { id: 't1', title: 'Cashback Credit - Referral', date: '21 Jul 2026', amount: '+₹200', type: 'credit' },
    { id: 't2', title: 'Paid Electrical Wiring #WM12345', date: '18 Jul 2026', amount: '-₹650', type: 'debit' },
    { id: 't3', title: 'Added to Wallet via UPI', date: '15 Jul 2026', amount: '+₹1,000', type: 'credit' },
  ],
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [customAddInput, setCustomAddInput] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  if (!visible) return null;

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      Alert.alert('Enter Code', 'Please type a valid promo code.');
      return;
    }

    if (code === 'WELCOME100') {
      onApplyCoupon('WELCOME100');
      onAddMoney(100);
      setCouponCode('');
      Alert.alert('Promo Applied! 🎉', '₹100 bonus cashback added to your wallet!');
    } else if (code === 'FESTIVE200') {
      onApplyCoupon('FESTIVE200');
      onAddMoney(200);
      setCouponCode('');
      Alert.alert('Festive Bonus! 🎁', '₹200 added to your wallet!');
    } else {
      Alert.alert('Invalid Coupon', 'Code not recognized. Try "WELCOME100" or "FESTIVE200".');
    }
  };

  const handleCustomAdd = () => {
    const num = parseInt(customAddInput);
    if (!num || num <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    onAddMoney(num);
    setCustomAddInput('');
    setShowAddInput(false);
    Alert.alert('Money Added! 💳', `₹${num} successfully added to your wallet via UPI.`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="wallet-sharp" size={24} color="#0F172A" />
              <Text style={styles.headerTitle}>My Wallet & Cash</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Balance Card */}
            <LinearGradient
              colors={['#0F172A', '#1E293B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.balanceCard}
            >
              <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
              <Text style={styles.balanceAmount}>₹{balance.toLocaleString()}</Text>
              <View style={styles.walletBadgeRow}>
                <View style={styles.secureBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#10B981" />
                  <Text style={styles.secureBadgeText}>100% Instant Refund Safe</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Quick Add Money Buttons */}
            <Text style={styles.sectionTitle}>Add Money to Wallet</Text>
            <View style={styles.quickAddRow}>
              {[200, 500, 1000].map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.quickAddBtn}
                  onPress={() => {
                    onAddMoney(amt);
                    Alert.alert('Funds Added', `₹${amt} credited to wallet!`);
                  }}
                >
                  <Text style={styles.quickAddText}>+ ₹{amt}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.quickAddBtnCustom} onPress={() => setShowAddInput(!showAddInput)}>
                <Text style={styles.quickAddCustomText}>Custom</Text>
              </TouchableOpacity>
            </View>

            {showAddInput && (
              <View style={styles.customAddBox}>
                <TextInput
                  style={styles.customAddInput}
                  placeholder="Enter amount (e.g. 750)"
                  keyboardType="number-pad"
                  value={customAddInput}
                  onChangeText={setCustomAddInput}
                />
                <TouchableOpacity style={styles.customAddSubmit} onPress={handleCustomAdd}>
                  <Text style={styles.customAddSubmitText}>Add</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Redeem Coupon */}
            <Text style={styles.sectionTitle}>Apply Promo / Coupon Code</Text>
            <View style={styles.couponRow}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter Code (e.g. WELCOME100)"
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                value={couponCode}
                onChangeText={setCouponCode}
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.applyBtnText}>APPLY</Text>
              </TouchableOpacity>
            </View>

            {/* Promo code pills */}
            <View style={styles.promoPillRow}>
              <TouchableOpacity onPress={() => setCouponCode('WELCOME100')} style={styles.promoPill}>
                <Text style={styles.promoPillText}>🏷️ WELCOME100 (Flat ₹100 Off)</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setCouponCode('FESTIVE200')} style={styles.promoPill}>
                <Text style={styles.promoPillText}>🎁 FESTIVE200 (Flat ₹200 Off)</Text>
              </TouchableOpacity>
            </View>

            {/* Transaction History */}
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            {transactions.map((tx) => (
              <View key={tx.id} style={styles.txRow}>
                <View style={[styles.txIcon, tx.type === 'credit' ? styles.txIconCredit : styles.txIconDebit]}>
                  <Ionicons
                    name={tx.type === 'credit' ? 'arrow-down-circle' : 'arrow-up-circle'}
                    size={20}
                    color={tx.type === 'credit' ? '#10B981' : '#EF4444'}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txDate}>{tx.date}</Text>
                </View>
                <Text style={[styles.txAmount, tx.type === 'credit' ? styles.txCredit : styles.txDebit]}>
                  {tx.amount}
                </Text>
              </View>
            ))}
          </ScrollView>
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
  modalContent: {
    height: '84%',
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
  },
  scrollContent: {
    paddingBottom: 30,
  },

  balanceCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    marginVertical: 4,
  },
  walletBadgeRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  secureBadgeText: {
    fontSize: 11,
    color: '#E2E8F0',
    fontWeight: '500',
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
    marginTop: 6,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  quickAddBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  quickAddText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4F46E5',
  },
  quickAddBtnCustom: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  quickAddCustomText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4338CA',
  },

  customAddBox: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  customAddInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 13,
  },
  customAddSubmit: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customAddSubmitText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },

  couponRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
    marginBottom: 10,
  },
  couponInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  applyBtn: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  promoPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  promoPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  promoPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },

  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txIconCredit: {
    backgroundColor: '#D1FAE5',
  },
  txIconDebit: {
    backgroundColor: '#FEE2E2',
  },
  txTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  txDate: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  txCredit: {
    color: '#10B981',
  },
  txDebit: {
    color: '#EF4444',
  },
});

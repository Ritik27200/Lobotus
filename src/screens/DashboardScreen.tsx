import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  Image, TouchableOpacity, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MoreVertical, MapPin, Navigation, Calendar, LogOut, Clock, LogIn } from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [refreshing, setRefreshing] = React.useState(false);

  // Subtle animation for profile section
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6D28D9" colors={['#6D28D9']} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top Header ── */}
        <View style={styles.header}>
          <Text style={styles.logoText}>
            Metric<Text style={styles.logoAccent}>Info</Text>
          </Text>
          <Text style={styles.versionBadge}>v1.0.9</Text>
          <TouchableOpacity style={styles.menuBtn} activeOpacity={0.7}>
            <MoreVertical color="#6D28D9" size={24} />
          </TouchableOpacity>
        </View>

        {/* ── Profile Section ── */}
        <Animated.View style={[styles.profileSection, { opacity: fadeAnim }]}>
          {/* Decorative purple blob */}
          <View style={styles.purpleBlob} />

          <View style={styles.profileRow}>
            {/* Avatar */}
            <View style={styles.avatarRing}>
              <Image
                source={{ uri: 'https://i.pravatar.cc/150?img=11' }}
                style={styles.avatarImage}
                defaultSource={{ uri: 'https://i.pravatar.cc/150?img=11' }}
              />
            </View>

            {/* Illustration placeholder */}
            {/* <View style={styles.illustrationBox}>
              <Text style={styles.illustrationEmoji}>🧑‍💼</Text>
            </View> */}
          </View>

          <Text style={styles.greeting}>
            Hi {user ? 'Jagadishgouda Mudigoudra' : 'Employee'}!
          </Text>
          <Text style={styles.statusText}>🟢 You are on duty...</Text>
        </Animated.View>

        {/* ── Quick Actions ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.sectionIconBg}>
              <Navigation color="#6D28D9" size={12} />
            </View>
          </View>

          <View style={styles.actionGrid}>
            {[
              { icon: <MapPin color="#6D28D9" size={26} />, label: 'My Visit' },
              { icon: <Navigation color="#6D28D9" size={26} />, label: 'Direct' },
              { icon: <Calendar color="#6D28D9" size={26} />, label: 'Schedule' },
            ].map((action) => (
              <TouchableOpacity key={action.label} style={styles.actionCard} activeOpacity={0.75}>
                <View style={styles.actionIconBg}>{action.icon}</View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Current Location ── */}
        <View style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <MapPin color="#EF4444" size={16} />
            <Text style={styles.locationTitle}>Current Location</Text>
          </View>
          <Text style={styles.locationText}>
            XHJG+GJV, Racecourse, Gandhi Nagar, Bengaluru, Karnataka 560009, India
          </Text>
        </View>

        {/* ── Check Out Button ── */}
        <TouchableOpacity style={styles.checkOutBtn} activeOpacity={0.85}>
          <LogOut color="#FFFFFF" size={20} />
          <Text style={styles.checkOutText}>Check Out</Text>
        </TouchableOpacity>

        {/* ── Stats Footer ── */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <View style={[styles.statIconBg, { backgroundColor: '#ECFDF5' }]}>
              <LogIn color="#10B981" size={20} />
            </View>
            <Text style={styles.statLabel}>Check In</Text>
            <Text style={styles.statValue}>09:35 AM</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statIconBg, { backgroundColor: '#FEF2F2' }]}>
              <LogOut color="#EF4444" size={20} />
            </View>
            <Text style={styles.statLabel}>Check Out</Text>
            <Text style={styles.statValue}>--:--</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statIconBg, { backgroundColor: '#EDE9FE' }]}>
              <Clock color="#6D28D9" size={20} />
            </View>
            <Text style={styles.statLabel}>Duration</Text>
            <Text style={styles.statValue}>04:43</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 100, // Room for tab bar
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#6D28D9',
    letterSpacing: -0.5,
  },
  logoAccent: {
    color: '#3B82F6',
    fontWeight: '400',
  },
  versionBadge: {
    fontSize: 10,
    color: '#9CA3AF',
    marginLeft: 6,
    marginTop: 8,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  menuBtn: {
    marginLeft: 'auto',
    padding: 4,
  },

  // Profile
  profileSection: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    marginBottom: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  purpleBlob: {
    position: 'absolute',
    top: -40,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#F5F3FF',
    zIndex: 0,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    zIndex: 1,
  },
  avatarRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: '#EF4444',
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  illustrationBox: {
    width: 120,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationEmoji: {
    fontSize: 48,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    zIndex: 1,
  },
  statusText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
    marginTop: 4,
    zIndex: 1,
  },

  // Quick Actions
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
  },
  sectionIconBg: {
    backgroundColor: '#EDE9FE',
    padding: 5,
    borderRadius: 6,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  actionCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    width: 96,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  actionIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Location
  locationCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
  locationText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 19,
  },

  // Check Out
  checkOutBtn: {
    backgroundColor: '#6D28D9',
    marginHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 24,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  checkOutText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  // Stats
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginHorizontal: 20,
    backgroundColor: '#FAFAFA',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconBg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 3,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#E5E7EB',
  },
});

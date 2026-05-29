import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  Modal, ScrollView, Dimensions, SafeAreaView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttendanceService } from '../api/services';
import { useAuthStore } from '../store/authStore';
import { ChevronLeft, ChevronRight, X, MapPin, Clock, LogIn, LogOut } from 'lucide-react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ---------- Helpers ----------
const calculateWorkingHours = (inTime: string | null, outTime: string | null): string => {
  if (!inTime || !outTime || outTime === 'AutoCheckOut') return '';
  
  const parseTime = (t: string) => {
    // Handle format like "09:30 AM" or "09:30:00 AM"
    let timeStr = t;
    if (t.includes(':')) {
      const parts = t.split(' ');
      timeStr = parts[0];
      const period = parts[1] || (parseInt(parts[0].split(':')[0]) >= 12 ? 'PM' : 'AM');
      
      let [h, m] = timeStr.split(':').map(Number);
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      return h * 60 + (m || 0);
    }
    return 0;
  };
  
  try {
    let diff = parseTime(outTime) - parseTime(inTime);
    if (diff < 0) diff += 1440;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  } catch { 
    return ''; 
  }
};

// May 2026 starts on Friday (index 5, 0=Sun)
const MAY_2026_START_DOW = 5;
const MAY_2026_DAYS = 31;

const isWeekend = (dayNum: number): boolean => {
  const dow = (MAY_2026_START_DOW + dayNum - 1) % 7;
  return dow === 0 || dow === 6;
};

// Format date for matching
const formatDateKey = (day: number): string => {
  return `${String(day).padStart(2, '0')}-MAY-2026`;
};

// ---------- Component ----------
export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['attendance', user?.userId],
    queryFn: () =>
      AttendanceService.getDaywise({
        USER_ID: user?.userId || '177',
        FROM_DATE: '2026-05-01',
        TO_DATE: '2026-05-31',
      }),
  });

  // Build record map - UPPERCASE for matching
  const recordMap = useMemo(() => {
    const map: Record<string, any> = {};
    const items = data?.items || [];
    
    console.log('Raw attendance data:', items); // Debug log
    
    items.forEach((item: any) => {
      // Handle different date formats
      let dateKey = item.attendancedate;
      if (dateKey) {
        // Convert "29-MAY-2026" to "29-MAY-2026" (already uppercase)
        dateKey = dateKey.toUpperCase();
        map[dateKey] = item;
        console.log(`Mapped: ${dateKey}`, item); // Debug log
      }
    });
    
    return map;
  }, [data]);

  const calendarDays = useMemo(() => {
    const cells: any[] = [];
    
    // Empty cells before May 1
    for (let i = 0; i < MAY_2026_START_DOW; i++) {
      cells.push(null);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let d = 1; d <= MAY_2026_DAYS; d++) {
      const dateStr = formatDateKey(d);
      const record = recordMap[dateStr];
      const weekend = isWeekend(d);
      
      const dayDate = new Date(2026, 4, d);
      dayDate.setHours(0, 0, 0, 0);
      
      let status: 'Present' | 'Absent' | 'Weekend' | 'None' = 'None';

      if (record) {
        status = 'Present';
      } else if (weekend) {
        status = 'Weekend';
      } else if (dayDate <= today) {
        status = 'Absent';
      } else {
        status = 'None';
      }

      const workingHours = record ? calculateWorkingHours(record.intime, record.outtime) : '';
      
      // Debug log
      if (record) {
        console.log(`Day ${d}: ${dateStr} -> Working Hours: ${workingHours}`);
      }

      cells.push({ 
        dateNumber: d, 
        dateStr, 
        record, 
        status, 
        workingHours 
      });
    }
    
    return cells;
  }, [recordMap]);

  const openDetails = (day: any) => {
    if (!day || !day.record) return;
    setSelectedDay(day);
    setModalVisible(true);
  };

  const closeModal = () => setModalVisible(false);

  const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Helper to get display text for cell
  const getCellBottomText = (day: any) => {
    if (day.status === 'Present' && day.workingHours) {
      return day.workingHours;
    }
    if (day.status === 'Absent') return 'Absent';
    if (day.status === 'Weekend') return 'Off';
    return '';
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance</Text>
        <View style={styles.titleUnderline} />
      </View>

      <View style={styles.monthRow}>
        <TouchableOpacity style={styles.monthBtn}>
          <ChevronLeft color="#374151" size={20} />
        </TouchableOpacity>
        <Text style={styles.monthText}>May 2026</Text>
        <TouchableOpacity style={styles.monthBtn}>
          <ChevronRight color="#374151" size={20} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6D28D9" />
          <Text style={styles.loadingText}>Loading attendance...</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Failed to load attendance data</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.calendarContainer}>
          {/* Day headers */}
          <View style={styles.headerRow}>
            {DAY_HEADERS.map((d, i) => (
              <View
                key={d}
                style={[
                  styles.headerCell,
                  i === 0 || i === 6 ? styles.weekendHeaderCell : styles.weekdayHeaderCell,
                ]}
              >
                <Text style={styles.headerCellText}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Calendar grid */}
          <View style={styles.grid}>
            {calendarDays.map((day, idx) => {
              if (!day) {
                return <View key={`e-${idx}`} style={styles.cellEmpty} />;
              }
              
              const cellStyle = 
                day.status === 'Present' ? styles.cellPresent :
                day.status === 'Absent' ? styles.cellAbsent :
                day.status === 'Weekend' ? styles.cellWeekend :
                styles.cellDefault;

              const bottomText = getCellBottomText(day);
              const isClickable = day.record !== null;

              return (
                <TouchableOpacity
                  key={`d-${idx}`}
                  style={[styles.cell, cellStyle]}
                  onPress={() => isClickable && openDetails(day)}
                  activeOpacity={isClickable ? 0.7 : 1}
                  disabled={!isClickable}
                >
                  <Text style={[
                    styles.cellDate,
                    day.status === 'Present' && styles.cellDateGreen,
                    day.status === 'Absent' && styles.cellDateRed,
                    day.status === 'Weekend' && styles.cellDateGray,
                  ]}>
                    {day.dateNumber}
                  </Text>
                  
                  {bottomText ? (
                    <Text style={[
                      styles.cellBottomText,
                      day.status === 'Present' && styles.cellHoursText,
                      day.status === 'Absent' && styles.cellAbsentText,
                      day.status === 'Weekend' && styles.cellWeekendText,
                    ]} numberOfLines={1}>
                      {bottomText}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#86EFAC' }]} />
              <Text style={styles.legendText}>Present</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FCA5A5' }]} />
              <Text style={styles.legendText}>Absent</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#E5E7EB' }]} />
              <Text style={styles.legendText}>Weekend</Text>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Modal for details */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.overlayBg} activeOpacity={1} onPress={closeModal} />
          <View style={styles.sheet}>
            <View style={styles.dragHandle} />
            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitle}>Attendance Details</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
                <X color="#6B7280" size={20} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={[styles.detailValue, styles.highlightValue]}>
                  {selectedDay?.dateStr || ''}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Working Hours</Text>
                <View style={styles.detailValueRow}>
                  <Clock color="#6D28D9" size={15} />
                  <Text style={[styles.detailValue, styles.highlightValue, { marginLeft: 6 }]}>
                    {selectedDay?.workingHours || '0h 0m'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailBlock}>
                <View style={styles.detailBlockHeader}>
                  <LogIn color="#10B981" size={16} />
                  <Text style={styles.detailBlockTitle}>Check In</Text>
                  <Text style={[styles.detailValue, styles.highlightValue, { marginLeft: 'auto' }]}>
                    {selectedDay?.record?.intime || '--:--'}
                  </Text>
                </View>
                <View style={styles.locationRow}>
                  <MapPin color="#9CA3AF" size={13} />
                  <Text style={styles.locationText} numberOfLines={2}>
                    {selectedDay?.record?.checkinloclocation || 'Location not available'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailBlock}>
                <View style={styles.detailBlockHeader}>
                  <LogOut color="#EF4444" size={16} />
                  <Text style={styles.detailBlockTitle}>Check Out</Text>
                  <Text style={[styles.detailValue, styles.highlightValue, { marginLeft: 'auto' }]}>
                    {selectedDay?.record?.outtime || '--:--'}
                  </Text>
                </View>
                <View style={styles.locationRow}>
                  <MapPin color="#9CA3AF" size={13} />
                  <Text style={styles.locationText} numberOfLines={2}>
                    {selectedDay?.record?.checkoutloclocation === 'AutoCheckOut'
                      ? 'Auto Check-Out'
                      : selectedDay?.record?.checkoutloclocation || 'Location not available'}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const CELL_WIDTH = (SCREEN_WIDTH - 24) / 7;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  titleUnderline: {
    height: 3,
    width: 72,
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
    marginTop: 6,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
    marginHorizontal: 20,
    marginBottom: 18,
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  monthBtn: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { 
    color: '#6B7280', 
    fontSize: 14, 
    marginTop: 12 
  },
  errorText: { 
    color: '#EF4444', 
    fontSize: 15, 
    textAlign: 'center',
    marginBottom: 16 
  },
  retryBtn: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: { 
    color: '#FFF', 
    fontWeight: '600' 
  },
  calendarContainer: {
    paddingHorizontal: 12,
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  headerCell: {
    width: CELL_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 1,
  },
  weekendHeaderCell: { 
    backgroundColor: '#F3F4F6' 
  },
  weekdayHeaderCell: { 
    backgroundColor: '#F3F4F6' 
  },
  headerCellText: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#374151' 
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellEmpty: {
    width: CELL_WIDTH,
    height: CELL_WIDTH,
  },
  cell: {
    width: CELL_WIDTH,
    height: CELL_WIDTH,
    marginBottom: 8,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  cellDefault: { 
    backgroundColor: '#F8FAFC' 
  },
  cellPresent: { 
    backgroundColor: '#DCFCE7' 
  },
  cellAbsent: { 
    backgroundColor: '#FECACA' 
  },
  cellWeekend: { 
    backgroundColor: '#F3F4F6' 
  },
  cellDate: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
  },
  cellDateGreen: { 
    color: '#166534' 
  },
  cellDateRed: { 
    color: '#991B1B' 
  },
  cellDateGray: { 
    color: '#6B7280' 
  },
  cellBottomText: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  cellHoursText: {
    color: '#166534',
  },
  cellAbsentText: {
    color: '#991B1B',
  },
  cellWeekendText: {
    color: '#4B5563',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  legendItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginHorizontal: 12 
  },
  legendDot: { 
    width: 10, 
    height: 10, 
    borderRadius: 5, 
    marginRight: 6 
  },
  legendText: { 
    fontSize: 12, 
    color: '#6B7280' 
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: SCREEN_HEIGHT * 0.75,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
  highlightValue: {
    color: '#6D28D9',
  },
  detailValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailBlock: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailBlockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailBlockTitle: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
    marginLeft: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft: 24,
  },
  locationText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
    lineHeight: 16,
    marginLeft: 8,
  },
});
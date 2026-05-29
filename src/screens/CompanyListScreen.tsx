import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, ActivityIndicator,
  TextInput, TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClientService } from '../api/services';
import { useAuthStore } from '../store/authStore';
import { Search, SlidersHorizontal, User, Phone, Mail, UserPlus, Plus } from 'lucide-react-native';

export default function CompanyListScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['clients', user?.subscriptionId, user?.employeeId],
    queryFn: () =>
      ClientService.getClients({
        subscription_id: user?.subscriptionId || 'SUB22106',
        EMPLOYEE_ID: user?.employeeId || '177',
        offset: 0,
      }),
  });

  // Filter based on search query
  const filteredData = useMemo(() => {
    const items = data?.items || [];
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item: any) => {
      return (
        item.client_name?.toLowerCase().includes(q) ||
        item.client_location?.toLowerCase().includes(q) ||
        item.client_contactpersonname?.toLowerCase().includes(q) ||
        item.client_email?.toLowerCase().includes(q) ||
        String(item.client_mobile || '').includes(q)
      );
    });
  }, [data, searchQuery]);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      {/* Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>
            <Text style={styles.logoM}>M</Text>
            <Text style={styles.logoI}>I</Text>
          </Text>
        </View>
        <Text style={styles.companyName} numberOfLines={1}>
          {item.client_name || 'Unknown Company'}
        </Text>
        <TouchableOpacity style={styles.retagBtn} activeOpacity={0.7}>
          <Text style={styles.retagText}>Re-tag</Text>
          <UserPlus color="#EF4444" size={15} />
        </TouchableOpacity>
      </View>

      {/* Address */}
      <Text style={styles.addressText} numberOfLines={3}>
        {item.client_location || 'No additional details provided.'}
      </Text>

      {/* Contact person */}
      <View style={styles.contactRow}>
        <User color="#7C3AED" size={14} />
        <Text style={styles.contactText}>
          {item.client_contactpersonname || 'Unknown'}
        </Text>
      </View>

      {/* Phone & Email */}
      <View style={styles.phoneEmailRow}>
        <TouchableOpacity style={styles.iconPair} activeOpacity={0.7}>
          <Phone color="#7C3AED" size={14} />
          <Text style={styles.linkText}>
            {item.client_mobile ? String(item.client_mobile) : 'N/A'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconPair} activeOpacity={0.7}>
          <Mail color="#7C3AED" size={14} />
          <Text style={styles.linkText} numberOfLines={1}>
            {item.client_email || 'null'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Companies{' '}
            {!isLoading && data?.items ? (
              <Text style={styles.count}>({filteredData.length})</Text>
            ) : null}
          </Text>
        </View>
        <TouchableOpacity style={styles.nearbyBtn} activeOpacity={0.7}>
          <Text style={styles.nearbyText}>Near by Clients</Text>
          <UserPlus color="#7C3AED" size={18} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchWrapper}>
          <Search color="#9CA3AF" size={18} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, contact, email..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn} activeOpacity={0.7}>
          <SlidersHorizontal color="#7C3AED" size={22} />
        </TouchableOpacity>
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={styles.loadingText}>Loading companies...</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Failed to load companies.</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item, idx) =>
            item.client_idpk?.toString() || idx.toString()
          }
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onRefresh={refetch}
          refreshing={isRefetching}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>
                {searchQuery
                  ? `No results for "${searchQuery}"`
                  : 'No companies found'}
              </Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Plus color="#FFF" size={18} />
        <Text style={styles.fabText}>Company</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9FE',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  count: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7C3AED',
  },
  nearbyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  nearbyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C3AED',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9FE',
    gap: 10,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  clearText: {
    fontSize: 14,
    color: '#9CA3AF',
    paddingHorizontal: 4,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F3FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#EDE9FE',
  },
  listContent: {
    padding: 16,
    paddingBottom: 160, // Space for FAB + tab bar
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  logoContainer: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  logoText: {
    fontSize: 0, // Parent text size doesn't matter
  },
  logoM: {
    fontSize: 22,
    fontWeight: '900',
    color: '#7C3AED',
    fontStyle: 'italic',
  },
  logoI: {
    fontSize: 22,
    fontWeight: '900',
    color: '#EF4444',
    fontStyle: 'italic',
  },
  companyName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  retagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FFF5F5',
  },
  retagText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
  addressText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
    marginBottom: 10,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  contactText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  phoneEmailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  iconPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  linkText: {
    fontSize: 13,
    color: '#7C3AED',
    textDecorationLine: 'underline',
    maxWidth: 140,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 40,
  },
  loadingText: { color: '#6B7280', fontSize: 14 },
  errorText: { color: '#EF4444', fontSize: 15, textAlign: 'center' },
  retryBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: { color: '#FFF', fontWeight: '600' },
  emptyText: { color: '#9CA3AF', fontSize: 15, textAlign: 'center' },
  fab: {
    position: 'absolute',
    bottom: 90, // above tab bar
    right: 20,
    backgroundColor: '#6D28D9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 28,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
    gap: 6,
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});

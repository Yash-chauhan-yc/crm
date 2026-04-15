// src/screens/LeadsScreen.tsx
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../types';
import {BottomTabParamList} from '../navigation/BottomNavigator';
import api from '../utils/api';
import qs from 'qs';

// ─── Types ────────────────────────────────────────────────────────────────────

type LeadsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Leads'>;
// ✅ Route prop typed to receive statusId from tab navigation
type LeadsScreenRouteProp = RouteProp<BottomTabParamList, 'Leads'>;

interface Props {
  navigation: LeadsScreenNavigationProp;
  route: LeadsScreenRouteProp;
}

export interface Lead {
  uuid: string;
  name: string;
  phone?: string;
  mobile?: string;
  email?: string;
  project?: string;
  project_name?: string;
  source?: string;
  source_name?: string;
  status?: string;
  status_name?: string;
  status_color?: string;
  ncd?: string;
  next_call_date?: string;
  created_at?: string;
  created_at_with_time?: string;
}

interface LeadsResponse {
  leads: Lead[];
  per_page: number;
  count: number;
}

interface StatusTab {
  id: number;
  name: string;
}

interface SettingsResponse {
  statuses: StatusTab[];
  sources: any[];
  dead_status_ids: number[];
  bookings_done_ids: number[];
  dead_reasons: any[];
  site_visit_planned_ids: number[];
}

type ActiveStatusId = number | 'all' | 'others';

// ─── LeadItem ─────────────────────────────────────────────────────────────────

const LeadItem: React.FC<{lead: Lead; onPress: () => void}> = ({lead, onPress}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, {toValue: 0.98, tension: 200, friction: 10, useNativeDriver: true}).start();
  const handlePressOut = () =>
    Animated.spring(scale, {toValue: 1, tension: 200, friction: 10, useNativeDriver: true}).start();

  const initials = (lead.name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const avatarColors = ['#6366F1', '#F4A623', '#10B981', '#EF4444', '#3B82F6', '#8B5CF6', '#EC4899'];
  const avatarBg = avatarColors[(lead.name || '').charCodeAt(0) % avatarColors.length];

  const projectName = lead.project_name || lead.project;
  const sourceName  = lead.source_name  || lead.source;
  const statusName  = lead.status_name  || lead.status;
  const phone       = lead.phone        || lead.mobile;
  const ncd         = lead.ncd          || lead.next_call_date;

  return (
    <Animated.View style={[itemStyles.wrapper, {transform: [{scale}]}]}>
      <TouchableOpacity
        style={itemStyles.card}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}>

        <View style={[itemStyles.avatar, {backgroundColor: avatarBg}]}>
          <Text style={itemStyles.avatarText}>{initials}</Text>
        </View>

        <View style={itemStyles.content}>
          <View style={itemStyles.topRow}>
            <Text style={itemStyles.name} numberOfLines={1}>{lead.name || 'Unknown'}</Text>
            {ncd ? (
              <View style={itemStyles.ncdBadge}>
                <Icon name="calendar-outline" size={10} color="#64748B" />
                <Text style={itemStyles.ncdText}>{formatDate(ncd)}</Text>
              </View>
            ) : null}
          </View>

          <View style={itemStyles.midRow}>
            {projectName ? (
              <View style={itemStyles.metaChip}>
                <Icon name="business-outline" size={10} color="#6366F1" />
                <Text style={[itemStyles.metaText, {color: '#6366F1'}]} numberOfLines={1}>{projectName}</Text>
              </View>
            ) : null}
            {sourceName ? (
              <View style={[itemStyles.metaChip, itemStyles.sourceChip]}>
                <Icon name="globe-outline" size={10} color="#10B981" />
                <Text style={[itemStyles.metaText, {color: '#10B981'}]} numberOfLines={1}>{sourceName}</Text>
              </View>
            ) : null}
          </View>

          <View style={itemStyles.bottomRow}>
            {phone ? (
              <View style={itemStyles.contactRow}>
                <Icon name="call-outline" size={11} color="#94A3B8" />
                <Text style={itemStyles.contactText}>{phone}</Text>
              </View>
            ) : null}
            {statusName ? (
              <View style={[
                itemStyles.statusBadge,
                {
                  backgroundColor: (lead.status_color || '#94A3B8') + '18',
                  borderColor:     (lead.status_color || '#94A3B8') + '40',
                },
              ]}>
                <Text style={[itemStyles.statusText, {color: lead.status_color || '#94A3B8'}]}>
                  {statusName}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={itemStyles.arrowWrap}>
          <Icon name="chevron-forward" size={16} color="#CBD5E1" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const itemStyles = StyleSheet.create({
  wrapper: {marginHorizontal: 16, marginBottom: 10},
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  avatar: {width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flexShrink: 0},
  avatarText: {fontSize: 16, fontWeight: '800', color: '#FFFFFF'},
  content: {flex: 1, gap: 5},
  topRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8},
  name: {fontSize: 15, fontWeight: '700', color: '#1E293B', flex: 1, letterSpacing: -0.1},
  ncdBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#F8FAFC', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  ncdText: {fontSize: 10, color: '#64748B', fontWeight: '600'},
  midRow: {flexDirection: 'row', gap: 6, flexWrap: 'wrap'},
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#EEF2FF', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  sourceChip: {backgroundColor: '#ECFDF5'},
  metaText: {fontSize: 11, fontWeight: '600'},
  bottomRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8},
  contactRow: {flexDirection: 'row', alignItems: 'center', gap: 4},
  contactText: {fontSize: 12, color: '#94A3B8', fontWeight: '500'},
  statusBadge: {borderRadius: 6, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 2},
  statusText: {fontSize: 11, fontWeight: '700'},
  arrowWrap: {flexShrink: 0},
});

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {day: '2-digit', month: 'short'});
  } catch {
    return dateStr;
  }
}

// ─── LeadsScreen ──────────────────────────────────────────────────────────────

const LeadsScreen: React.FC<Props> = ({navigation, route}) => {
  // ─── State (all useState first) ───────────────────────────────────────────
  const [leads,          setLeads]          = useState<Lead[]>([]);
  const [totalLeads,     setTotalLeads]     = useState(0);
  const [perPage,        setPerPage]        = useState(20);
  const [pageNo,         setPageNo]         = useState(1);
  const [loading,        setLoading]        = useState(false);
  const [loadingMore,    setLoadingMore]    = useState(false);
  const [searchTerm,     setSearchTerm]     = useState('');
  const [activeSearch,   setActiveSearch]   = useState('');
  const [activeStatusId, setActiveStatusId] = useState<ActiveStatusId>('all');
  const [sortDir,        setSortDir]        = useState<'asc' | 'desc' | null>(null);
  const [statusTabs,     setStatusTabs]     = useState<StatusTab[]>([]);
const [reloadTick, setReloadTick] = useState(0);

  // ─── Refs (all useRef after useState) ─────────────────────────────────────
  const headerAnim   = useRef(new Animated.Value(0)).current;
  const tabScrollRef = useRef<ScrollView>(null);
  const tabLayouts   = useRef<{[key: string]: {x: number; width: number}}>({});

  // ─── Mount: animate + fetch settings ──────────────────────────────────────
  useEffect(() => {
    Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
    fetchSettings();
  }, []);

  // ─── ✅ Key fix: read statusId from route params whenever they change ──────
  // This fires when HomeScreen calls navigation.getParent()?.navigate('Leads', {statusId: X})
  useEffect(() => {
    const incoming = route?.params?.statusId;
    if (incoming !== undefined && incoming !== null) {
      setActiveStatusId(incoming);
    }
  }, [route?.params?.statusId]);

  // ─── Reload leads when filters change ─────────────────────────────────────
  useEffect(() => {
    setPageNo(1);
    setLeads([]);
    loadLeads(1, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStatusId, activeSearch, sortDir]);

  // ─── Auto-scroll tabs to active tab ───────────────────────────────────────
  useEffect(() => {
    // Small delay to let onLayout finish registering positions
    const timer = setTimeout(() => {
      const key = String(activeStatusId);
      const layout = tabLayouts.current[key];
      if (!layout || !tabScrollRef.current) return;
      // Centre the active tab: scroll to its x minus half screen width plus half tab width
      const scrollTo = layout.x - 120;
      tabScrollRef.current.scrollTo({x: Math.max(0, scrollTo), animated: true});
    }, 150);
    return () => clearTimeout(timer);
  }, [activeStatusId, statusTabs]); // also re-run when statusTabs loads

  // Add to state declarations

// Update the route params effect to increment tick every navigation
useEffect(() => {
  const incoming = route?.params?.statusId;
  if (incoming !== undefined && incoming !== null) {
    setActiveStatusId(incoming);
  }
  // ✅ Always increment on param change — forces reload even with same values
  setReloadTick(t => t + 1);
}, [route?.params?.statusId, route?.params?.todaysCallOnly, route?.params?.backlogsOnly]);

// Add reloadTick to the leads reload effect
useEffect(() => {
  setPageNo(1);
  setLeads([]);
  loadLeads(1, true);
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeStatusId, activeSearch, sortDir, reloadTick]);
  // ─── API calls ────────────────────────────────────────────────────────────

  const fetchSettings = async () => {
    try {
      const res = await api.get<SettingsResponse>('mobile_crm/settings');
      setStatusTabs(res.statuses || []);
    } catch (e) {
      console.log('fetchSettings error:', e);
    }
  };

const buildParams = (page: number) => {
  const params: Record<string, any> = {pageNo: page};
  if (activeStatusId !== 'all' && activeStatusId !== 'others') params.status_id = activeStatusId;
  if (activeStatusId === 'others') params.others = true;
  if (activeSearch) params.bs = activeSearch;
  if (sortDir) { params.sortKey = 'ncd'; params.sortDir = sortDir; }

  // Today's Calls
  if (route?.params?.todaysCallOnly) {
    params.todays_call_only = true;
    params.as = true;
  }

  // ✅ Backlogs — adds backlogs_only + as: true like Vue does
  if (route?.params?.backlogsOnly) {
    params.backlogs_only = true;
    params.as = true;
  }

  return params;
};

  const loadLeads = async (page: number, reset = false) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const res = await api.get<LeadsResponse>('mobile_crm/leads', {
        params: buildParams(page),
        paramsSerializer: (p: any) => qs.stringify(p, {arrayFormat: 'brackets'}),
      });
      const newLeads = res.leads || [];
      setLeads(prev => reset ? newLeads : [...prev, ...newLeads]);
      setTotalLeads(res.count    || 0);
      setPerPage   (res.per_page || 20);
    } catch (e) {
      console.log('loadLeads error:', e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const pages = Math.ceil(totalLeads / perPage);
    if (!loadingMore && pageNo < pages) {
      const next = pageNo + 1;
      setPageNo(next);
      loadLeads(next);
    }
  };

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleSearch = useCallback(() => {
    setActiveSearch(searchTerm.trim());
  }, [searchTerm]);

  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
    setActiveSearch('');
  }, []);

  const handleSelectStatus = useCallback((id: ActiveStatusId) => {
    setActiveStatusId(id);
    setSortDir(null);
  }, []);

  const toggleSort = useCallback(() => {
    setSortDir(p => p === 'asc' ? 'desc' : p === 'desc' ? null : 'asc');
  }, []);

  // ─── Derived values ───────────────────────────────────────────────────────
  const totalPages = Math.ceil(totalLeads / perPage);
  const pageStart  = totalLeads === 0 ? 0 : (pageNo - 1) * perPage + 1;
  const pageEnd    = Math.min(totalLeads, pageNo * perPage);

  type AnyTab = {id: ActiveStatusId; name: string};
  const allTabs: AnyTab[] = [
    {id: 'all',    name: 'All'},
    ...statusTabs,
    {id: 'others', name: 'Others'},
  ];

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />
        <View style={styles.headerTopRow}>
 <Text style={styles.headerTitle}>
  {route?.params?.todaysCallOnly
    ? "Today's Calls"
    : route?.params?.backlogsOnly
    ? 'Backlogs'
    : 'My Leads'}
</Text>    
    {totalLeads > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{totalLeads}</Text>
            </View>
          )}
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Icon name="search" size={16} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, email or phone"
              placeholderTextColor="#94A3B8"
              value={searchTerm}
              onChangeText={setSearchTerm}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoCapitalize="none"
            />
            {searchTerm.length > 0 && (
              <TouchableOpacity onPress={handleClearSearch} style={styles.clearBtn}>
                <Icon name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.searchBtn, !searchTerm && styles.searchBtnDisabled]}
            onPress={handleSearch}
            disabled={!searchTerm}>
            <Icon name="search" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Status Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}>
          {allTabs.map(tab => {
            const active = activeStatusId === tab.id;
            return (
              <TouchableOpacity
                key={String(tab.id)}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => handleSelectStatus(tab.id)}
                activeOpacity={0.7}
                onLayout={e => {
                  tabLayouts.current[String(tab.id)] = {
                    x: e.nativeEvent.layout.x,
                    width: e.nativeEvent.layout.width,
                  };
                }}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.name}</Text>
                {active && <View style={styles.tabUnderline} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Stats bar */}
      {!loading && totalLeads > 0 && (
        <View style={styles.statsBar}>
          <Text style={styles.statsText}>{pageStart}–{pageEnd} of {totalLeads} leads</Text>
          <TouchableOpacity style={styles.sortBtn} onPress={toggleSort}>
            <Icon
              name={sortDir === 'asc' ? 'arrow-up' : sortDir === 'desc' ? 'arrow-down' : 'swap-vertical'}
              size={13}
              color={sortDir ? '#1E3A5F' : '#94A3B8'}
            />
            <Text style={[styles.sortText, sortDir ? styles.sortTextActive : null]}>NCD</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* List */}
      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#1E3A5F" />
          <Text style={styles.loaderText}>Loading leads...</Text>
        </View>
      ) : leads.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconWrap}>
            <Icon name="people-outline" size={48} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>No leads found</Text>
          <Text style={styles.emptySubtitle}>
            {activeSearch ? 'Try a different search term' : 'No leads match the selected filter'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={item => item.uuid}
          renderItem={({item}) => (
            <LeadItem
              lead={item}
              onPress={() => navigation.getParent()?.navigate('LeadDetail', {uuid: item.uuid})}
            />
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color="#1E3A5F" />
                <Text style={styles.footerLoaderText}>Loading more...</Text>
              </View>
            ) : totalPages > 1 && pageNo >= totalPages ? (
              <View style={styles.endRow}>
                <View style={styles.endLine} />
                <Text style={styles.endText}>All leads loaded</Text>
                <View style={styles.endLine} />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8FAFC'},
  header: {
    backgroundColor: '#1E3A5F',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 16, paddingHorizontal: 16, overflow: 'hidden',
  },
  headerDecor1: {
    position: 'absolute', top: -50, right: -50,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: '#F4A623', opacity: 0.1,
  },
  headerDecor2: {
    position: 'absolute', bottom: -30, left: -30,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#3B82F6', opacity: 0.12,
  },
  headerTopRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  headerTitle: {fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  countBadge: {backgroundColor: '#F4A623', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3},
  countText: {fontSize: 12, fontWeight: '800', color: '#FFFFFF'},
  searchRow: {flexDirection: 'row', gap: 8},
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 12,
    paddingHorizontal: 12, height: 44, gap: 8,
  },
  searchInput: {flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500'},
  clearBtn: {padding: 2},
  searchBtn: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#F4A623', justifyContent: 'center', alignItems: 'center',
  },
  searchBtnDisabled: {backgroundColor: 'rgba(255,255,255,0.2)'},
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  tabsContent: {paddingHorizontal: 12},
  tab: {paddingHorizontal: 14, paddingVertical: 14, position: 'relative', alignItems: 'center'},
  tabActive: {},
  tabText: {fontSize: 13, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.1},
  tabTextActive: {color: '#1E3A5F', fontWeight: '700'},
  tabUnderline: {
    position: 'absolute', bottom: 0, left: 10, right: 10,
    height: 2.5, backgroundColor: '#F4A623', borderRadius: 2,
  },
  statsBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  statsText: {fontSize: 13, fontWeight: '600', color: '#64748B'},
  sortBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: '#F8FAFC', borderRadius: 8,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  sortText: {fontSize: 12, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.3},
  sortTextActive: {color: '#1E3A5F'},
  listContent: {paddingTop: 12, paddingBottom: 32},
  loaderWrap: {flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12},
  loaderText: {fontSize: 14, color: '#94A3B8', fontWeight: '500'},
  emptyWrap: {flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 12},
  emptyIconWrap: {
    width: 90, height: 90, borderRadius: 28,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  emptyTitle: {fontSize: 18, fontWeight: '700', color: '#334155'},
  emptySubtitle: {fontSize: 14, color: '#94A3B8', fontWeight: '500', textAlign: 'center', lineHeight: 20},
  footerLoader: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 20, gap: 8},
  footerLoaderText: {fontSize: 13, color: '#94A3B8'},
  endRow: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 12},
  endLine: {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
  endText: {fontSize: 12, color: '#CBD5E1', fontWeight: '600'},
});

export default LeadsScreen;
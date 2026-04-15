// src/screens/CallLogsScreen.tsx
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Animated,
  ActivityIndicator,
  Platform,
  TextInput,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import api from '../utils/api';
import qs from 'qs';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CallLogs'>;
};

interface CallLog {
  id: number | string;
  lead_name?: string;
  name?: string;
  phone?: string;
  mobile?: string;
  duration?: string;
  status?: string;       // 'answered' | 'missed' | 'rejected' | etc.
  call_type?: string;
  created_at?: string;
  date?: string;
  project?: string;
  project_name?: string;
}

interface CallLogsResponse {
  call_logs?: CallLog[];
  logs?: CallLog[];
  total_count: number;
  per_page: number;
  current_page?: number;
}

// ─── Call status tabs — different from lead status tabs ───────────────────────
// These match the Vue `status` param values for mobile_crm/call_logs

const CALL_STATUS_TABS = [
  {id: 'all',      name: 'All',       icon: 'call',              color: '#1E3A5F'},
  {id: 'incoming', name: 'Incoming',  icon: 'arrow-down-outline', color: '#6366F1'},
  {id: 'outgoing', name: 'Outgoing',  icon: 'arrow-up-outline',  color: '#3B82F6'},
    {id: 'missed',   name: 'Missed',    icon: 'call-outline',      color: '#EF4444'},

];

type CallStatus = 'all' | 'answered' | 'missed' | 'rejected' | 'incoming' | 'outgoing';

// ─── Status color helpers ─────────────────────────────────────────────────────

const getStatusColor = (status?: string): string => {
  switch ((status || '').toLowerCase()) {
   case 'incoming':  return '#6366F1';
    case 'outgoing':  return '#3B82F6';
        case 'missed':    return '#EF4444';

    default:          return '#94A3B8';
  }
};

const getStatusIcon = (status?: string): string => {
  switch ((status || '').toLowerCase()) {
    case 'incoming':  return 'arrow-down-outline';
    case 'outgoing':  return 'arrow-up-outline';
    case 'missed':    return 'call-outline';
    default:          return 'call-outline';
  }
};

// ─── CallLogItem ──────────────────────────────────────────────────────────────

const CallLogItem: React.FC<{log: CallLog; onPress: () => void}> = ({log, onPress}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn  = () => Animated.spring(scale, {toValue: 0.98, tension: 200, friction: 10, useNativeDriver: true}).start();
  const onPressOut = () => Animated.spring(scale, {toValue: 1,    tension: 200, friction: 10, useNativeDriver: true}).start();

  const name        = log.lead_name || log.name || 'Unknown';
  const phone       = log.phone     || log.mobile || '';
  const date        = log.created_at || log.date || '';
  const status      = log.status    || log.call_type || '';
  const projectName = log.project_name || log.project || '';
  const statusColor = getStatusColor(status);
  const statusIcon  = getStatusIcon(status);

  const initials    = name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();
  const avatarColors = ['#6366F1', '#F4A623', '#10B981', '#EF4444', '#3B82F6', '#8B5CF6'];
  const avatarBg    = avatarColors[name.charCodeAt(0) % avatarColors.length];

  return (
    <Animated.View style={[itemS.wrap, {transform: [{scale}]}]}>
      <TouchableOpacity style={itemS.card} onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>

        {/* Avatar with status indicator */}
        <View style={itemS.avatarWrap}>
          <View style={[itemS.avatar, {backgroundColor: avatarBg}]}>
            <Text style={itemS.avatarText}>{initials}</Text>
          </View>
          <View style={[itemS.statusDot, {backgroundColor: statusColor}]}>
            <Icon name={statusIcon} size={8} color="#FFFFFF" />
          </View>
        </View>

        {/* Content */}
        <View style={itemS.content}>
          <View style={itemS.topRow}>
            <Text style={itemS.name} numberOfLines={1}>{name}</Text>
            {date ? <Text style={itemS.date}>{formatDateTime(date)}</Text> : null}
          </View>

          <View style={itemS.midRow}>
            {phone ? (
              <View style={itemS.phoneRow}>
                <Icon name="call-outline" size={11} color="#94A3B8" />
                <Text style={itemS.phoneText}>{phone}</Text>
              </View>
            ) : null}
            {log.duration ? (
              <View style={itemS.durationRow}>
                <Icon name="time-outline" size={11} color="#94A3B8" />
                <Text style={itemS.durationText}>{log.duration}</Text>
              </View>
            ) : null}
          </View>

          <View style={itemS.bottomRow}>
            {projectName ? (
              <View style={itemS.projectChip}>
                <Icon name="business-outline" size={10} color="#6366F1" />
                <Text style={itemS.projectText} numberOfLines={1}>{projectName}</Text>
              </View>
            ) : null}
            {status ? (
              <View style={[itemS.statusBadge, {backgroundColor: statusColor + '15', borderColor: statusColor + '35'}]}>
                <Icon name={statusIcon} size={10} color={statusColor} />
                <Text style={[itemS.statusText, {color: statusColor}]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <Icon name="chevron-forward" size={16} color="#CBD5E1" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const itemS = StyleSheet.create({
  wrap: {marginHorizontal: 16, marginBottom: 10},
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  avatarWrap: {position: 'relative', flexShrink: 0},
  avatar: {width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center'},
  avatarText: {fontSize: 16, fontWeight: '800', color: '#FFFFFF'},
  statusDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 16, height: 16, borderRadius: 8,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFFFFF',
  },
  content:  {flex: 1, gap: 5},
  topRow:   {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8},
  name:     {fontSize: 15, fontWeight: '700', color: '#1E293B', flex: 1, letterSpacing: -0.1},
  date:     {fontSize: 10, color: '#94A3B8', fontWeight: '500'},
  midRow:   {flexDirection: 'row', gap: 10, flexWrap: 'wrap'},
  phoneRow: {flexDirection: 'row', alignItems: 'center', gap: 3},
  phoneText:{fontSize: 12, color: '#64748B', fontWeight: '500'},
  durationRow: {flexDirection: 'row', alignItems: 'center', gap: 3},
  durationText:{fontSize: 12, color: '#64748B', fontWeight: '500'},
  bottomRow:{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8},
  projectChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#EEF2FF', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  projectText: {fontSize: 11, color: '#6366F1', fontWeight: '600'},
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 6, borderWidth: 1,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  statusText: {fontSize: 11, fontWeight: '700'},
});

function formatDateTime(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {day: '2-digit', month: 'short'}) +
           ' ' + d.toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit', hour12: true});
  } catch { return dateStr; }
}

// ─── DateFilterModal ──────────────────────────────────────────────────────────

const DateFilterModal: React.FC<{
  visible: boolean;
  startDate: string;
  endDate: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onApply: () => void;
  onClear: () => void;
  onClose: () => void;
}> = ({visible, startDate, endDate, onStartChange, onEndChange, onApply, onClear, onClose}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={filterS.overlay}>
      <View style={filterS.sheet}>
        <View style={filterS.handle} />
        <Text style={filterS.title}>Filter by Date</Text>
        <Text style={filterS.label}>Start Date</Text>
        <View style={filterS.inputRow}>
          <Icon name="calendar-outline" size={16} color="#94A3B8" />
          <TextInput
            style={filterS.input}
            value={startDate}
            onChangeText={onStartChange}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#CBD5E1"
            autoCapitalize="none"
          />
        </View>
        <Text style={filterS.label}>End Date</Text>
        <View style={filterS.inputRow}>
          <Icon name="calendar-outline" size={16} color="#94A3B8" />
          <TextInput
            style={filterS.input}
            value={endDate}
            onChangeText={onEndChange}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#CBD5E1"
            autoCapitalize="none"
          />
        </View>
        <View style={filterS.btnRow}>
          <TouchableOpacity style={filterS.clearBtn} onPress={onClear}>
            <Text style={filterS.clearText}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={filterS.applyBtn} onPress={onApply}>
            <Text style={filterS.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

const filterS = StyleSheet.create({
  overlay: {flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end'},
  sheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 20},
  title:  {fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 20},
  label:  {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    paddingHorizontal: 12, height: 46, marginBottom: 16,
  },
  input:    {flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500'},
  btnRow:   {flexDirection: 'row', gap: 12, marginTop: 4},
  clearBtn: {flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center'},
  clearText:{fontSize: 15, fontWeight: '600', color: '#64748B'},
  applyBtn: {flex: 1, height: 48, borderRadius: 12, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center'},
  applyText:{fontSize: 15, fontWeight: '700', color: '#FFFFFF'},
});

// ─── CallLogsScreen ───────────────────────────────────────────────────────────

const CallLogsScreen: React.FC<Props> = ({navigation}) => {
  // ── State ──────────────────────────────────────────────────────────────────
  const [logs,         setLogs]         = useState<CallLog[]>([]);
  const [totalCount,   setTotalCount]   = useState(0);
  const [perPage,      setPerPage]      = useState(20);
  const [pageNo,       setPageNo]       = useState(1);
  const [loading,      setLoading]      = useState(false);
  const [loadingMore,  setLoadingMore]  = useState(false);
  const [activeStatus, setActiveStatus] = useState<CallStatus>('all');
  const [sortDir,      setSortDir]      = useState<'asc' | 'desc' | null>(null);
  const [startDate,    setStartDate]    = useState('');
  const [endDate,      setEndDate]      = useState('');
  const [filterModal,  setFilterModal]  = useState(false);
  // ✅ reloadTick ensures useEffect fires even when tapping the already-active tab
  const [reloadTick,   setReloadTick]   = useState(0);

  // ── Refs ───────────────────────────────────────────────────────────────────
  const headerAnim   = useRef(new Animated.Value(0)).current;
  const tabScrollRef = useRef<ScrollView>(null);
  const tabLayouts   = useRef<{[key: string]: {x: number; width: number}}>({});

  useEffect(() => {
    Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
  }, []);

  useEffect(() => {
    setPageNo(1);
    setLogs([]);
    loadData(1, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStatus, sortDir, startDate, endDate, reloadTick]);

  // Auto-scroll active tab into view
  useEffect(() => {
    const timer = setTimeout(() => {
      const layout = tabLayouts.current[activeStatus];
      if (!layout || !tabScrollRef.current) return;
      tabScrollRef.current.scrollTo({x: Math.max(0, layout.x - 120), animated: true});
    }, 150);
    return () => clearTimeout(timer);
  }, [activeStatus]);

const buildParams = (page: number) => {
  const params: Record<string, any> = {pageNo: page};
  // ✅ Always send status — 'all' for All tab, specific value for others
  params.status = activeStatus;
  if (startDate) params.start_date = startDate;
  if (endDate)   params.end_date   = endDate;
  if (sortDir)   { params.sortKey = 'date'; params.sortDir = sortDir; }
  return params;
};

  const loadData = async (page: number, reset = false) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const res = await api.get<CallLogsResponse>('mobile_crm/call_logs', {
        params: buildParams(page),
        paramsSerializer: (p: any) => qs.stringify(p, {arrayFormat: 'brackets'}),
      });
      const newLogs = res.call_logs || res.logs || [];
      setLogs(prev => reset ? newLogs : [...prev, ...newLogs]);
      setTotalCount(res.total_count || 0);
      setPerPage   (res.per_page   || 20);
    } catch (e) {
      console.log('loadData error:', e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const totalPages = Math.ceil(totalCount / perPage);
    if (!loadingMore && pageNo < totalPages) {
      const next = pageNo + 1;
      setPageNo(next);
      loadData(next);
    }
  };

  const handleSelectStatus = useCallback((status: CallStatus) => {
    setActiveStatus(status);
    setSortDir(null);
    // ✅ Always increment — fires useEffect even when same tab tapped again
    setReloadTick(t => t + 1);
  }, []);

  const toggleSort = useCallback(() => {
    setSortDir(p => p === 'asc' ? 'desc' : p === 'desc' ? null : 'asc');
  }, []);

  const handleApplyFilter = useCallback(() => {
    setFilterModal(false);
    // useEffect on startDate/endDate will trigger reload
  }, []);

  const handleClearFilter = useCallback(() => {
    setStartDate('');
    setEndDate('');
    setFilterModal(false);
  }, []);

  // ── Derived ────────────────────────────────────────────────────────────────
  const totalPages = Math.ceil(totalCount / perPage);
  const pageStart  = totalCount === 0 ? 0 : (pageNo - 1) * perPage + 1;
  const pageEnd    = Math.min(totalCount, pageNo * perPage);
  const hasDateFilter = !!(startDate || endDate);
  const activeTabData = CALL_STATUS_TABS.find(t => t.id === activeStatus);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* ── Header ── */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.decor1} />
        <View style={styles.decor2} />

        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerMid}>
            <Text style={styles.headerTitle}>Call Logs</Text>
            <Text style={styles.headerSub}>Your call history</Text>
          </View>

          <View style={styles.headerActions}>
            {/* Date filter button — highlights amber when filter active */}
            <TouchableOpacity
              style={[styles.filterBtn, hasDateFilter && styles.filterBtnActive]}
              onPress={() => setFilterModal(true)}>
              <Icon name="calendar" size={16} color={hasDateFilter ? '#1E3A5F' : '#FFFFFF'} />
            </TouchableOpacity>

            {totalCount > 0 && (
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{totalCount}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Active date filter indicator */}
        {hasDateFilter && (
          <View style={styles.filterIndicator}>
            <Icon name="calendar-outline" size={12} color="#F4A623" />
            <Text style={styles.filterIndicatorText}>
              {startDate || '…'} → {endDate || '…'}
            </Text>
            <TouchableOpacity onPress={handleClearFilter}>
              <Icon name="close-circle" size={14} color="#F4A623" />
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* ── Status Tabs (call-specific: All / Answered / Missed / Rejected / Incoming / Outgoing) ── */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}>
          {CALL_STATUS_TABS.map(tab => {
            const active = activeStatus === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => handleSelectStatus(tab.id as CallStatus)}
                activeOpacity={0.7}
                onLayout={e => {
                  tabLayouts.current[tab.id] = {
                    x: e.nativeEvent.layout.x,
                    width: e.nativeEvent.layout.width,
                  };
                }}>
                {active && (
                  <View style={[styles.tabIconWrap, {backgroundColor: tab.color + '20'}]}>
                    <Icon name={tab.icon} size={12} color={tab.color} />
                  </View>
                )}
                <Text style={[styles.tabText, active && {color: tab.color, fontWeight: '700'}]}>
                  {tab.name}
                </Text>
                {active && <View style={[styles.tabUnderline, {backgroundColor: tab.color}]} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Stats bar ── */}
      {!loading && totalCount > 0 && (
        <View style={styles.statsBar}>
          <View style={styles.statsLeft}>
            {activeTabData && (
              <View style={[styles.statsIconWrap, {backgroundColor: activeTabData.color + '15'}]}>
                <Icon name={activeTabData.icon} size={12} color={activeTabData.color} />
              </View>
            )}
            <Text style={styles.statsText}>{pageStart}–{pageEnd} of {totalCount} logs</Text>
          </View>
          <TouchableOpacity style={styles.sortBtn} onPress={toggleSort}>
            <Icon
              name={sortDir === 'asc' ? 'arrow-up' : sortDir === 'desc' ? 'arrow-down' : 'swap-vertical'}
              size={13}
              color={sortDir ? '#1E3A5F' : '#94A3B8'}
            />
            <Text style={[styles.sortText, sortDir ? styles.sortActive : null]}>Date</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── List / States ── */}
      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#1E3A5F" />
          <Text style={styles.loaderText}>Loading call logs...</Text>
        </View>
      ) : logs.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Icon name="call-outline" size={48} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>No Call Logs</Text>
          <Text style={styles.emptySub}>
            {hasDateFilter ? 'No logs for the selected date range' : 'No call logs found'}
          </Text>
          {hasDateFilter && (
            <TouchableOpacity style={styles.clearFilterBtn} onPress={handleClearFilter}>
              <Text style={styles.clearFilterText}>Clear Date Filter</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => (
            <CallLogItem
              log={item}
              onPress={() => {
                // Navigate to lead detail if uuid exists
                if ((item as any).lead_uuid || (item as any).uuid) {
                  navigation.navigate('LeadDetail', {uuid: (item as any).lead_uuid || (item as any).uuid});
                }
              }}
            />
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerRow}>
                <ActivityIndicator size="small" color="#1E3A5F" />
                <Text style={styles.footerText}>Loading more...</Text>
              </View>
            ) : totalPages > 1 && pageNo >= totalPages ? (
              <View style={styles.endRow}>
                <View style={styles.endLine} />
                <Text style={styles.endText}>All logs loaded</Text>
                <View style={styles.endLine} />
              </View>
            ) : null
          }
        />
      )}

      {/* ── Date Filter Modal ── */}
      <DateFilterModal
        visible={filterModal}
        startDate={startDate}
        endDate={endDate}
        onStartChange={setStartDate}
        onEndChange={setEndDate}
        onApply={handleApplyFilter}
        onClear={handleClearFilter}
        onClose={() => setFilterModal(false)}
      />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8FAFC'},

  header: {
    backgroundColor: '#1E3A5F',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 16, paddingHorizontal: 16,
    overflow: 'hidden',
  },
  decor1: {
    position: 'absolute', top: -50, right: -50,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: '#F4A623', opacity: 0.1,
  },
  decor2: {
    position: 'absolute', bottom: -30, left: -30,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#3B82F6', opacity: 0.12,
  },
  headerRow:    {flexDirection: 'row', alignItems: 'center', gap: 12},
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerMid:    {flex: 1},
  headerTitle:  {fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerSub:    {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 1},
  headerActions:{flexDirection: 'row', alignItems: 'center', gap: 8},
  filterBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  filterBtnActive: {backgroundColor: '#F4A623'},
  countBadge:   {backgroundColor: '#F4A623', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3},
  countText:    {fontSize: 12, fontWeight: '800', color: '#FFFFFF'},

  filterIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 10,
    backgroundColor: 'rgba(244,166,35,0.12)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(244,166,35,0.25)',
    alignSelf: 'flex-start',
  },
  filterIndicatorText: {fontSize: 12, color: '#F4A623', fontWeight: '600'},

  // Tabs — call-specific
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  tabsContent: {paddingHorizontal: 8},
  tab: {
    paddingHorizontal: 12, paddingVertical: 12,
    position: 'relative', alignItems: 'center',
    flexDirection: 'row', gap: 5,
  },
  tabActive: {},
  tabIconWrap: {width: 18, height: 18, borderRadius: 5, justifyContent: 'center', alignItems: 'center'},
  tabText:     {fontSize: 13, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.1},
  tabUnderline:{
    position: 'absolute', bottom: 0, left: 8, right: 8,
    height: 2.5, borderRadius: 2,
  },

  // Stats bar
  statsBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  statsLeft:    {flexDirection: 'row', alignItems: 'center', gap: 8},
  statsIconWrap:{width: 22, height: 22, borderRadius: 6, justifyContent: 'center', alignItems: 'center'},
  statsText:    {fontSize: 13, fontWeight: '600', color: '#64748B'},
  sortBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: '#F8FAFC', borderRadius: 8,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  sortText:   {fontSize: 12, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.3},
  sortActive: {color: '#1E3A5F'},

  listContent: {paddingTop: 12, paddingBottom: 32},

  loaderWrap:  {flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12},
  loaderText:  {fontSize: 14, color: '#94A3B8', fontWeight: '500'},

  emptyWrap:   {flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 12},
  emptyIcon:   {
    width: 90, height: 90, borderRadius: 28,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  emptyTitle:  {fontSize: 18, fontWeight: '700', color: '#334155'},
  emptySub:    {fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20},
  clearFilterBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#1E3A5F', borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 10, marginTop: 4,
  },
  clearFilterText: {fontSize: 13, fontWeight: '700', color: '#FFFFFF'},

  footerRow:  {flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 20, gap: 8},
  footerText: {fontSize: 13, color: '#94A3B8'},
  endRow:     {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 12},
  endLine:    {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
  endText:    {fontSize: 12, color: '#CBD5E1', fontWeight: '600'},
});

export default CallLogsScreen;
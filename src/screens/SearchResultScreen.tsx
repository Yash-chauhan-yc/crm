// src/screens/SearchResultsScreen.tsx
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Animated,
  ActivityIndicator,
  Alert,
  Platform,
  TextInput,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../types';
import api from '../utils/api';
import qs from 'qs';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SearchResults'>;
  route: RouteProp<RootStackParamList, 'SearchResults'>;
};

interface Lead {
  uuid: string;
  name: string;
  mobile?: string;
  phone?: string;
  project?: string;
  project_name?: string;
  source?: string;
  source_name?: string;
  status?: string;
  status_name?: string;
  status_color?: string;
  ncd?: string;
  next_call_date?: string;
}

// ─── LeadItem ─────────────────────────────────────────────────────────────────

const LeadItem: React.FC<{lead: Lead; onPress: () => void}> = ({lead, onPress}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePressIn  = () => Animated.spring(scale, {toValue: 0.98, tension: 200, friction: 10, useNativeDriver: true}).start();
  const handlePressOut = () => Animated.spring(scale, {toValue: 1,    tension: 200, friction: 10, useNativeDriver: true}).start();

  const initials    = (lead.name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const avatarColors = ['#6366F1', '#F4A623', '#10B981', '#EF4444', '#3B82F6', '#8B5CF6', '#EC4899'];
  const avatarBg    = avatarColors[(lead.name || '').charCodeAt(0) % avatarColors.length];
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
              <View style={itemStyles.chip}>
                <Icon name="business-outline" size={10} color="#6366F1" />
                <Text style={[itemStyles.chipText, {color: '#6366F1'}]} numberOfLines={1}>{projectName}</Text>
              </View>
            ) : null}
            {sourceName ? (
              <View style={[itemStyles.chip, itemStyles.sourceChip]}>
                <Icon name="globe-outline" size={10} color="#10B981" />
                <Text style={[itemStyles.chipText, {color: '#10B981'}]} numberOfLines={1}>{sourceName}</Text>
              </View>
            ) : null}
          </View>

          <View style={itemStyles.bottomRow}>
            {phone ? (
              <View style={itemStyles.phoneRow}>
                <Icon name="call-outline" size={11} color="#94A3B8" />
                <Text style={itemStyles.phoneText}>{phone}</Text>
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
                <Text style={[itemStyles.statusText, {color: lead.status_color || '#94A3B8'}]}>{statusName}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Icon name="chevron-forward" size={16} color="#CBD5E1" />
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
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#EEF2FF', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  sourceChip: {backgroundColor: '#ECFDF5'},
  chipText: {fontSize: 11, fontWeight: '600'},
  bottomRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8},
  phoneRow: {flexDirection: 'row', alignItems: 'center', gap: 4},
  phoneText: {fontSize: 12, color: '#94A3B8', fontWeight: '500'},
  statusBadge: {borderRadius: 6, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 2},
  statusText: {fontSize: 11, fontWeight: '700'},
});

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {day: '2-digit', month: 'short'});
  } catch { return dateStr; }
}

// ─── SaveSearchModal ──────────────────────────────────────────────────────────

const SaveSearchModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  saving: boolean;
}> = ({visible, onClose, onSave, saving}) => {
  const [name, setName] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={saveStyles.overlay}>
        <View style={saveStyles.sheet}>
          <View style={saveStyles.handle} />
          <Text style={saveStyles.title}>Save This Search</Text>
          <Text style={saveStyles.sub}>Give it a name to find it quickly later</Text>
          <TextInput
            style={saveStyles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Hot Leads Mumbai"
            placeholderTextColor="#94A3B8"
            autoFocus
          />
          <View style={saveStyles.btnRow}>
            <TouchableOpacity style={saveStyles.cancelBtn} onPress={onClose}>
              <Text style={saveStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[saveStyles.saveBtn, (!name.trim() || saving) && saveStyles.saveBtnDisabled]}
              onPress={() => name.trim() && onSave(name.trim())}
              disabled={!name.trim() || saving}>
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={saveStyles.saveText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const saveStyles = StyleSheet.create({
  overlay: {flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end'},
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 20},
  title: {fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 4},
  sub:   {fontSize: 13, color: '#94A3B8', marginBottom: 18},
  input: {
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    padding: 14, fontSize: 15, color: '#1E293B',
    fontWeight: '500', marginBottom: 20,
  },
  btnRow:    {flexDirection: 'row', gap: 12},
  cancelBtn: {flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center'},
  cancelText: {fontSize: 15, fontWeight: '600', color: '#64748B'},
  saveBtn:   {flex: 1, height: 48, borderRadius: 12, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center'},
  saveBtnDisabled: {opacity: 0.5},
  saveText:  {fontSize: 15, fontWeight: '700', color: '#FFFFFF'},
});

// ─── SearchResultsScreen ──────────────────────────────────────────────────────

const SearchResultsScreen: React.FC<Props> = ({navigation, route}) => {
  const {searchParams, ssId, title} = (route.params || {}) as any;

  const [leads,       setLeads]       = useState<Lead[]>([]);
  const [totalLeads,  setTotalLeads]  = useState(0);
  const [perPage,     setPerPage]     = useState(20);
  const [pageNo,      setPageNo]      = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortDir,     setSortDir]     = useState<'asc' | 'desc' | null>(null);

  const [saveModal,   setSaveModal]   = useState(false);
  const [saving,      setSaving]      = useState(false);

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
    loadData(1, true);
  }, []);

  useEffect(() => {
    if (!loading) {
      setPageNo(1);
      setLeads([]);
      loadData(1, true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortDir]);

  const buildParams = useCallback((page: number) => {
    const params: Record<string, any> = {as: true, page};
    if (ssId) {
      params.ss_id = ssId;
    } else if (searchParams) {
      Object.assign(params, searchParams);
    }
    if (sortDir) {
      params.key  = 'ncd';
      params.sort = sortDir;
    }
    return params;
  }, [ssId, searchParams, sortDir]);

  const loadData = async (page: number, reset = false) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const res = await api.get<{leads: Lead[]; count: number; per_page: number}>('mobile_crm/leads', {
        params: buildParams(page),
        paramsSerializer: (p: any) => qs.stringify(p, {arrayFormat: 'brackets'}),
      });
      const newLeads = res.leads || [];
      setLeads(prev => reset ? newLeads : [...prev, ...newLeads]);
      setTotalLeads(res.count    || 0);
      setPerPage   (res.per_page || 20);
    } catch (e) {
      console.log('loadData error:', e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const totalPages = Math.ceil(totalLeads / perPage);
    if (!loadingMore && pageNo < totalPages) {
      const next = pageNo + 1;
      setPageNo(next);
      loadData(next);
    }
  };

  const toggleSort = () => setSortDir(p => p === 'asc' ? 'desc' : p === 'desc' ? null : 'asc');

  const handleSaveSearch = async (name: string) => {
    setSaving(true);
    try {
      await api.post('mobile_crm/saved_searches', {
        saved_search: {name, params: searchParams || {}},
      });
      setSaveModal(false);
      Alert.alert('Saved!', `"${name}" saved successfully.`);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not save search.');
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(totalLeads / perPage);
  const pageStart  = totalLeads === 0 ? 0 : (pageNo - 1) * perPage + 1;
  const pageEnd    = Math.min(totalLeads, pageNo * perPage);

  // Can save only if it's a fresh search (not from saved search) and has results
  const canSave = !ssId && totalLeads > 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitles}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title || 'Search Results'}
            </Text>
            {totalLeads > 0 && (
              <Text style={styles.headerSub}>{totalLeads} lead{totalLeads !== 1 ? 's' : ''} found</Text>
            )}
          </View>
          {canSave && (
            <TouchableOpacity style={styles.saveBtn} onPress={() => setSaveModal(true)}>
              <Icon name="bookmark-outline" size={16} color="#F4A623" />
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Stats bar */}
      {!loading && totalLeads > 0 && (
        <View style={styles.statsBar}>
          <Text style={styles.statsText}>{pageStart}–{pageEnd} of {totalLeads} results</Text>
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
          <Text style={styles.loaderText}>Searching leads...</Text>
        </View>
      ) : leads.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconWrap}>
            <Icon name="search-outline" size={52} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>No Results</Text>
          <Text style={styles.emptySub}>Try adjusting your search filters</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={16} color="#FFFFFF" />
            <Text style={styles.emptyBtnText}>Modify Search</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={item => item.uuid}
          renderItem={({item}) => (
            <LeadItem
              lead={item}
              onPress={() => navigation.navigate('LeadDetail', {uuid: item.uuid})}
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
                <Text style={styles.footerText}>Loading more...</Text>
              </View>
            ) : totalPages > 1 && pageNo >= totalPages ? (
              <View style={styles.endRow}>
                <View style={styles.endLine} />
                <Text style={styles.endText}>All results loaded</Text>
                <View style={styles.endLine} />
              </View>
            ) : null
          }
        />
      )}

      {/* Save Search Modal */}
      <SaveSearchModal
        visible={saveModal}
        onClose={() => setSaveModal(false)}
        onSave={handleSaveSearch}
        saving={saving}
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
  headerDecor1: {
    position: 'absolute', top: -40, right: -40,
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: '#F4A623', opacity: 0.1,
  },
  headerDecor2: {
    position: 'absolute', bottom: -20, left: -20,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#3B82F6', opacity: 0.12,
  },
  headerRow:    {flexDirection: 'row', alignItems: 'center', gap: 12},
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitles: {flex: 1},
  headerTitle:  {fontSize: 19, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerSub:    {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2},
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(244,166,35,0.15)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(244,166,35,0.3)',
  },
  saveBtnText: {fontSize: 13, color: '#F4A623', fontWeight: '700'},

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
  sortText:       {fontSize: 12, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.3},
  sortTextActive: {color: '#1E3A5F'},

  listContent:  {paddingTop: 12, paddingBottom: 32},
  loaderWrap:   {flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12},
  loaderText:   {fontSize: 14, color: '#94A3B8', fontWeight: '500'},

  emptyWrap: {flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 12},
  emptyIconWrap: {
    width: 96, height: 96, borderRadius: 28,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  emptyTitle: {fontSize: 20, fontWeight: '800', color: '#334155'},
  emptySub:   {fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20},
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1E3A5F', borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 12, marginTop: 8,
  },
  emptyBtnText: {fontSize: 14, fontWeight: '700', color: '#FFFFFF'},

  footerLoader: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 20, gap: 8},
  footerText:   {fontSize: 13, color: '#94A3B8'},
  endRow:       {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 12},
  endLine:      {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
  endText:      {fontSize: 12, color: '#CBD5E1', fontWeight: '600'},
});

export default SearchResultsScreen;
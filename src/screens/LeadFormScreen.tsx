// src/screens/LeadFormScreen.tsx
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import api from '../utils/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'LeadForm'>;
};

interface TagItem {
  id: number;
  name: string;
}

interface SettingsResponse {
  statuses: TagItem[];
  sources: TagItem[];
  dead_status_ids: number[];
  dead_reasons: {id: number; reason: string}[];
  site_visit_planned_ids: number[];
  reference_source_ids?: number[];
  cp_sources_ids?: number[];
  channel_partners?: TagItem[];
  closing_executives?: TagItem[];
  allowed_fields?: string[];
}

interface LeadSettingsResponse {
  users?: TagItem[];
  projects?: TagItem[];
  reference_source_ids?: number[];
  closing_executives?: TagItem[];
}

interface LeadPayload {
  name: string;
  mobile: string;
  email: string;
  address: string;
  source_id: number | null;
  status_id: number | null;
  dead_reason_id: number | null;
  dead_sub_reason: string;
  project_id: number | null;
  user_id: number | null;
  broker_id: number | null;
  closing_executive: number | null;
  referal_name: string;
  referal_mobile: string;
  ncd: string;
  comment: string;
  tentative_visit_planned: string;
}

// ─── Reusable sub-components ─────────────────────────────────────────────────

// FormInput
const FormInput: React.FC<{
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  required?: boolean;
  error?: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  multiline?: boolean;
  iconName: string;
}> = ({label, value, onChangeText, placeholder, required, error, keyboardType, multiline, iconName}) => (
  <View style={fieldS.wrap}>
    <Text style={fieldS.label}>
      {label}{required && <Text style={fieldS.star}> *</Text>}
    </Text>
    <View style={[fieldS.inputBox, !!error && fieldS.inputError, multiline && fieldS.multilineBox]}>
      <Icon name={iconName} size={15} color={error ? '#EF4444' : '#94A3B8'} />
      <TextInput
        style={[fieldS.input, multiline && fieldS.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#CBD5E1"
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
    {!!error && <Text style={fieldS.errorText}>{error}</Text>}
  </View>
);

const fieldS = StyleSheet.create({
  wrap: {marginBottom: 18},
  label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.3, textTransform: 'uppercase'},
  star:  {color: '#EF4444'},
  inputBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    paddingHorizontal: 12, minHeight: 46,
  },
  inputError: {borderColor: '#EF4444', backgroundColor: '#FFF5F5'},
  multilineBox: {alignItems: 'flex-start', paddingVertical: 10},
  input: {flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500'},
  multilineInput: {minHeight: 70},
  errorText: {fontSize: 11, color: '#EF4444', marginTop: 4, marginLeft: 2},
});

// SelectField — tappable field that opens a modal
const SelectField: React.FC<{
  label: string;
  value?: string;
  placeholder: string;
  required?: boolean;
  error?: string;
  onPress: () => void;
  onClear?: () => void;
  iconName: string;
}> = ({label, value, placeholder, required, error, onPress, onClear, iconName}) => (
  <View style={fieldS.wrap}>
    <Text style={fieldS.label}>
      {label}{required && <Text style={fieldS.star}> *</Text>}
    </Text>
    <TouchableOpacity
      style={[fieldS.inputBox, !!error && fieldS.inputError, {justifyContent: 'space-between'}]}
      onPress={onPress}
      activeOpacity={0.8}>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1}}>
        <Icon name={iconName} size={15} color={error ? '#EF4444' : '#94A3B8'} />
        <Text style={[fieldS.input, !value && {color: '#CBD5E1', fontWeight: '400'}]}>
          {value || placeholder}
        </Text>
      </View>
      {value && onClear ? (
        <TouchableOpacity onPress={onClear} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="close-circle" size={16} color="#94A3B8" />
        </TouchableOpacity>
      ) : (
        <Icon name="chevron-down" size={14} color="#94A3B8" />
      )}
    </TouchableOpacity>
    {!!error && <Text style={fieldS.errorText}>{error}</Text>}
  </View>
);

// SectionHeader
const SectionHeader: React.FC<{title: string; iconName: string}> = ({title, iconName}) => (
  <View style={secS.row}>
    <View style={secS.iconWrap}>
      <Icon name={iconName} size={14} color="#1E3A5F" />
    </View>
    <Text style={secS.title}>{title}</Text>
    <View style={secS.line} />
  </View>
);

const secS = StyleSheet.create({
  row:     {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18, marginTop: 8},
  iconWrap:{width: 26, height: 26, borderRadius: 7, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center'},
  title:   {fontSize: 13, fontWeight: '700', color: '#1E3A5F', letterSpacing: 0.3, textTransform: 'uppercase'},
  line:    {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
});

// PickerModal
const PickerModal: React.FC<{
  visible: boolean;
  title: string;
  items: {id: number; name?: string; reason?: string}[];
  selectedId?: number | null;
  onSelect: (item: any) => void;
  onClose: () => void;
  onSearch?: (q: string) => void;
  searchPlaceholder?: string;
  searching?: boolean;
  noDataText?: string;
}> = ({visible, title, items, selectedId, onSelect, onClose, onSearch, searchPlaceholder, searching, noDataText}) => {
  const [query, setQuery] = useState('');

  const handleQuery = (t: string) => {
    setQuery(t);
    onSearch?.(t);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={pickerS.overlay}>
        <View style={pickerS.sheet}>
          <View style={pickerS.handle} />
          <View style={pickerS.header}>
            <Text style={pickerS.title}>{title}</Text>
            <TouchableOpacity onPress={() => { setQuery(''); onClose(); }}>
              <Icon name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {onSearch && (
            <View style={pickerS.searchBox}>
              <Icon name="search" size={14} color="#94A3B8" />
              <TextInput
                style={pickerS.searchInput}
                value={query}
                onChangeText={handleQuery}
                placeholder={searchPlaceholder || 'Search...'}
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
              />
            </View>
          )}

          {searching ? (
            <View style={pickerS.center}>
              <ActivityIndicator color="#1E3A5F" />
            </View>
          ) : items.length === 0 ? (
            <View style={pickerS.center}>
              <Text style={pickerS.noData}>{noDataText || 'No results'}</Text>
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={i => String(i.id)}
              style={{maxHeight: 340}}
              renderItem={({item}) => {
                const label = item.name || item.reason || '';
                const selected = selectedId === item.id;
                return (
                  <TouchableOpacity
                    style={[pickerS.row, selected && pickerS.rowSelected]}
                    onPress={() => { setQuery(''); onSelect(item); }}>
                    <Text style={[pickerS.rowText, selected && pickerS.rowTextSelected]}>{label}</Text>
                    {selected && <Icon name="checkmark" size={16} color="#1E3A5F" />}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const pickerS = StyleSheet.create({
  overlay: {flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end'},
  sheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14},
  title:  {fontSize: 17, fontWeight: '800', color: '#1E293B'},
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F8FAFC', borderRadius: 10,
    paddingHorizontal: 12, height: 40,
    borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12,
  },
  searchInput: {flex: 1, fontSize: 14, color: '#1E293B'},
  center:  {alignItems: 'center', paddingVertical: 24},
  noData:  {fontSize: 14, color: '#94A3B8'},
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 13, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  rowSelected: {backgroundColor: '#F0F4FF', borderRadius: 8, paddingHorizontal: 8},
  rowText:     {fontSize: 14, color: '#475569', fontWeight: '500'},
  rowTextSelected: {color: '#1E3A5F', fontWeight: '700'},
});

// ─── LeadFormScreen ───────────────────────────────────────────────────────────

const LeadFormScreen: React.FC<Props> = ({navigation}) => {
  // ── Form state ─────────────────────────────────────────────────────────────
  const [name,           setName]           = useState('');
  const [mobile,         setMobile]         = useState('');
  const [email,          setEmail]          = useState('');
  const [address,        setAddress]        = useState('');
  const [referalName,    setReferalName]    = useState('');
  const [referalMobile,  setReferalMobile]  = useState('');
  const [ncd,            setNcd]            = useState('');
  const [comment,        setComment]        = useState('');
  const [deadSubReason,  setDeadSubReason]  = useState('');
  const [tentativeVisit, setTentativeVisit] = useState('');

  // ── Selected items ─────────────────────────────────────────────────────────
  const [selectedSource,  setSelectedSource]  = useState<TagItem | null>(null);
  const [selectedStatus,  setSelectedStatus]  = useState<TagItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<TagItem | null>(null);
  const [selectedUser,    setSelectedUser]    = useState<TagItem | null>(null);
  const [selectedCp,      setSelectedCp]      = useState<TagItem | null>(null);
  const [selectedDeadReason, setSelectedDeadReason] = useState<{id: number; reason: string} | null>(null);
  const [selectedClosingExec, setSelectedClosingExec] = useState<TagItem | null>(null);

  // ── Master data ────────────────────────────────────────────────────────────
  const [statusList,        setStatusList]        = useState<TagItem[]>([]);
  const [sourceList,        setSourceList]        = useState<TagItem[]>([]);
  const [deadReasons,       setDeadReasons]       = useState<{id: number; reason: string}[]>([]);
  const [closingExecutives, setClosingExecutives] = useState<TagItem[]>([]);
  const [deadStatusIds,     setDeadStatusIds]     = useState<number[]>([]);
  const [sitePlanIds,       setSitePlanIds]       = useState<number[]>([]);
  const [referenceIds,      setReferenceIds]      = useState<number[]>([]);
  const [cpSourceIds,       setCpSourceIds]       = useState<number[]>([]);
  const [cpList,            setCpList]            = useState<TagItem[]>([]);
  const [allowedFields,     setAllowedFields]     = useState<string[]>([]);

  // ── Suggest lists ──────────────────────────────────────────────────────────
  const [userList,    setUserList]    = useState<TagItem[]>([]);
  const [projectList, setProjectList] = useState<TagItem[]>([]);
  const [userSearching,    setUserSearching]    = useState(false);
  const [projectSearching, setProjectSearching] = useState(false);

  // ── Validation errors ──────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Modal visibility ───────────────────────────────────────────────────────
  const [sourceModal,   setSourceModal]   = useState(false);
  const [statusModal,   setStatusModal]   = useState(false);
  const [projectModal,  setProjectModal]  = useState(false);
  const [userModal,     setUserModal]     = useState(false);
  const [cpModal,       setCpModal]       = useState(false);
  const [deadModal,     setDeadModal]     = useState(false);
  const [closingModal,  setClosingModal]  = useState(false);

  // ── Other ──────────────────────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const [settingsRes, leadSettingsRes] = await Promise.all([
        api.get<SettingsResponse>('mobile_crm/settings'),
        api.get<LeadSettingsResponse>('mobile_crm/leads/settings').catch(() => ({})) as Promise<LeadSettingsResponse>,
      ]);

      setStatusList(settingsRes.statuses            || []);
      setSourceList(settingsRes.sources             || []);
      setDeadReasons(settingsRes.dead_reasons       || []);
      setDeadStatusIds(settingsRes.dead_status_ids  || []);
      setSitePlanIds(settingsRes.site_visit_planned_ids || []);
      setCpSourceIds(settingsRes.cp_sources_ids     || []);
      setCpList(settingsRes.channel_partners        || []);
      setAllowedFields(settingsRes.allowed_fields   || []);

      const refIds = settingsRes.reference_source_ids
        || leadSettingsRes?.reference_source_ids
        || [];
      setReferenceIds(refIds);

      const ce = settingsRes.closing_executives || leadSettingsRes?.closing_executives || [];
      setClosingExecutives(ce);
    } catch (e) {
      console.log('fetchSettings error:', e);
    }
  };

  const suggestUsers = async (query: string) => {
    if (query.length < 3) { setUserList([]); return; }
    setUserSearching(true);
    try {
      const res = await api.get<{users: TagItem[]}>(`mobile_crm/suggest/users?input_str=${query.trim()}`);
      setUserList(res.users || []);
    } catch { setUserList([]); }
    finally { setUserSearching(false); }
  };

  const suggestProjects = async (query: string) => {
    if (query.length < 3) { setProjectList([]); return; }
    setProjectSearching(true);
    try {
      const res = await api.get<{projects: TagItem[]}>(`mobile_crm/suggest/projects?input_str=${encodeURIComponent(query.trim())}`);
      setProjectList(res.projects || []);
    } catch { setProjectList([]); }
    finally { setProjectSearching(false); }
  };

  // ── Validation ─────────────────────────────────────────────────────────────

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim())           e.name     = 'Full name is required';
    if (!mobile.trim())         e.mobile   = 'Mobile number is required';
    else if (mobile.length < 8) e.mobile   = 'Must be at least 8 digits';
    else if (mobile.length > 15) e.mobile  = 'Must be at most 15 digits';
    if (email && !/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!selectedSource)        e.source   = 'Lead source is required';
    if (!selectedProject)       e.project  = 'Project is required';

    // Dead reason required if dead status selected
    if (selectedStatus && deadStatusIds.includes(selectedStatus.id) && !selectedDeadReason) {
      e.deadReason = 'Dead reason is required';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ─────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!validate()) {
      Alert.alert('Validation Error', 'Please fix the errors before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const lead: LeadPayload = {
        name:                   name.trim(),
        mobile:                 mobile.trim(),
        email:                  email.trim(),
        address:                address.trim(),
        source_id:              selectedSource?.id     || null,
        status_id:              selectedStatus?.id     || null,
        dead_reason_id:         selectedDeadReason?.id || null,
        dead_sub_reason:        deadSubReason.trim(),
        project_id:             selectedProject?.id    || null,
        user_id:                selectedUser?.id       || null,
        broker_id:              selectedCp?.id         || null,
        closing_executive:      selectedClosingExec?.id || null,
        referal_name:           referalName.trim(),
        referal_mobile:         referalMobile.trim(),
        ncd:                    ncd.trim(),
        comment:                comment.trim(),
        tentative_visit_planned: tentativeVisit.trim(),
      };

      await api.post('mobile_crm/leads', {lead});

      Alert.alert('Lead Created!', 'The lead has been created successfully.', [
        {text: 'OK', onPress: () => navigation.replace('Home')},
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not create lead. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Derived flags ──────────────────────────────────────────────────────────

  const isDeadStatus    = !!(selectedStatus && deadStatusIds.includes(selectedStatus.id));
  const isSitePlan      = !!(selectedStatus && sitePlanIds.includes(selectedStatus.id));
  const isRefSource     = !!(selectedSource  && referenceIds.includes(selectedSource.id));
  const isCpSource      = !!(selectedSource  && cpSourceIds.includes(selectedSource.id));
  const showClosingExec = allowedFields.includes('closing_executive');

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.decor1} />
        <View style={styles.decor2} />
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerMid}>
            <Text style={styles.headerTitle}>Create Lead</Text>
            <Text style={styles.headerSub}>Fill in the details below</Text>
          </View>
        </View>
      </Animated.View>

      {/* Form */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* Personal Information */}
        <View style={styles.card}>
          <SectionHeader title="Personal Information" iconName="person" />

          <FormInput
            label="Full Name" value={name} onChangeText={setName}
            placeholder="Enter full name" required
            error={errors.name} iconName="person-outline"
          />
          <FormInput
            label="Mobile Number" value={mobile} onChangeText={setMobile}
            placeholder="Enter mobile number" required keyboardType="phone-pad"
            error={errors.mobile} iconName="call-outline"
          />
          <FormInput
            label="Email Address" value={email} onChangeText={setEmail}
            placeholder="Enter email address" keyboardType="email-address"
            error={errors.email} iconName="mail-outline"
          />
          <FormInput
            label="Address" value={address} onChangeText={setAddress}
            placeholder="Enter address" iconName="location-outline"
          />
        </View>

        {/* Lead Details */}
        <View style={styles.card}>
          <SectionHeader title="Lead Details" iconName="briefcase" />

          {/* Source */}
          <SelectField
            label="Lead Source" required
            value={selectedSource?.name}
            placeholder="Select lead source"
            error={errors.source}
            iconName="globe-outline"
            onPress={() => setSourceModal(true)}
            onClear={() => setSelectedSource(null)}
          />

          {/* Referral fields — show if source is a reference source */}
          {isRefSource && (
            <>
              <FormInput
                label="Referral Name" value={referalName} onChangeText={setReferalName}
                placeholder="Enter referral name" iconName="person-outline"
              />
              <FormInput
                label="Referral Mobile" value={referalMobile} onChangeText={setReferalMobile}
                placeholder="Enter referral mobile" keyboardType="phone-pad"
                iconName="call-outline"
              />
            </>
          )}

          {/* Channel Partner — show if source is CP source */}
          {isCpSource && (
            <SelectField
              label="Channel Partner"
              value={selectedCp?.name}
              placeholder="Select channel partner"
              iconName="people-outline"
              onPress={() => setCpModal(true)}
              onClear={() => setSelectedCp(null)}
            />
          )}

          {/* Status */}
          <SelectField
            label="Lead Status"
            value={selectedStatus?.name}
            placeholder="Select lead status"
            iconName="flag-outline"
            onPress={() => setStatusModal(true)}
            onClear={() => { setSelectedStatus(null); setSelectedDeadReason(null); }}
          />

          {/* Dead reason — show if dead status */}
          {isDeadStatus && (
            <>
              <SelectField
                label="Dead Reason" required
                value={selectedDeadReason?.reason}
                placeholder="Select dead reason"
                error={errors.deadReason}
                iconName="close-circle-outline"
                onPress={() => setDeadModal(true)}
                onClear={() => setSelectedDeadReason(null)}
              />
              <FormInput
                label="Dead Sub Reason" value={deadSubReason} onChangeText={setDeadSubReason}
                placeholder="Enter sub reason (optional)" multiline
                iconName="chatbubble-outline"
              />
            </>
          )}

          {/* Tentative visit — show if site plan status */}
          {isSitePlan && (
            <FormInput
              label="Tentative Visit Planned" value={tentativeVisit} onChangeText={setTentativeVisit}
              placeholder="YYYY-MM-DD HH:MM" iconName="calendar-outline"
            />
          )}

          {/* Assigned To */}
          <Text style={styles.infoText}>(Leave blank to assign to self)</Text>
          <SelectField
            label="Assigned To"
            value={selectedUser?.name}
            placeholder="Type to search users"
            iconName="person-circle-outline"
            onPress={() => setUserModal(true)}
            onClear={() => setSelectedUser(null)}
          />

          {/* Project */}
          <SelectField
            label="Project" required
            value={selectedProject?.name}
            placeholder="Type to search projects"
            error={errors.project}
            iconName="business-outline"
            onPress={() => setProjectModal(true)}
            onClear={() => setSelectedProject(null)}
          />

          {/* Closing Executive */}
          {showClosingExec && (
            <SelectField
              label="Closing Executive"
              value={selectedClosingExec?.name}
              placeholder="Select closing executive"
              iconName="ribbon-outline"
              onPress={() => setClosingModal(true)}
              onClear={() => setSelectedClosingExec(null)}
            />
          )}

          {/* NCD */}
          <FormInput
            label="Next Call Date" value={ncd} onChangeText={setNcd}
            placeholder="YYYY-MM-DD HH:MM" iconName="calendar-outline"
          />

          {/* Comment */}
          <FormInput
            label="Comment" value={comment} onChangeText={setComment}
            placeholder="Add a comment" multiline iconName="chatbubble-outline"
          />
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && {opacity: 0.7}]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.9}>
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Icon name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.submitText}>Save Lead</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{height: 40}} />
      </ScrollView>

      {/* ── Modals ── */}

      <PickerModal
        visible={sourceModal} title="Select Lead Source"
        items={sourceList} selectedId={selectedSource?.id}
        onSelect={item => { setSelectedSource(item); setSourceModal(false); }}
        onClose={() => setSourceModal(false)}
      />
      <PickerModal
        visible={statusModal} title="Select Lead Status"
        items={statusList} selectedId={selectedStatus?.id}
        onSelect={item => { setSelectedStatus(item); setStatusModal(false); }}
        onClose={() => setStatusModal(false)}
      />
      <PickerModal
        visible={deadModal} title="Select Dead Reason"
        items={deadReasons} selectedId={selectedDeadReason?.id}
        onSelect={item => { setSelectedDeadReason(item); setDeadModal(false); }}
        onClose={() => setDeadModal(false)}
      />
      <PickerModal
        visible={cpModal} title="Select Channel Partner"
        items={cpList} selectedId={selectedCp?.id}
        onSelect={item => { setSelectedCp(item); setCpModal(false); }}
        onClose={() => setCpModal(false)}
      />
      <PickerModal
        visible={userModal} title="Assigned To"
        items={userList} selectedId={selectedUser?.id}
        onSelect={item => { setSelectedUser(item); setUserModal(false); }}
        onClose={() => setUserModal(false)}
        onSearch={suggestUsers}
        searchPlaceholder="Type 3+ chars to search users"
        noDataText="Type 3+ characters to search"
        searching={userSearching}
      />
      <PickerModal
        visible={projectModal} title="Select Project"
        items={projectList} selectedId={selectedProject?.id}
        onSelect={item => { setSelectedProject(item); setProjectModal(false); }}
        onClose={() => setProjectModal(false)}
        onSearch={suggestProjects}
        searchPlaceholder="Type 3+ chars to search projects"
        noDataText="Type 3+ characters to search"
        searching={projectSearching}
      />
      <PickerModal
        visible={closingModal} title="Closing Executive"
        items={closingExecutives} selectedId={selectedClosingExec?.id}
        onSelect={item => { setSelectedClosingExec(item); setClosingModal(false); }}
        onClose={() => setClosingModal(false)}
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
    paddingBottom: 18, paddingHorizontal: 16, overflow: 'hidden',
  },
  decor1: {
    position: 'absolute', top: -40, right: -40,
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: '#F4A623', opacity: 0.1,
  },
  decor2: {
    position: 'absolute', bottom: -20, left: -20,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#3B82F6', opacity: 0.12,
  },
  headerRow:  {flexDirection: 'row', alignItems: 'center', gap: 12},
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerMid:  {flex: 1},
  headerTitle:{fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerSub:  {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2},

  scroll:        {flex: 1},
  scrollContent: {padding: 16, paddingBottom: 32},

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18,
    marginBottom: 14,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F1F5F9',
  },

  infoText: {
    fontSize: 12, color: '#94A3B8', fontStyle: 'italic',
    marginTop: -8, marginBottom: 8, marginLeft: 2,
  },

  submitBtn: {
    height: 56, borderRadius: 16,
    backgroundColor: '#1E3A5F',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
    marginTop: 4,
  },
  submitText: {fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3},
});

export default LeadFormScreen;
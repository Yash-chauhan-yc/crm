// src/screens/LeadDetailScreen.tsx
import React, {useEffect, useState, useRef} from 'react';
import {
  View, Text, StyleSheet, StatusBar, TouchableOpacity,
  ScrollView, Animated, ActivityIndicator, Alert,
  Linking, Modal, TextInput, Platform, FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../types';
import api from '../utils/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'LeadDetail'>;
  route: RouteProp<RootStackParamList, 'LeadDetail'>;
};

interface Visit {
  id: number; date: string; comment: string;
  is_visit_executed: boolean; is_postponed: boolean; url?: string;
}
interface MagicField { label_name: string; value: string; }
interface Status { id: number; name: string; }
interface LeadDetail {
  uuid: string; name: string; lead_no: string;
  status: string; status_id: number;
  project: string; source: string; source_id: number;
  mobile: string | null; email: string | null; ncd: string | null;
  created_at: string; updated_at: string; assigned_to: string;
  city: string | null; address: string | null; comments: string;
  dead_reason: string; dead_sub_reason: string | null;
  referal_name: string | null; referal_mobile: string | null;
  conversion_date: string | null; secondary_source_names: string;
  closing_executive_name: string | null; tentative_visit_planned: string | null;
  visits: Visit[] | null; magic_field_values: MagicField[];
  hide_lead_mobile_for_executive: boolean; ctoc_enabled: boolean;
  broker: string | null; broker_detail: {firm_name?: string; mobile?: string} | null;
}

// ─── Pure helpers ─────────────────────────────────────────────────────────────

const waFormatter = (mobile: string | null): string | null => {
  if (!mobile) return null;
  const c = mobile.replace(/\D/g, '');
  return c.length === 10 ? `91${c}` : c;
};

const daysDiff = (d: string): number => {
  try { return Math.floor((Date.now() - new Date(d).getTime()) / 86400000); }
  catch { return 0; }
};

const pad = (n: number) => String(n).padStart(2, '0');
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ─── Sub-components (all defined outside the screen) ─────────────────────────

const InfoRow: React.FC<{label: string; value?: string | null; fullWidth?: boolean}> = ({label, value, fullWidth}) => (
  <View style={[iS.wrap, fullWidth && iS.full]}>
    <Text style={iS.label}>{label}</Text>
    <Text style={iS.value}>{value || '–'}</Text>
  </View>
);
const iS = StyleSheet.create({
  wrap:  {width:'50%', paddingRight:8, marginBottom:20},
  full:  {width:'100%', paddingRight:0},
  label: {fontSize:11, color:'#94A3B8', fontWeight:'600', marginBottom:4, letterSpacing:0.3},
  value: {fontSize:14, color:'#1E293B', fontWeight:'600'},
});

const SectionCard: React.FC<{title: string; iconName: string; children: React.ReactNode}> = ({title, iconName, children}) => (
  <View style={scS.card}>
    <View style={scS.hdr}>
      <View style={scS.icon}><Icon name={iconName} size={14} color="#1E3A5F" /></View>
      <Text style={scS.title}>{title}</Text>
    </View>
    {children}
  </View>
);
const scS = StyleSheet.create({
  card: {backgroundColor:'#FFFFFF', borderRadius:16, marginHorizontal:16, marginBottom:12,
    padding:18, borderWidth:1, borderColor:'#F1F5F9',
    shadowColor:'#1E3A5F', shadowOffset:{width:0,height:2}, shadowOpacity:0.05, shadowRadius:8, elevation:2},
  hdr:  {flexDirection:'row', alignItems:'center', gap:8, marginBottom:16,
    paddingBottom:12, borderBottomWidth:1, borderBottomColor:'#F1F5F9'},
  icon: {width:26, height:26, borderRadius:7, backgroundColor:'#EFF6FF',
    justifyContent:'center', alignItems:'center'},
  title:{fontSize:13, fontWeight:'700', color:'#1E3A5F', letterSpacing:0.2},
});

const ContactBtn: React.FC<{
  icon: string; label: string; color: string;
  onPress: () => void; disabled?: boolean;
}> = ({icon, label, color, onPress, disabled}) => {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <View style={{width:'25%', alignItems:'center', paddingVertical:4}}>
      <TouchableOpacity
        style={[{alignItems:'center', gap:6}, disabled && {opacity:0.35}]}
        onPress={onPress} disabled={disabled} activeOpacity={0.7}
        onPressIn={()  => Animated.spring(scale, {toValue:0.94, tension:200, friction:10, useNativeDriver:true}).start()}
        onPressOut={() => Animated.spring(scale, {toValue:1,    tension:200, friction:10, useNativeDriver:true}).start()}>
        <Animated.View style={{width:48,height:48,borderRadius:14,
          justifyContent:'center',alignItems:'center',
          backgroundColor:color+'15', transform:[{scale}]}}>
          <Icon name={icon} size={22} color={disabled ? '#CBD5E1' : color} />
        </Animated.View>
        <Text style={{fontSize:11, color:'#64748B', fontWeight:'600'}}>{label}</Text>
      </TouchableOpacity>
    </View>
  );
};

// Stepper must be outside DatePickerModal to avoid hook-order issues
const Stepper: React.FC<{
  label: string; val: number; min: number; max: number;
  display?: string; onChange: (v: number) => void;
}> = ({label, val, min, max, display, onChange}) => (
  <View style={dpS.col}>
    <Text style={dpS.sLabel}>{label}</Text>
    <TouchableOpacity onPress={() => onChange(val < max ? val + 1 : min)} style={dpS.btn}>
      <Icon name="chevron-up" size={18} color="#1E3A5F" />
    </TouchableOpacity>
    <View style={dpS.valBox}>
      <Text style={dpS.valText}>{display ?? pad(val)}</Text>
    </View>
    <TouchableOpacity onPress={() => onChange(val > min ? val - 1 : max)} style={dpS.btn}>
      <Icon name="chevron-down" size={18} color="#1E3A5F" />
    </TouchableOpacity>
  </View>
);

const DatePickerModal: React.FC<{
  visible: boolean; title: string; value: string;
  onConfirm: (val: string) => void; onClose: () => void;
}> = ({visible, title, value, onConfirm, onClose}) => {
  const [year,   setYear]   = useState(new Date().getFullYear());
  const [month,  setMonth]  = useState(new Date().getMonth());
  const [day,    setDay]    = useState(new Date().getDate());
  const [hour,   setHour]   = useState(new Date().getHours());
  const [minute, setMinute] = useState(new Date().getMinutes());

  useEffect(() => {
    if (!visible) return;
    const d = value ? new Date(value.replace(' ', 'T')) : new Date();
    setYear(d.getFullYear()); setMonth(d.getMonth()); setDay(d.getDate());
    setHour(d.getHours());    setMinute(d.getMinutes());
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const dim    = new Date(year, month + 1, 0).getDate();
  const safeD  = Math.min(day, dim);
  const result = `${year}-${pad(month+1)}-${pad(safeD)} ${pad(hour)}:${pad(minute)}`;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={dpS.overlay}>
        <View style={dpS.sheet}>
          <View style={dpS.handle} />
          <Text style={dpS.title}>{title}</Text>
          <Text style={dpS.secLabel}>DATE</Text>
          <View style={dpS.row}>
            <Stepper label="Day"   val={safeD} min={1} max={dim} onChange={setDay} />
            <Stepper label="Month" val={month} min={0} max={11}  display={MONTHS[month]} onChange={setMonth} />
            <Stepper label="Year"  val={year}  min={2024} max={2030} display={String(year)} onChange={setYear} />
          </View>
          <Text style={[dpS.secLabel, {marginTop:14}]}>TIME</Text>
          <View style={dpS.row}>
            <Stepper label="Hour"   val={hour}   min={0} max={23} onChange={setHour} />
            <View style={{paddingTop:28}}><Text style={{fontSize:24,fontWeight:'800',color:'#94A3B8'}}>:</Text></View>
            <Stepper label="Minute" val={minute} min={0} max={59} onChange={setMinute} />
          </View>
          <View style={dpS.preview}>
            <Icon name="calendar" size={14} color="#1E3A5F" />
            <Text style={dpS.previewText}>{result}</Text>
          </View>
          <View style={{flexDirection:'row', gap:12}}>
            <TouchableOpacity style={dpS.cancelBtn} onPress={onClose}>
              <Text style={{fontSize:15, fontWeight:'600', color:'#64748B'}}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={dpS.confirmBtn}
              onPress={() => { onConfirm(result); onClose(); }}>
              <Text style={{fontSize:15, fontWeight:'800', color:'#FFFFFF'}}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const dpS = StyleSheet.create({
  overlay:    {flex:1, backgroundColor:'rgba(15,23,42,0.55)', justifyContent:'flex-end'},
  sheet:      {backgroundColor:'#FFFFFF', borderTopLeftRadius:24, borderTopRightRadius:24,
    padding:24, paddingBottom:Platform.OS==='ios'?44:28},
  handle:     {width:40, height:4, borderRadius:2, backgroundColor:'#E2E8F0',
    alignSelf:'center', marginBottom:18},
  title:      {fontSize:17, fontWeight:'800', color:'#1E293B', marginBottom:16},
  secLabel:   {fontSize:11, fontWeight:'700', color:'#94A3B8', letterSpacing:1, marginBottom:10},
  row:        {flexDirection:'row', justifyContent:'center', alignItems:'center', gap:12, marginBottom:4},
  col:        {alignItems:'center', gap:4, minWidth:64},
  sLabel:     {fontSize:11, fontWeight:'600', color:'#94A3B8', marginBottom:2},
  btn:        {width:36, height:36, borderRadius:10, backgroundColor:'#F1F5F9',
    justifyContent:'center', alignItems:'center'},
  valBox:     {width:64, height:44, borderRadius:12, backgroundColor:'#EFF6FF',
    borderWidth:1.5, borderColor:'#BFDBFE', justifyContent:'center', alignItems:'center'},
  valText:    {fontSize:18, fontWeight:'800', color:'#1E3A5F'},
  preview:    {flexDirection:'row', alignItems:'center', gap:8, backgroundColor:'#F0F9FF',
    borderRadius:10, paddingHorizontal:14, paddingVertical:10,
    marginTop:16, marginBottom:20, borderWidth:1, borderColor:'#BAE6FD'},
  previewText:{fontSize:14, fontWeight:'700', color:'#1E3A5F'},
  cancelBtn:  {flex:1, height:48, borderRadius:12, borderWidth:1, borderColor:'#E2E8F0',
    justifyContent:'center', alignItems:'center'},
  confirmBtn: {flex:1, height:48, borderRadius:12, backgroundColor:'#1E3A5F',
    justifyContent:'center', alignItems:'center'},
});

// ─── LeadDetailScreen ─────────────────────────────────────────────────────────
// Add this helper near the top with other pure helpers
const stripHtml = (html: string): string => {
  return html
    .replace(/<br\s*\/?>/gi, '\n')   // <br/> → newline
    .replace(/<[^>]+>/g, '')          // remove all other tags
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
};

const LeadDetailScreen: React.FC<Props> = ({navigation, route}) => {
  const uuid = (route.params as any)?.uuid;

  // ── useState (all first) ──────────────────────────────────────────────────
  const [lead,            setLead]           = useState<LeadDetail | null>(null);
  const [loading,         setLoading]        = useState(true);
  const [updating,        setUpdating]       = useState(false);
  const [statusList,      setStatusList]     = useState<Status[]>([]);
  const [fuComment,       setFuComment]      = useState('');
  const [fuStatusId,      setFuStatusId]     = useState<number | null>(null);
  const [fuNcd,           setFuNcd]          = useState('');
  const [visitDate,       setVisitDate]      = useState('');
  const [visitComment,    setVisitComment]   = useState('');
  const [visitExecuted,   setVisitExecuted]  = useState(false);
  const [visitPostponed,  setVisitPostponed] = useState(false);
  const [showFollowUp,    setShowFollowUp]   = useState(false);
  const [showVisit,       setShowVisit]      = useState(false);
  const [showStatusPicker,setShowStatusPicker] = useState(false);
  const [showNcdPicker,   setShowNcdPicker]  = useState(false);
  const [showVisitPicker, setShowVisitPicker]= useState(false);

  // ── useRef (after useState) ───────────────────────────────────────────────
  const headerAnim  = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  // ── useEffect ────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchLead();
    fetchStatuses();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── API functions ─────────────────────────────────────────────────────────

  const fetchLead = async () => {
    try {
      const res = await api.get<{lead: LeadDetail}>(`mobile_crm/leads/${uuid}`);
      setLead(res.lead);
      Animated.sequence([
        Animated.timing(headerAnim,  {toValue:1, duration:400, useNativeDriver:true}),
        Animated.timing(contentAnim, {toValue:1, duration:400, useNativeDriver:true}),
      ]).start();
    } catch {
      Alert.alert('Error', 'Could not load lead details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatuses = async () => {
    try {
      const res = await api.get<{statuses: Status[]}>('mobile_crm/settings');
      setStatusList(res.statuses || []);
    } catch {}
  };

  // State is passed as args at call time — no stale closure
  const submitFollowUp = async (
    comment: string, statusId: number | null, ncd: string,
  ) => {
    if (!lead) { Alert.alert('Error', 'Lead not loaded.'); return; }
    const params: Record<string, any> = {};
    if (comment)  params.comment   = comment;
    if (statusId) params.status_id = statusId;
    if (ncd)      params.ncd       = ncd;
    if (!Object.keys(params).length) {
      Alert.alert('Nothing to update', 'Fill in at least one field first.');
      return;
    }
    setUpdating(true);
    try {
      const res = await api.put<{lead: LeadDetail}>(
        `mobile_crm/leads/${lead.uuid}`, {lead: params},
      );
      setLead(res.lead);
      setFuComment(''); setFuStatusId(null); setFuNcd('');
      setShowFollowUp(false);
      Alert.alert('✓ Updated', 'Lead updated successfully.');
    } catch {
      Alert.alert('Error', 'Could not update lead.');
    } finally {
      setUpdating(false);
    }
  };

  const submitVisit = async (
    date: string, comment: string, executed: boolean, postponed: boolean,
  ) => {
    if (!lead) { Alert.alert('Error', 'Lead not loaded.'); return; }
    if (!date.trim()) { Alert.alert('Required', 'Please select a visit date.'); return; }
    setUpdating(true);
    try {
      const res = await api.put<{lead: LeadDetail}>(
        `mobile_crm/leads/${lead.uuid}`,
        {lead: {visits_attributes: [{
          date: date.trim(),
          comment: comment.trim() || null,
          is_visit_executed: executed,
          is_postponed: postponed,
        }]}},
      );
      setLead(res.lead);
      setVisitDate(''); setVisitComment('');
      setVisitExecuted(false); setVisitPostponed(false);
      setShowVisit(false);
      Alert.alert('✓ Visit Added', 'Visit logged successfully.');
    } catch {
      Alert.alert('Error', 'Could not add visit.');
    } finally {
      setUpdating(false);
    }
  };

  const handleCall = () => {
    if (!lead?.mobile) return;
    api.post(`mobile_crm/leads/${lead.uuid}/log_call_attempt`, {}).catch(() => {});
    Linking.openURL(`tel:${lead.mobile}`);
  };
  const handleSMS      = () => { if (lead?.mobile) Linking.openURL(`sms:${lead.mobile}`); };
  const handleEmail    = () => { if (lead?.email)  Linking.openURL(`mailto:${lead.email}`); };
  const handleWhatsApp = () => {
    const w = waFormatter(lead?.mobile || null);
    if (w) Linking.openURL(`https://wa.me/${w}`);
  };

  // ── Early returns AFTER all hooks ────────────────────────────────────────

  if (loading) return (
    <View style={s.loaderFull}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />
      <ActivityIndicator size="large" color="#1E3A5F" />
      <Text style={s.loaderText}>Loading lead...</Text>
    </View>
  );

  if (!lead) return (
    <View style={s.loaderFull}>
      <Icon name="alert-circle-outline" size={48} color="#CBD5E1" />
      <Text style={s.loaderText}>Lead not found</Text>
    </View>
  );

  const waNum        = waFormatter(lead.mobile);
  const daysAgo      = daysDiff(lead.updated_at);
  const fuStatusName = statusList.find(st => st.id === fuStatusId)?.name;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* Header */}
      <Animated.View style={[s.header, {opacity: headerAnim}]}>
        <View style={s.d1} /><View style={s.d2} />
        <View style={s.hRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Icon name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{flex:1}}>
            <Text style={s.hName} numberOfLines={1}>{lead.name}</Text>
            <Text style={s.hLeadNo}>{lead.lead_no}</Text>
          </View>
          <View style={s.sourceBadge}>
            <Text style={s.sourceBadgeText}>{lead.source}</Text>
          </View>
        </View>
        <View style={s.hMeta}>
          <View style={s.statusPill}>
            <View style={s.statusDot} />
            <Text style={s.statusPillText}>{lead.status}</Text>
          </View>
          <Text style={s.updatedText}>Updated {lead.updated_at} · {daysAgo}d ago</Text>
        </View>
      </Animated.View>

      <Animated.ScrollView
        style={{flex:1}}
        contentContainerStyle={{paddingTop:16, paddingBottom:32}}
        showsVerticalScrollIndicator={false}>

        {/* Contact bar */}
        <View style={s.contactBar}>
          <ContactBtn icon="call"          label="Call"      color="#10B981" onPress={handleCall}      disabled={!lead.mobile} />
          <ContactBtn icon="chatbubble"    label="SMS"       color="#3B82F6" onPress={handleSMS}       disabled={!lead.mobile} />
          <ContactBtn icon="mail"          label="Email"     color="#6366F1" onPress={handleEmail}     disabled={!lead.email} />
          <ContactBtn icon="logo-whatsapp" label="WhatsApp"  color="#25D366" onPress={handleWhatsApp}  disabled={!waNum} />
        </View>

        {/* Lead Info */}
        <SectionCard title="Lead Information" iconName="person">
          <View style={{flexDirection:'row', flexWrap:'wrap'}}>
            <InfoRow label="Client Name"    value={lead.name}       fullWidth />
            <InfoRow label="Created At"     value={lead.created_at} />
            <InfoRow label="Lead ID"        value={lead.lead_no} />
            <InfoRow label="Project"        value={lead.project} />
            <InfoRow label="Assigned To"    value={lead.assigned_to} />
            <InfoRow label="Email"          value={lead.email} />
            <InfoRow label="Mobile"         value={lead.hide_lead_mobile_for_executive ? '••••••••••' : lead.mobile} />
            <InfoRow label="Next Call Date" value={lead.ncd} />
            {lead.closing_executive_name && <InfoRow label="Closing Executive"   value={lead.closing_executive_name} />}
            <InfoRow label="City"           value={lead.city} />
            <InfoRow label="Address"        value={lead.address} fullWidth />
            {lead.conversion_date     && <InfoRow label="Conversion Date"    value={lead.conversion_date} />}
            {!!lead.secondary_source_names && <InfoRow label="Secondary Source" value={lead.secondary_source_names.split(',').join(', ')} fullWidth />}
            {lead.visits && lead.visits.length > 0 && <InfoRow label="Total Visits" value={`${lead.visits.length} Visit(s)`} />}
            {lead.dead_reason     && <InfoRow label="Dead Reason"       value={lead.dead_reason} />}
            {lead.dead_sub_reason && <InfoRow label="Dead Sub Reason"   value={lead.dead_sub_reason} fullWidth />}
            {lead.tentative_visit_planned && <InfoRow label="Tentative Visit" value={lead.tentative_visit_planned} />}
            {lead.referal_name    && <InfoRow label="Referral Name"     value={lead.referal_name} />}
            {lead.referal_mobile  && <InfoRow label="Referral Mobile"   value={lead.referal_mobile} />}
            {lead.broker          && <InfoRow label="Broker"            value={lead.broker} />}
            {lead.broker_detail?.firm_name && <InfoRow label="Broker Firm"   value={lead.broker_detail.firm_name} />}
            {lead.broker_detail?.mobile    && <InfoRow label="Broker Number" value={lead.broker_detail.mobile} />}
          </View>
          {lead.magic_field_values.length > 0 && (
            <>
              <View style={{flexDirection:'row', alignItems:'center', gap:8, marginVertical:16}}>
                <View style={{flex:1, height:1, backgroundColor:'#F1F5F9'}} />
                <Text style={{fontSize:10, fontWeight:'700', color:'#94A3B8', letterSpacing:1.5}}>CUSTOM FIELDS</Text>
                <View style={{flex:1, height:1, backgroundColor:'#F1F5F9'}} />
              </View>
              <View style={{flexDirection:'row', flexWrap:'wrap'}}>
                {lead.magic_field_values.map((mf, i) => <InfoRow key={i} label={mf.label_name} value={mf.value} />)}
              </View>
            </>
          )}
        </SectionCard>

        {!!lead.comments && (
          <SectionCard title="Comments" iconName="chatbubbles">
            <Text style={{fontSize:14, color:'#475569', lineHeight:22}}>{stripHtml(lead.comments)}</Text>
          </SectionCard>
        )}

        {/* Actions */}
        <SectionCard title="Actions" iconName="flash">
          <View style={{flexDirection:'row', gap:12}}>
            <TouchableOpacity
              style={[s.panelBtn, {backgroundColor:'#EFF6FF', borderColor:'#BFDBFE'}]}
              onPress={() => setShowFollowUp(true)} activeOpacity={0.85}>
              {(fuStatusId || fuNcd || fuComment) ? <View style={s.panelDot} /> : null}
              <View style={[s.panelIcon, {backgroundColor:'#3B82F6'}]}>
                <Icon name="call" size={18} color="#FFFFFF" />
              </View>
              <Text style={[s.panelTitle, {color:'#1D4ED8'}]}>Add / Follow Up</Text>
              <Text style={s.panelSub}>Status · NCD · Comment</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.panelBtn, {backgroundColor:'#F0FDF4', borderColor:'#BBF7D0'}]}
              onPress={() => setShowVisit(true)} activeOpacity={0.85}>
              {visitDate ? <View style={[s.panelDot, {backgroundColor:'#10B981'}]} /> : null}
              <View style={[s.panelIcon, {backgroundColor:'#10B981'}]}>
                <Icon name="navigate" size={18} color="#FFFFFF" />
              </View>
              <Text style={[s.panelTitle, {color:'#065F46'}]}>Add / Visit</Text>
              <Text style={s.panelSub}>Date · Notes · Status</Text>
            </TouchableOpacity>
          </View>
        </SectionCard>

        <View style={{height:32}} />
      </Animated.ScrollView>

      {/* ═══ FOLLOW-UP MODAL ═══ */}
      <Modal visible={showFollowUp} transparent animationType="slide">
        <View style={m.overlay}>
          <View style={[m.sheet, {maxHeight:'90%'}]}>
            <View style={m.handle} />
            <View style={m.sheetHdr}>
              <View style={[m.sheetIcon, {backgroundColor:'#DBEAFE'}]}>
                <Icon name="call" size={16} color="#3B82F6" />
              </View>
              <Text style={m.sheetTitle}>Add / Follow Up</Text>
              <TouchableOpacity onPress={() => setShowFollowUp(false)} style={m.closeBtn}>
                <Icon name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              <Text style={m.fieldLabel}>Update Status</Text>
              <TouchableOpacity style={m.selectRow} onPress={() => setShowStatusPicker(true)}>
                <Icon name="flag-outline" size={16} color="#64748B" />
                <Text style={[m.selectText, fuStatusName ? m.selectFilled : null]}>
                  {fuStatusName || 'Select status...'}
                </Text>
                <Icon name="chevron-down" size={14} color="#94A3B8" />
              </TouchableOpacity>
              {fuStatusId ? (
                <TouchableOpacity onPress={() => setFuStatusId(null)} style={m.clearRow}>
                  <Icon name="close-circle-outline" size={13} color="#94A3B8" />
                  <Text style={m.clearText}>Clear status</Text>
                </TouchableOpacity>
              ) : null}

              <Text style={m.fieldLabel}>Update NCD</Text>
              <TouchableOpacity style={m.selectRow} onPress={() => setShowNcdPicker(true)}>
                <Icon name="calendar-outline" size={16} color="#64748B" />
                <Text style={[m.selectText, fuNcd ? m.selectFilled : null]}>
                  {fuNcd || 'Select date & time...'}
                </Text>
                {fuNcd
                  ? <TouchableOpacity onPress={() => setFuNcd('')}><Icon name="close-circle" size={16} color="#94A3B8" /></TouchableOpacity>
                  : <Icon name="chevron-down" size={14} color="#94A3B8" />}
              </TouchableOpacity>

              <Text style={m.fieldLabel}>Add Comment</Text>
              <TextInput
                style={m.textarea}
                value={fuComment} onChangeText={setFuComment}
                placeholder="Enter your comment..."
                placeholderTextColor="#94A3B8"
                multiline numberOfLines={4} textAlignVertical="top"
              />

              <TouchableOpacity
                style={[m.submitBtn, {backgroundColor:'#3B82F6'}, updating && {opacity:0.7}]}
                onPress={() => submitFollowUp(fuComment, fuStatusId, fuNcd)}
                disabled={updating}>
                {updating
                  ? <ActivityIndicator color="#FFFFFF" size="small" />
                  : <><Icon name="checkmark-circle" size={18} color="#FFFFFF" /><Text style={m.submitText}>Submit Follow Up</Text></>}
              </TouchableOpacity>
              <View style={{height:16}} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══ STATUS PICKER ═══ */}
      <Modal visible={showStatusPicker} transparent animationType="slide">
        <View style={m.overlay}>
          <View style={[m.sheet, {maxHeight:'75%'}]}>
            <View style={m.handle} />
            <View style={m.sheetHdr}>
              <Text style={[m.sheetTitle, {flex:1}]}>Select Status</Text>
              <TouchableOpacity onPress={() => { setFuStatusId(null); setShowStatusPicker(false); }}>
                <Text style={m.clearText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowStatusPicker(false)} style={{marginLeft:16}}>
                <Text style={[m.clearText, {color:'#1E3A5F', fontWeight:'700'}]}>Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={statusList}
              keyExtractor={st => String(st.id)}
              renderItem={({item}) => {
                const sel = fuStatusId === item.id;
                return (
                  <TouchableOpacity
                    style={[m.statusRow, sel && m.statusRowSel]}
                    onPress={() => { setFuStatusId(item.id); setShowStatusPicker(false); }}>
                    <View style={[m.radio, sel && m.radioSel]}>
                      {sel && <View style={m.radioDot} />}
                    </View>
                    <Text style={[m.statusName, sel && m.statusNameSel]}>{item.name}</Text>
                    {sel && <Icon name="checkmark" size={16} color="#1E3A5F" />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* ═══ VISIT MODAL ═══ */}
      <Modal visible={showVisit} transparent animationType="slide">
        <View style={m.overlay}>
          <View style={[m.sheet, {maxHeight:'85%'}]}>
            <View style={m.handle} />
            <View style={m.sheetHdr}>
              <View style={[m.sheetIcon, {backgroundColor:'#DCFCE7'}]}>
                <Icon name="navigate" size={16} color="#10B981" />
              </View>
              <Text style={m.sheetTitle}>Add Visit</Text>
              <TouchableOpacity onPress={() => setShowVisit(false)} style={m.closeBtn}>
                <Icon name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              <Text style={m.fieldLabel}>Visit Date <Text style={{color:'#EF4444'}}>*</Text></Text>
              <TouchableOpacity style={m.selectRow} onPress={() => setShowVisitPicker(true)}>
                <Icon name="calendar-outline" size={16} color="#64748B" />
                <Text style={[m.selectText, visitDate ? m.selectFilled : null]}>
                  {visitDate || 'Select date & time...'}
                </Text>
                {visitDate
                  ? <TouchableOpacity onPress={() => setVisitDate('')}><Icon name="close-circle" size={16} color="#94A3B8" /></TouchableOpacity>
                  : <Icon name="chevron-down" size={14} color="#94A3B8" />}
              </TouchableOpacity>

              <Text style={m.fieldLabel}>Visit Notes</Text>
              <TextInput
                style={m.textarea}
                value={visitComment} onChangeText={setVisitComment}
                placeholder="Add notes about this visit..."
                placeholderTextColor="#94A3B8"
                multiline numberOfLines={4} textAlignVertical="top"
              />

              <TouchableOpacity
                style={m.toggleRow}
                onPress={() => { setVisitExecuted(v => !v); if (!visitExecuted) setVisitPostponed(false); }}>
                <View style={[m.toggleBox, visitExecuted && {backgroundColor:'#10B981', borderColor:'#10B981'}]}>
                  {visitExecuted && <Icon name="checkmark" size={14} color="#FFFFFF" />}
                </View>
                <View style={{flex:1}}>
                  <Text style={m.toggleLabel}>Visit Done?</Text>
                  <Text style={m.toggleSub}>Mark if the visit has already taken place</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[m.toggleRow, {marginTop:-4}]}
                onPress={() => { setVisitPostponed(v => !v); if (!visitPostponed) setVisitExecuted(false); }}>
                <View style={[m.toggleBox, visitPostponed && {backgroundColor:'#F59E0B', borderColor:'#F59E0B'}]}>
                  {visitPostponed && <Icon name="checkmark" size={14} color="#FFFFFF" />}
                </View>
                <View style={{flex:1}}>
                  <Text style={m.toggleLabel}>Visit Postponed?</Text>
                  <Text style={m.toggleSub}>Mark if the visit was postponed</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[m.submitBtn, {backgroundColor:'#10B981'}, updating && {opacity:0.7}]}
                onPress={() => submitVisit(visitDate, visitComment, visitExecuted, visitPostponed)}
                disabled={updating}>
                {updating
                  ? <ActivityIndicator color="#FFFFFF" size="small" />
                  : <><Icon name="navigate" size={18} color="#FFFFFF" /><Text style={m.submitText}>Add Visit</Text></>}
              </TouchableOpacity>
              <View style={{height:16}} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      <DatePickerModal visible={showNcdPicker}   title="Select Next Call Date"    value={fuNcd}     onConfirm={setFuNcd}      onClose={() => setShowNcdPicker(false)} />
      <DatePickerModal visible={showVisitPicker} title="Select Visit Date & Time" value={visitDate} onConfirm={setVisitDate}  onClose={() => setShowVisitPicker(false)} />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container:  {flex:1, backgroundColor:'#F8FAFC'},
  loaderFull: {flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#F8FAFC', gap:12},
  loaderText: {fontSize:14, color:'#94A3B8', fontWeight:'500'},
  header:     {backgroundColor:'#1E3A5F', paddingTop:Platform.OS==='ios'?56:44,
    paddingBottom:18, paddingHorizontal:16, overflow:'hidden'},
  d1: {position:'absolute', top:-50, right:-50, width:160, height:160, borderRadius:80, backgroundColor:'#F4A623', opacity:0.1},
  d2: {position:'absolute', bottom:-40, left:-30, width:130, height:130, borderRadius:65, backgroundColor:'#3B82F6', opacity:0.1},
  hRow:       {flexDirection:'row', alignItems:'center', gap:12, marginBottom:14},
  backBtn:    {width:36, height:36, borderRadius:10, backgroundColor:'rgba(255,255,255,0.12)', justifyContent:'center', alignItems:'center'},
  hName:      {fontSize:18, fontWeight:'800', color:'#FFFFFF', letterSpacing:-0.3, marginBottom:2},
  hLeadNo:    {fontSize:12, color:'rgba(255,255,255,0.5)', fontWeight:'600'},
  sourceBadge:{backgroundColor:'rgba(244,166,35,0.2)', borderWidth:1, borderColor:'rgba(244,166,35,0.4)', borderRadius:20, paddingHorizontal:10, paddingVertical:3},
  sourceBadgeText:{fontSize:11, fontWeight:'700', color:'#F4A623'},
  hMeta:      {flexDirection:'row', alignItems:'center', justifyContent:'space-between'},
  statusPill: {flexDirection:'row', alignItems:'center', gap:6, backgroundColor:'rgba(255,255,255,0.12)', borderRadius:20, paddingHorizontal:10, paddingVertical:5},
  statusDot:  {width:6, height:6, borderRadius:3, backgroundColor:'#10B981'},
  statusPillText: {fontSize:12, fontWeight:'700', color:'#FFFFFF'},
  updatedText:{fontSize:11, color:'rgba(255,255,255,0.4)', fontWeight:'500'},
  contactBar: {backgroundColor:'#FFFFFF', flexDirection:'row', marginHorizontal:16, marginBottom:12,
    borderRadius:16, paddingVertical:14, borderWidth:1, borderColor:'#F1F5F9',
    shadowColor:'#1E3A5F', shadowOffset:{width:0,height:2}, shadowOpacity:0.05, shadowRadius:8, elevation:2},
  panelBtn:   {flex:1, borderRadius:14, padding:14, borderWidth:1.5, alignItems:'center', gap:8, position:'relative'},
  panelIcon:  {width:44, height:44, borderRadius:13, justifyContent:'center', alignItems:'center'},
  panelTitle: {fontSize:14, fontWeight:'800', textAlign:'center'},
  panelSub:   {fontSize:11, color:'#64748B', textAlign:'center', fontWeight:'500'},
  panelDot:   {position:'absolute', top:8, right:8, width:8, height:8, borderRadius:4, backgroundColor:'#F4A623'},
});

const m = StyleSheet.create({
  overlay:    {flex:1, backgroundColor:'rgba(15,23,42,0.5)', justifyContent:'flex-end'},
  sheet:      {backgroundColor:'#FFFFFF', borderTopLeftRadius:24, borderTopRightRadius:24,
    padding:24, paddingBottom:Platform.OS==='ios'?40:24},
  handle:     {width:40, height:4, borderRadius:2, backgroundColor:'#E2E8F0', alignSelf:'center', marginBottom:20},
  sheetHdr:   {flexDirection:'row', alignItems:'center', gap:10, marginBottom:20},
  sheetIcon:  {width:32, height:32, borderRadius:9, justifyContent:'center', alignItems:'center'},
  sheetTitle: {flex:1, fontSize:17, fontWeight:'800', color:'#1E293B'},
  closeBtn:   {width:30, height:30, borderRadius:8, backgroundColor:'#F1F5F9', justifyContent:'center', alignItems:'center'},
  fieldLabel: {fontSize:12, fontWeight:'700', color:'#64748B', marginBottom:8, marginTop:4, letterSpacing:0.3, textTransform:'uppercase'},
  selectRow:  {flexDirection:'row', alignItems:'center', gap:10, backgroundColor:'#F8FAFC', borderRadius:12,
    borderWidth:1, borderColor:'#E2E8F0', paddingHorizontal:14, height:46, marginBottom:4},
  selectText: {flex:1, fontSize:14, color:'#CBD5E1', fontWeight:'500'},
  selectFilled:{color:'#1E293B', fontWeight:'600'},
  clearRow:   {flexDirection:'row', alignItems:'center', gap:4, marginBottom:14, paddingLeft:2},
  clearText:  {fontSize:12, color:'#94A3B8', fontWeight:'600'},
  textarea:   {backgroundColor:'#F8FAFC', borderRadius:12, borderWidth:1, borderColor:'#E2E8F0',
    padding:14, fontSize:14, color:'#1E293B', minHeight:100, marginBottom:16},
  toggleRow:  {flexDirection:'row', alignItems:'center', gap:12, backgroundColor:'#F8FAFC', borderRadius:12,
    borderWidth:1, borderColor:'#E2E8F0', padding:14, marginBottom:12},
  toggleBox:  {width:22, height:22, borderRadius:6, borderWidth:2, borderColor:'#CBD5E1',
    justifyContent:'center', alignItems:'center', backgroundColor:'#FFFFFF'},
  toggleLabel:{fontSize:14, fontWeight:'700', color:'#1E293B'},
  toggleSub:  {fontSize:12, color:'#94A3B8', marginTop:2},
  submitBtn:  {height:50, borderRadius:14, flexDirection:'row', justifyContent:'center', alignItems:'center',
    gap:8, shadowOffset:{width:0,height:4}, shadowOpacity:0.2, shadowRadius:8, elevation:4, marginBottom:4},
  submitText: {fontSize:15, fontWeight:'800', color:'#FFFFFF', letterSpacing:0.2},
  statusRow:  {flexDirection:'row', alignItems:'center', paddingVertical:14, paddingHorizontal:4,
    borderBottomWidth:1, borderBottomColor:'#F1F5F9', gap:12},
  statusRowSel:{backgroundColor:'#F8FAFC', borderRadius:10, paddingHorizontal:8},
  radio:      {width:20, height:20, borderRadius:10, borderWidth:2, borderColor:'#CBD5E1',
    justifyContent:'center', alignItems:'center'},
  radioSel:   {borderColor:'#1E3A5F'},
  radioDot:   {width:10, height:10, borderRadius:5, backgroundColor:'#1E3A5F'},
  statusName: {flex:1, fontSize:14, color:'#475569', fontWeight:'500'},
  statusNameSel:{color:'#1E3A5F', fontWeight:'700'},
});

export default LeadDetailScreen;
// // src/screens/SearchScreen.tsx
// import React, {useEffect, useState, useRef, useCallback} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   ScrollView,
//   TextInput,
//   Animated,
//   ActivityIndicator,
//   Platform,
//   Alert,
//   FlatList,
//   Modal,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Ionicons';
// import {CompositeNavigationProp} from '@react-navigation/native';
// import {NativeStackNavigationProp} from '@react-navigation/native-stack';
// import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
// import {RootStackParamList} from '../types';
// import {BottomTabParamList} from '../navigation/BottomNavigator';
// import api from '../utils/api';
// import qs from 'qs';

// // ─── Types ────────────────────────────────────────────────────────────────────

// type SearchScreenNavigationProp = CompositeNavigationProp<
//   BottomTabNavigationProp<BottomTabParamList, 'Search'>,
//   NativeStackNavigationProp<RootStackParamList>
// >;

// interface Props {
//   navigation: SearchScreenNavigationProp;
// }

// interface TagItem {
//   id: number;
//   name: string;
// }

// interface SearchParams {
//   name: string;
//   phone: string;
//   otherPhone: string;
//   email: string;
//   leadNo: string;
//   comment: string;
//   visitDateFrom: string;
//   visitDateUpto: string;
//   ncdFrom: string;
//   ncdUpto: string;
//   createdFrom: string;
//   createdUpto: string;
//   selectedStatuses: TagItem[];
//   selectedUsers: TagItem[];
//   selectedProjects: TagItem[];
//   selectedSources: TagItem[];
//   selectedManager: TagItem | null;
//   selectedCp: TagItem[];
// }

// const defaultSearch = (): SearchParams => ({
//   name: '',
//   phone: '',
//   otherPhone: '',
//   email: '',
//   leadNo: '',
//   comment: '',
//   visitDateFrom: '',
//   visitDateUpto: '',
//   ncdFrom: '',
//   ncdUpto: '',
//   createdFrom: '',
//   createdUpto: '',
//   selectedStatuses: [],
//   selectedUsers: [],
//   selectedProjects: [],
//   selectedSources: [],
//   selectedManager: null,
//   selectedCp: [],
// });

// // ─── TagPill ─────────────────────────────────────────────────────────────────

// const TagPill: React.FC<{item: TagItem; onRemove: () => void}> = ({item, onRemove}) => (
//   <View style={tagStyles.pill}>
//     <Text style={tagStyles.pillText}>{item.name}</Text>
//     <TouchableOpacity onPress={onRemove} style={tagStyles.removeBtn}>
//       <Icon name="close" size={12} color="#FFFFFF" />
//     </TouchableOpacity>
//   </View>
// );

// const tagStyles = StyleSheet.create({
//   pill: {
//     flexDirection: 'row', alignItems: 'center', gap: 4,
//     backgroundColor: '#1E3A5F', borderRadius: 20,
//     paddingHorizontal: 10, paddingVertical: 5, marginRight: 6, marginBottom: 6,
//   },
//   pillText: {fontSize: 12, color: '#FFFFFF', fontWeight: '600'},
//   removeBtn: {padding: 1},
// });

// // ─── TagSelectModal ───────────────────────────────────────────────────────────

// interface TagSelectModalProps {
//   visible: boolean;
//   title: string;
//   items: TagItem[];
//   selected: TagItem[];
//   multipleAllowed?: boolean;
//   onSelect: (item: TagItem) => void;
//   onRemove: (item: TagItem) => void;
//   onClose: () => void;
//   onSearch?: (query: string) => void;
//   searchPlaceholder?: string;
//   noDataText?: string;
//   searching?: boolean;
// }

// const TagSelectModal: React.FC<TagSelectModalProps> = ({
//   visible, title, items, selected, multipleAllowed = true,
//   onSelect, onRemove, onClose, onSearch, searchPlaceholder, noDataText, searching,
// }) => {
//   const [query, setQuery] = useState('');

//   const handleQueryChange = (text: string) => {
//     setQuery(text);
//     onSearch?.(text);
//   };

//   const isSelected = (item: TagItem) => selected.some(s => s.id === item.id);

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={modalStyles.overlay}>
//         <View style={modalStyles.sheet}>
//           <View style={modalStyles.handle} />
//           <View style={modalStyles.sheetHeader}>
//             <Text style={modalStyles.sheetTitle}>{title}</Text>
//             <TouchableOpacity onPress={() => { setQuery(''); onClose(); }} style={modalStyles.closeBtn}>
//               <Icon name="close" size={20} color="#64748B" />
//             </TouchableOpacity>
//           </View>

//           {onSearch && (
//             <View style={modalStyles.searchBox}>
//               <Icon name="search" size={14} color="#94A3B8" />
//               <TextInput
//                 style={modalStyles.searchInput}
//                 value={query}
//                 onChangeText={handleQueryChange}
//                 placeholder={searchPlaceholder || 'Type to search...'}
//                 placeholderTextColor="#94A3B8"
//                 autoCapitalize="none"
//               />
//             </View>
//           )}

//           {searching ? (
//             <View style={modalStyles.centerRow}>
//               <ActivityIndicator color="#1E3A5F" />
//               <Text style={modalStyles.noDataText}>Searching...</Text>
//             </View>
//           ) : items.length === 0 ? (
//             <View style={modalStyles.centerRow}>
//               <Text style={modalStyles.noDataText}>{noDataText || 'No results'}</Text>
//             </View>
//           ) : (
//             <FlatList
//               data={items}
//               keyExtractor={i => String(i.id)}
//               style={modalStyles.list}
//               renderItem={({item}) => {
//                 const sel = isSelected(item);
//                 return (
//                   <TouchableOpacity
//                     style={[modalStyles.listRow, sel && modalStyles.listRowSelected]}
//                     onPress={() => sel ? onRemove(item) : onSelect(item)}>
//                     <Text style={[modalStyles.listRowText, sel && modalStyles.listRowTextSelected]}>
//                       {item.name}
//                     </Text>
//                     {sel && <Icon name="checkmark" size={16} color="#1E3A5F" />}
//                   </TouchableOpacity>
//                 );
//               }}
//             />
//           )}
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const modalStyles = StyleSheet.create({
//   overlay: {flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end'},
//   sheet: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 24, borderTopRightRadius: 24,
//     padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
//     maxHeight: '70%',
//   },
//   handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16},
//   sheetHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14},
//   sheetTitle: {fontSize: 16, fontWeight: '800', color: '#1E293B'},
//   closeBtn: {padding: 4},
//   searchBox: {
//     flexDirection: 'row', alignItems: 'center', gap: 8,
//     backgroundColor: '#F8FAFC', borderRadius: 10,
//     paddingHorizontal: 12, height: 40,
//     borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12,
//   },
//   searchInput: {flex: 1, fontSize: 14, color: '#1E293B'},
//   list: {flexGrow: 0},
//   listRow: {
//     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
//     paddingVertical: 13, paddingHorizontal: 4,
//     borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
//   },
//   listRowSelected: {backgroundColor: '#F0F4FF', borderRadius: 8, paddingHorizontal: 8},
//   listRowText: {fontSize: 14, color: '#475569', fontWeight: '500'},
//   listRowTextSelected: {color: '#1E3A5F', fontWeight: '700'},
//   centerRow: {alignItems: 'center', paddingVertical: 24, gap: 8},
//   noDataText: {fontSize: 14, color: '#94A3B8'},
// });

// // ─── FormField ────────────────────────────────────────────────────────────────

// const FormField: React.FC<{
//   label: string;
//   value: string;
//   onChangeText: (t: string) => void;
//   placeholder: string;
//   multiline?: boolean;
//   keyboardType?: 'default' | 'email-address' | 'phone-pad';
//   iconName: string;
// }> = ({label, value, onChangeText, placeholder, multiline, keyboardType, iconName}) => (
//   <View style={fieldStyles.wrap}>
//     <Text style={fieldStyles.label}>{label}</Text>
//     <View style={[fieldStyles.inputBox, multiline && fieldStyles.multilineBox]}>
//       <Icon name={iconName} size={15} color="#94A3B8" style={fieldStyles.icon} />
//       <TextInput
//         style={[fieldStyles.input, multiline && fieldStyles.multilineInput]}
//         value={value}
//         onChangeText={onChangeText}
//         placeholder={placeholder}
//         placeholderTextColor="#CBD5E1"
//         multiline={multiline}
//         numberOfLines={multiline ? 3 : 1}
//         keyboardType={keyboardType || 'default'}
//         autoCapitalize="none"
//         textAlignVertical={multiline ? 'top' : 'center'}
//       />
//     </View>
//   </View>
// );

// const fieldStyles = StyleSheet.create({
//   wrap: {marginBottom: 16},
//   label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
//   inputBox: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: '#F8FAFC', borderRadius: 12,
//     borderWidth: 1, borderColor: '#E2E8F0',
//     paddingHorizontal: 12, height: 46, gap: 8,
//   },
//   multilineBox: {height: 'auto' as any, alignItems: 'flex-start', paddingVertical: 10},
//   icon: {marginTop: 1},
//   input: {flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500'},
//   multilineInput: {minHeight: 70},
// });

// // ─── DateRangeRow ─────────────────────────────────────────────────────────────

// const DateRangeRow: React.FC<{
//   label: string;
//   fromValue: string;
//   toValue: string;
//   onFromChange: (t: string) => void;
//   onToChange: (t: string) => void;
// }> = ({label, fromValue, toValue, onFromChange, onToChange}) => (
//   <View style={dateStyles.wrap}>
//     <Text style={dateStyles.label}>{label}</Text>
//     <View style={dateStyles.row}>
//       <View style={dateStyles.halfBox}>
//         <Icon name="calendar-outline" size={13} color="#94A3B8" />
//         <TextInput
//           style={dateStyles.dateInput}
//           value={fromValue}
//           onChangeText={onFromChange}
//           placeholder="From (YYYY-MM-DD)"
//           placeholderTextColor="#CBD5E1"
//           autoCapitalize="none"
//         />
//       </View>
//       <View style={dateStyles.divider} />
//       <View style={dateStyles.halfBox}>
//         <Icon name="calendar-outline" size={13} color="#94A3B8" />
//         <TextInput
//           style={dateStyles.dateInput}
//           value={toValue}
//           onChangeText={onToChange}
//           placeholder="To (YYYY-MM-DD)"
//           placeholderTextColor="#CBD5E1"
//           autoCapitalize="none"
//         />
//       </View>
//     </View>
//   </View>
// );

// const dateStyles = StyleSheet.create({
//   wrap: {marginBottom: 16},
//   label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
//   row: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: '#F8FAFC', borderRadius: 12,
//     borderWidth: 1, borderColor: '#E2E8F0',
//     overflow: 'hidden',
//   },
//   halfBox: {
//     flex: 1, flexDirection: 'row', alignItems: 'center',
//     paddingHorizontal: 10, paddingVertical: 12, gap: 6,
//   },
//   dateInput: {flex: 1, fontSize: 13, color: '#1E293B', fontWeight: '500'},
//   divider: {width: 1, height: 28, backgroundColor: '#E2E8F0'},
// });

// // ─── TagSelector ─────────────────────────────────────────────────────────────

// const TagSelector: React.FC<{
//   label: string;
//   selected: TagItem[];
//   onPress: () => void;
//   onRemove: (item: TagItem) => void;
//   placeholder: string;
// }> = ({label, selected, onPress, onRemove, placeholder}) => (
//   <View style={selectorStyles.wrap}>
//     <Text style={selectorStyles.label}>{label}</Text>
//     <TouchableOpacity style={selectorStyles.box} onPress={onPress} activeOpacity={0.8}>
//       <Icon name="add-circle-outline" size={16} color="#1E3A5F" />
//       <Text style={selectorStyles.placeholder}>{placeholder}</Text>
//       <Icon name="chevron-down" size={14} color="#94A3B8" />
//     </TouchableOpacity>
//     {selected.length > 0 && (
//       <View style={selectorStyles.pills}>
//         {selected.map(item => (
//           <TagPill key={item.id} item={item} onRemove={() => onRemove(item)} />
//         ))}
//       </View>
//     )}
//   </View>
// );

// const selectorStyles = StyleSheet.create({
//   wrap: {marginBottom: 16},
//   label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
//   box: {
//     flexDirection: 'row', alignItems: 'center', gap: 8,
//     backgroundColor: '#F8FAFC', borderRadius: 12,
//     borderWidth: 1, borderColor: '#E2E8F0',
//     paddingHorizontal: 12, paddingVertical: 13,
//   },
//   placeholder: {flex: 1, fontSize: 14, color: '#94A3B8', fontWeight: '500'},
//   pills: {flexDirection: 'row', flexWrap: 'wrap', marginTop: 8},
// });

// // ─── SectionDivider ───────────────────────────────────────────────────────────

// const SectionDivider: React.FC<{title: string}> = ({title}) => (
//   <View style={dividerStyles.row}>
//     <View style={dividerStyles.line} />
//     <Text style={dividerStyles.text}>{title}</Text>
//     <View style={dividerStyles.line} />
//   </View>
// );

// const dividerStyles = StyleSheet.create({
//   row: {flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18},
//   line: {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
//   text: {fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1},
// });

// // ─── SearchScreen ─────────────────────────────────────────────────────────────

// const SearchScreen: React.FC<Props> = ({navigation}) => {
//   const [search, setSearch] = useState<SearchParams>(defaultSearch());
//   const [submitting, setSubmitting] = useState(false);

//   // Master lists from settings
//   const [statusList,  setStatusList]  = useState<TagItem[]>([]);
//   const [sourceList,  setSourceList]  = useState<TagItem[]>([]);

//   // Suggest lists (fetched on type)
//   const [userList,    setUserList]    = useState<TagItem[]>([]);
//   const [projectList, setProjectList] = useState<TagItem[]>([]);
//   const [managerList, setManagerList] = useState<TagItem[]>([]);

//   // Searching indicators
//   const [userSearching,    setUserSearching]    = useState(false);
//   const [projectSearching, setProjectSearching] = useState(false);
//   const [managerSearching, setManagerSearching] = useState(false);

//   // Modal visibility
//   const [statusModal,  setStatusModal]  = useState(false);
//   const [userModal,    setUserModal]    = useState(false);
//   const [projectModal, setProjectModal] = useState(false);
//   const [sourceModal,  setSourceModal]  = useState(false);
//   const [managerModal, setManagerModal] = useState(false);

//   const headerAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
//     fetchSettings();
//   }, []);

//   const fetchSettings = async () => {
//     try {
//       const res = await api.get<{statuses: TagItem[]; sources: TagItem[]}>('mobile_crm/settings');
//       setStatusList(res.statuses || []);
//       setSourceList(res.sources  || []);
//     } catch (e) {
//       console.log('fetchSettings error:', e);
//     }
//   };

//   const updateSearch = useCallback(<K extends keyof SearchParams>(key: K, value: SearchParams[K]) => {
//     setSearch(prev => ({...prev, [key]: value}));
//   }, []);

//   // ─── Suggest APIs ──────────────────────────────────────────────────────────

//   const suggestUsers = async (query: string) => {
//     if (query.length < 3) { setUserList([]); return; }
//     setUserSearching(true);
//     try {
//       const res = await api.get<{users: TagItem[]}>(`mobile_crm/suggest/users?input_str=${query.trim()}`);
//       setUserList(res.users || []);
//     } catch { setUserList([]); }
//     finally { setUserSearching(false); }
//   };

//   const suggestProjects = async (query: string) => {
//     if (query.length < 3) { setProjectList([]); return; }
//     setProjectSearching(true);
//     try {
//       const res = await api.get<{projects: TagItem[]}>(`mobile_crm/suggest/projects?input_str=${encodeURIComponent(query.trim())}`);
//       setProjectList(res.projects || []);
//     } catch { setProjectList([]); }
//     finally { setProjectSearching(false); }
//   };

//   const suggestManagers = async (query: string) => {
//     if (query.length < 3) { setManagerList([]); return; }
//     setManagerSearching(true);
//     try {
//       const res = await api.get<{managers: TagItem[]}>(`mobile_crm/suggest/managers?input_str=${query.trim()}`);
//       setManagerList(res.managers || []);
//     } catch { setManagerList([]); }
//     finally { setManagerSearching(false); }
//   };

//   // ─── Tag helpers ───────────────────────────────────────────────────────────

//   const addToList = (key: 'selectedStatuses' | 'selectedUsers' | 'selectedProjects' | 'selectedSources' | 'selectedCp', item: TagItem) => {
//     setSearch(prev => ({
//       ...prev,
//       [key]: prev[key].some((s: TagItem) => s.id === item.id) ? prev[key] : [...prev[key], item],
//     }));
//   };

//   const removeFromList = (key: 'selectedStatuses' | 'selectedUsers' | 'selectedProjects' | 'selectedSources' | 'selectedCp', item: TagItem) => {
//     setSearch(prev => ({...prev, [key]: prev[key].filter((s: TagItem) => s.id !== item.id)}));
//   };

//   // ─── Submit ────────────────────────────────────────────────────────────────

//   const performSearch = async () => {
//     setSubmitting(true);
//     try {
//       // Build query params matching web app's paramsFromQuery logic
//       const params: Record<string, any> = {};
//       if (search.name)         params.name          = search.name;
//       if (search.phone)        params.phone         = search.phone;
//       if (search.otherPhone)   params.other_phone   = search.otherPhone;
//       if (search.email)        params.email         = search.email;
//       if (search.leadNo)       params.lead_no       = search.leadNo;
//       if (search.comment)      params.comment       = search.comment;
//       if (search.visitDateFrom) params.visit_from   = search.visitDateFrom;
//       if (search.visitDateUpto) params.visit_to     = search.visitDateUpto;
//       if (search.ncdFrom)      params.ncd_from      = search.ncdFrom;
//       if (search.ncdUpto)      params.ncd_to        = search.ncdUpto;
//       if (search.createdFrom)  params.created_from  = search.createdFrom;
//       if (search.createdUpto)  params.created_to    = search.createdUpto;
//       if (search.selectedStatuses.length)  params.status_ids  = search.selectedStatuses.map(s => s.id);
//       if (search.selectedUsers.length)     params.user_ids    = search.selectedUsers.map(u => u.id);
//       if (search.selectedProjects.length)  params.project_ids = search.selectedProjects.map(p => p.id);
//       if (search.selectedSources.length)   params.source_ids  = search.selectedSources.map(s => s.id);
//       if (search.selectedManager)          params.manager_id  = search.selectedManager.id;
//       if (search.selectedCp.length)        params.cp_ids      = search.selectedCp.map(c => c.id);

//       const res = await api.get<{leads: any[]; count: number; per_page: number}>('mobile_crm/leads', {
//         params,
//         paramsSerializer: (p: any) => qs.stringify(p, {arrayFormat: 'brackets'}),
//       });

//       // Navigate to Leads tab with results — pass search results as params
//       // For now navigate to Leads with 'all' and the user sees leads
//       navigation.navigate('Leads', {statusId: 'all'});
//     } catch (e) {
//       Alert.alert('Error', 'Search failed. Please try again.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const clearFilters = () => {
//     setSearch(defaultSearch());
//     setUserList([]);
//     setProjectList([]);
//     setManagerList([]);
//   };

//   // ─── Render ────────────────────────────────────────────────────────────────

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

//       {/* Header */}
//       <Animated.View style={[styles.header, {opacity: headerAnim}]}>
//         <View style={styles.headerDecor1} />
//         <View style={styles.headerDecor2} />
//         <View style={styles.headerTopRow}>
//           <View>
//             <Text style={styles.headerTitle}>Advanced Search</Text>
//             <Text style={styles.headerSub}>Filter leads precisely</Text>
//           </View>
//           <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
//             <Icon name="refresh" size={15} color="#F4A623" />
//             <Text style={styles.clearBtnText}>Clear</Text>
//           </TouchableOpacity>
//         </View>
//       </Animated.View>

//       {/* Form */}
//       <ScrollView
//         style={styles.scroll}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled">

//         {/* Basic Info */}
//         <SectionDivider title="BASIC INFO" />

//         <FormField
//           label="Name"
//           value={search.name}
//           onChangeText={t => updateSearch('name', t)}
//           placeholder="Search by name"
//           iconName="person-outline"
//         />
//         <FormField
//           label="Phone Number"
//           value={search.phone}
//           onChangeText={t => updateSearch('phone', t)}
//           placeholder="Search by phone"
//           keyboardType="phone-pad"
//           iconName="call-outline"
//         />
//         <FormField
//           label="Secondary Number"
//           value={search.otherPhone}
//           onChangeText={t => updateSearch('otherPhone', t)}
//           placeholder="Search by secondary phone"
//           keyboardType="phone-pad"
//           iconName="phone-portrait-outline"
//         />
//         <FormField
//           label="Email"
//           value={search.email}
//           onChangeText={t => updateSearch('email', t)}
//           placeholder="Search by email"
//           keyboardType="email-address"
//           iconName="mail-outline"
//         />
//         <FormField
//           label="Lead Number"
//           value={search.leadNo}
//           onChangeText={t => updateSearch('leadNo', t)}
//           placeholder="e.g. LEA90977100"
//           iconName="barcode-outline"
//         />
//         <FormField
//           label="Comment"
//           value={search.comment}
//           onChangeText={t => updateSearch('comment', t)}
//           placeholder="Search in comments"
//           multiline
//           iconName="chatbubble-outline"
//         />

//         {/* Date Ranges */}
//         <SectionDivider title="DATE FILTERS" />

//         <DateRangeRow
//           label="Visit Date"
//           fromValue={search.visitDateFrom}
//           toValue={search.visitDateUpto}
//           onFromChange={t => updateSearch('visitDateFrom', t)}
//           onToChange={t => updateSearch('visitDateUpto', t)}
//         />
//         <DateRangeRow
//           label="Next Call Date (NCD)"
//           fromValue={search.ncdFrom}
//           toValue={search.ncdUpto}
//           onFromChange={t => updateSearch('ncdFrom', t)}
//           onToChange={t => updateSearch('ncdUpto', t)}
//         />
//         <DateRangeRow
//           label="Created At"
//           fromValue={search.createdFrom}
//           toValue={search.createdUpto}
//           onFromChange={t => updateSearch('createdFrom', t)}
//           onToChange={t => updateSearch('createdUpto', t)}
//         />

//         {/* Tag Selectors */}
//         <SectionDivider title="FILTERS" />

//         <TagSelector
//           label="Status"
//           selected={search.selectedStatuses}
//           onPress={() => setStatusModal(true)}
//           onRemove={item => removeFromList('selectedStatuses', item)}
//           placeholder="Select statuses"
//         />

//         <TagSelector
//           label="Assigned To"
//           selected={search.selectedUsers}
//           onPress={() => setUserModal(true)}
//           onRemove={item => removeFromList('selectedUsers', item)}
//           placeholder="Type name to search (3+ chars)"
//         />

//         <TagSelector
//           label="Project"
//           selected={search.selectedProjects}
//           onPress={() => setProjectModal(true)}
//           onRemove={item => removeFromList('selectedProjects', item)}
//           placeholder="Type project name to search"
//         />

//         <TagSelector
//           label="Source"
//           selected={search.selectedSources}
//           onPress={() => setSourceModal(true)}
//           onRemove={item => removeFromList('selectedSources', item)}
//           placeholder="Select sources"
//         />

//         {/* Manager — single select */}
//         <View style={selectorStyles.wrap}>
//           <Text style={selectorStyles.label}>Manager</Text>
//           <TouchableOpacity style={selectorStyles.box} onPress={() => setManagerModal(true)} activeOpacity={0.8}>
//             <Icon name="person-circle-outline" size={16} color="#1E3A5F" />
//             <Text style={[selectorStyles.placeholder, search.selectedManager && {color: '#1E293B', fontWeight: '600'}]}>
//               {search.selectedManager ? search.selectedManager.name : 'Type name to search'}
//             </Text>
//             {search.selectedManager ? (
//               <TouchableOpacity onPress={() => updateSearch('selectedManager', null)}>
//                 <Icon name="close-circle" size={16} color="#94A3B8" />
//               </TouchableOpacity>
//             ) : (
//               <Icon name="chevron-down" size={14} color="#94A3B8" />
//             )}
//           </TouchableOpacity>
//         </View>

//         {/* Apply Button */}
//         <View style={styles.applyRow}>
//           <TouchableOpacity
//             style={styles.applyBtn}
//             onPress={performSearch}
//             disabled={submitting}
//             activeOpacity={0.9}>
//             {submitting ? (
//               <ActivityIndicator color="#FFFFFF" size="small" />
//             ) : (
//               <>
//                 <Icon name="search" size={18} color="#FFFFFF" />
//                 <Text style={styles.applyBtnText}>Apply Search</Text>
//               </>
//             )}
//           </TouchableOpacity>
//         </View>

//         <View style={{height: 40}} />
//       </ScrollView>

//       {/* ── Modals ── */}

//       <TagSelectModal
//         visible={statusModal}
//         title="Select Status"
//         items={statusList}
//         selected={search.selectedStatuses}
//         onSelect={item => addToList('selectedStatuses', item)}
//         onRemove={item => removeFromList('selectedStatuses', item)}
//         onClose={() => setStatusModal(false)}
//       />

//       <TagSelectModal
//         visible={userModal}
//         title="Assigned To"
//         items={userList}
//         selected={search.selectedUsers}
//         onSelect={item => addToList('selectedUsers', item)}
//         onRemove={item => removeFromList('selectedUsers', item)}
//         onClose={() => setUserModal(false)}
//         onSearch={suggestUsers}
//         searchPlaceholder="Type 3+ chars to search users"
//         noDataText="Type 3+ characters to search"
//         searching={userSearching}
//       />

//       <TagSelectModal
//         visible={projectModal}
//         title="Project"
//         items={projectList}
//         selected={search.selectedProjects}
//         onSelect={item => addToList('selectedProjects', item)}
//         onRemove={item => removeFromList('selectedProjects', item)}
//         onClose={() => setProjectModal(false)}
//         onSearch={suggestProjects}
//         searchPlaceholder="Type 3+ chars to search projects"
//         noDataText="Type 3+ characters to search"
//         searching={projectSearching}
//       />

//       <TagSelectModal
//         visible={sourceModal}
//         title="Select Source"
//         items={sourceList}
//         selected={search.selectedSources}
//         onSelect={item => addToList('selectedSources', item)}
//         onRemove={item => removeFromList('selectedSources', item)}
//         onClose={() => setSourceModal(false)}
//       />

//       {/* Manager modal — single select */}
//       <TagSelectModal
//         visible={managerModal}
//         title="Select Manager"
//         items={managerList}
//         selected={search.selectedManager ? [search.selectedManager] : []}
//         multipleAllowed={false}
//         onSelect={item => { updateSearch('selectedManager', item); setManagerModal(false); }}
//         onRemove={() => updateSearch('selectedManager', null)}
//         onClose={() => setManagerModal(false)}
//         onSearch={suggestManagers}
//         searchPlaceholder="Type 3+ chars to search managers"
//         noDataText="Type 3+ characters to search"
//         searching={managerSearching}
//       />
//     </View>
//   );
// };

// // ─── Styles ───────────────────────────────────────────────────────────────────

// const styles = StyleSheet.create({
//   container: {flex: 1, backgroundColor: '#F8FAFC'},

//   header: {
//     backgroundColor: '#1E3A5F',
//     paddingTop: Platform.OS === 'ios' ? 56 : 44,
//     paddingBottom: 20, paddingHorizontal: 20,
//     overflow: 'hidden',
//   },
//   headerDecor1: {
//     position: 'absolute', top: -40, right: -40,
//     width: 140, height: 140, borderRadius: 70,
//     backgroundColor: '#F4A623', opacity: 0.1,
//   },
//   headerDecor2: {
//     position: 'absolute', bottom: -20, left: -20,
//     width: 100, height: 100, borderRadius: 50,
//     backgroundColor: '#3B82F6', opacity: 0.12,
//   },
//   headerTopRow: {
//     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
//   },
//   headerTitle: {fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
//   headerSub:   {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2},

//   clearBtn: {
//     flexDirection: 'row', alignItems: 'center', gap: 5,
//     backgroundColor: 'rgba(255,255,255,0.1)',
//     borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
//     borderWidth: 1, borderColor: 'rgba(244,166,35,0.3)',
//   },
//   clearBtnText: {fontSize: 13, color: '#F4A623', fontWeight: '700'},

//   scroll:        {flex: 1},
//   scrollContent: {paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24},

//   applyRow: {marginTop: 8},
//   applyBtn: {
//     height: 54, borderRadius: 16,
//     backgroundColor: '#1E3A5F',
//     flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
//     shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 6},
//     shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
//   },
//   applyBtnText: {fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3},
// });

// export default SearchScreen;

// src/screens/SearchScreen.tsx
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
  Platform,
  Alert,
  FlatList,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {CompositeNavigationProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {RootStackParamList} from '../types';
import {BottomTabParamList} from '../navigation/BottomNavigator';
import api from '../utils/api';
import qs from 'qs';

// ─── Types ────────────────────────────────────────────────────────────────────

type SearchScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Search'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
  navigation: SearchScreenNavigationProp;
}

interface TagItem {
  id: number;
  name: string;
}

interface SearchParams {
  name: string;
  phone: string;
  otherPhone: string;
  email: string;
  leadNo: string;
  comment: string;
  visitDateFrom: string;
  visitDateUpto: string;
  ncdFrom: string;
  ncdUpto: string;
  createdFrom: string;
  createdUpto: string;
  selectedStatuses: TagItem[];
  selectedUsers: TagItem[];
  selectedProjects: TagItem[];
  selectedSources: TagItem[];
  selectedManager: TagItem | null;
  selectedCp: TagItem[];
}

const defaultSearch = (): SearchParams => ({
  name: '',
  phone: '',
  otherPhone: '',
  email: '',
  leadNo: '',
  comment: '',
  visitDateFrom: '',
  visitDateUpto: '',
  ncdFrom: '',
  ncdUpto: '',
  createdFrom: '',
  createdUpto: '',
  selectedStatuses: [],
  selectedUsers: [],
  selectedProjects: [],
  selectedSources: [],
  selectedManager: null,
  selectedCp: [],
});

// ─── TagPill ─────────────────────────────────────────────────────────────────

const TagPill: React.FC<{item: TagItem; onRemove: () => void}> = ({item, onRemove}) => (
  <View style={tagStyles.pill}>
    <Text style={tagStyles.pillText}>{item.name}</Text>
    <TouchableOpacity onPress={onRemove} style={tagStyles.removeBtn}>
      <Icon name="close" size={12} color="#FFFFFF" />
    </TouchableOpacity>
  </View>
);

const tagStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1E3A5F', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5, marginRight: 6, marginBottom: 6,
  },
  pillText: {fontSize: 12, color: '#FFFFFF', fontWeight: '600'},
  removeBtn: {padding: 1},
});

// ─── TagSelectModal ───────────────────────────────────────────────────────────

interface TagSelectModalProps {
  visible: boolean;
  title: string;
  items: TagItem[];
  selected: TagItem[];
  multipleAllowed?: boolean;
  onSelect: (item: TagItem) => void;
  onRemove: (item: TagItem) => void;
  onClose: () => void;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
  noDataText?: string;
  searching?: boolean;
}

const TagSelectModal: React.FC<TagSelectModalProps> = ({
  visible, title, items, selected, multipleAllowed = true,
  onSelect, onRemove, onClose, onSearch, searchPlaceholder, noDataText, searching,
}) => {
  const [query, setQuery] = useState('');

  const handleQueryChange = (text: string) => {
    setQuery(text);
    onSearch?.(text);
  };

  const isSelected = (item: TagItem) => selected.some(s => s.id === item.id);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <View style={modalStyles.handle} />
          <View style={modalStyles.sheetHeader}>
            <Text style={modalStyles.sheetTitle}>{title}</Text>
            <TouchableOpacity onPress={() => { setQuery(''); onClose(); }} style={modalStyles.closeBtn}>
              <Icon name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {onSearch && (
            <View style={modalStyles.searchBox}>
              <Icon name="search" size={14} color="#94A3B8" />
              <TextInput
                style={modalStyles.searchInput}
                value={query}
                onChangeText={handleQueryChange}
                placeholder={searchPlaceholder || 'Type to search...'}
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
              />
            </View>
          )}

          {searching ? (
            <View style={modalStyles.centerRow}>
              <ActivityIndicator color="#1E3A5F" />
              <Text style={modalStyles.noDataText}>Searching...</Text>
            </View>
          ) : items.length === 0 ? (
            <View style={modalStyles.centerRow}>
              <Text style={modalStyles.noDataText}>{noDataText || 'No results'}</Text>
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={i => String(i.id)}
              style={modalStyles.list}
              renderItem={({item}) => {
                const sel = isSelected(item);
                return (
                  <TouchableOpacity
                    style={[modalStyles.listRow, sel && modalStyles.listRowSelected]}
                    onPress={() => sel ? onRemove(item) : onSelect(item)}>
                    <Text style={[modalStyles.listRowText, sel && modalStyles.listRowTextSelected]}>
                      {item.name}
                    </Text>
                    {sel && <Icon name="checkmark" size={16} color="#1E3A5F" />}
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

const modalStyles = StyleSheet.create({
  overlay: {flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end'},
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '70%',
  },
  handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16},
  sheetHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14},
  sheetTitle: {fontSize: 16, fontWeight: '800', color: '#1E293B'},
  closeBtn: {padding: 4},
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F8FAFC', borderRadius: 10,
    paddingHorizontal: 12, height: 40,
    borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12,
  },
  searchInput: {flex: 1, fontSize: 14, color: '#1E293B'},
  list: {flexGrow: 0},
  listRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 13, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  listRowSelected: {backgroundColor: '#F0F4FF', borderRadius: 8, paddingHorizontal: 8},
  listRowText: {fontSize: 14, color: '#475569', fontWeight: '500'},
  listRowTextSelected: {color: '#1E3A5F', fontWeight: '700'},
  centerRow: {alignItems: 'center', paddingVertical: 24, gap: 8},
  noDataText: {fontSize: 14, color: '#94A3B8'},
});

// ─── FormField ────────────────────────────────────────────────────────────────

const FormField: React.FC<{
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  iconName: string;
}> = ({label, value, onChangeText, placeholder, multiline, keyboardType, iconName}) => (
  <View style={fieldStyles.wrap}>
    <Text style={fieldStyles.label}>{label}</Text>
    <View style={[fieldStyles.inputBox, multiline && fieldStyles.multilineBox]}>
      <Icon name={iconName} size={15} color="#94A3B8" style={fieldStyles.icon} />
      <TextInput
        style={[fieldStyles.input, multiline && fieldStyles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#CBD5E1"
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  </View>
);

const fieldStyles = StyleSheet.create({
  wrap: {marginBottom: 16},
  label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    paddingHorizontal: 12, height: 46, gap: 8,
  },
  multilineBox: {height: 'auto' as any, alignItems: 'flex-start', paddingVertical: 10},
  icon: {marginTop: 1},
  input: {flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500'},
  multilineInput: {minHeight: 70},
});

// ─── DateRangeRow ─────────────────────────────────────────────────────────────

const DateRangeRow: React.FC<{
  label: string;
  fromValue: string;
  toValue: string;
  onFromChange: (t: string) => void;
  onToChange: (t: string) => void;
}> = ({label, fromValue, toValue, onFromChange, onToChange}) => (
  <View style={dateStyles.wrap}>
    <Text style={dateStyles.label}>{label}</Text>
    <View style={dateStyles.row}>
      <View style={dateStyles.halfBox}>
        <Icon name="calendar-outline" size={13} color="#94A3B8" />
        <TextInput
          style={dateStyles.dateInput}
          value={fromValue}
          onChangeText={onFromChange}
          placeholder="From (YYYY-MM-DD)"
          placeholderTextColor="#CBD5E1"
          autoCapitalize="none"
        />
      </View>
      <View style={dateStyles.divider} />
      <View style={dateStyles.halfBox}>
        <Icon name="calendar-outline" size={13} color="#94A3B8" />
        <TextInput
          style={dateStyles.dateInput}
          value={toValue}
          onChangeText={onToChange}
          placeholder="To (YYYY-MM-DD)"
          placeholderTextColor="#CBD5E1"
          autoCapitalize="none"
        />
      </View>
    </View>
  </View>
);

const dateStyles = StyleSheet.create({
  wrap: {marginBottom: 16},
  label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  halfBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 12, gap: 6,
  },
  dateInput: {flex: 1, fontSize: 13, color: '#1E293B', fontWeight: '500'},
  divider: {width: 1, height: 28, backgroundColor: '#E2E8F0'},
});

// ─── TagSelector ─────────────────────────────────────────────────────────────

const TagSelector: React.FC<{
  label: string;
  selected: TagItem[];
  onPress: () => void;
  onRemove: (item: TagItem) => void;
  placeholder: string;
}> = ({label, selected, onPress, onRemove, placeholder}) => (
  <View style={selectorStyles.wrap}>
    <Text style={selectorStyles.label}>{label}</Text>
    <TouchableOpacity style={selectorStyles.box} onPress={onPress} activeOpacity={0.8}>
      <Icon name="add-circle-outline" size={16} color="#1E3A5F" />
      <Text style={selectorStyles.placeholder}>{placeholder}</Text>
      <Icon name="chevron-down" size={14} color="#94A3B8" />
    </TouchableOpacity>
    {selected.length > 0 && (
      <View style={selectorStyles.pills}>
        {selected.map(item => (
          <TagPill key={item.id} item={item} onRemove={() => onRemove(item)} />
        ))}
      </View>
    )}
  </View>
);

const selectorStyles = StyleSheet.create({
  wrap: {marginBottom: 16},
  label: {fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, letterSpacing: 0.4, textTransform: 'uppercase'},
  box: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    paddingHorizontal: 12, paddingVertical: 13,
  },
  placeholder: {flex: 1, fontSize: 14, color: '#94A3B8', fontWeight: '500'},
  pills: {flexDirection: 'row', flexWrap: 'wrap', marginTop: 8},
});

// ─── SectionDivider ───────────────────────────────────────────────────────────

const SectionDivider: React.FC<{title: string}> = ({title}) => (
  <View style={dividerStyles.row}>
    <View style={dividerStyles.line} />
    <Text style={dividerStyles.text}>{title}</Text>
    <View style={dividerStyles.line} />
  </View>
);

const dividerStyles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18},
  line: {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
  text: {fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1},
});

// ─── SearchScreen ─────────────────────────────────────────────────────────────

const SearchScreen: React.FC<Props> = ({navigation}) => {
  const [search, setSearch] = useState<SearchParams>(defaultSearch());
  // Master lists from settings
  const [statusList,  setStatusList]  = useState<TagItem[]>([]);
  const [sourceList,  setSourceList]  = useState<TagItem[]>([]);

  // Suggest lists (fetched on type)
  const [userList,    setUserList]    = useState<TagItem[]>([]);
  const [projectList, setProjectList] = useState<TagItem[]>([]);
  const [managerList, setManagerList] = useState<TagItem[]>([]);

  // Searching indicators
  const [userSearching,    setUserSearching]    = useState(false);
  const [projectSearching, setProjectSearching] = useState(false);
  const [managerSearching, setManagerSearching] = useState(false);

  // Modal visibility
  const [statusModal,  setStatusModal]  = useState(false);
  const [userModal,    setUserModal]    = useState(false);
  const [projectModal, setProjectModal] = useState(false);
  const [sourceModal,  setSourceModal]  = useState(false);
  const [managerModal, setManagerModal] = useState(false);

  // ✅ useRef AFTER all useState
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}).start();
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get<{statuses: TagItem[]; sources: TagItem[]}>('mobile_crm/settings');
      setStatusList(res.statuses || []);
      setSourceList(res.sources  || []);
    } catch (e) {
      console.log('fetchSettings error:', e);
    }
  };

  const updateSearch = useCallback(<K extends keyof SearchParams>(key: K, value: SearchParams[K]) => {
    setSearch(prev => ({...prev, [key]: value}));
  }, []);

  // ─── Suggest APIs ──────────────────────────────────────────────────────────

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

  const suggestManagers = async (query: string) => {
    if (query.length < 3) { setManagerList([]); return; }
    setManagerSearching(true);
    try {
      const res = await api.get<{managers: TagItem[]}>(`mobile_crm/suggest/managers?input_str=${query.trim()}`);
      setManagerList(res.managers || []);
    } catch { setManagerList([]); }
    finally { setManagerSearching(false); }
  };

  // ─── Tag helpers ───────────────────────────────────────────────────────────

  const addToList = (key: 'selectedStatuses' | 'selectedUsers' | 'selectedProjects' | 'selectedSources' | 'selectedCp', item: TagItem) => {
    setSearch(prev => ({
      ...prev,
      [key]: prev[key].some((s: TagItem) => s.id === item.id) ? prev[key] : [...prev[key], item],
    }));
  };

  const removeFromList = (key: 'selectedStatuses' | 'selectedUsers' | 'selectedProjects' | 'selectedSources' | 'selectedCp', item: TagItem) => {
    setSearch(prev => ({...prev, [key]: prev[key].filter((s: TagItem) => s.id !== item.id)}));
  };

  // ─── Submit ────────────────────────────────────────────────────────────────

  const performSearch = async () => {
    // Build search params and navigate to SearchResults
    const params: Record<string, any> = {};
    if (search.name)          params.name          = search.name;
    if (search.phone)         params.phone         = search.phone;
    if (search.otherPhone)    params.other_phone   = search.otherPhone;
    if (search.email)         params.email         = search.email;
    if (search.leadNo)        params.lead_no       = search.leadNo;
    if (search.comment)       params.comment       = search.comment;
    if (search.visitDateFrom) params.visit_from    = search.visitDateFrom;
    if (search.visitDateUpto) params.visit_to      = search.visitDateUpto;
    if (search.ncdFrom)       params.ncd_from      = search.ncdFrom;
    if (search.ncdUpto)       params.ncd_to        = search.ncdUpto;
    if (search.createdFrom)   params.created_from  = search.createdFrom;
    if (search.createdUpto)   params.created_to    = search.createdUpto;
    if (search.selectedStatuses.length)  params.status_ids  = search.selectedStatuses.map(s => s.id);
    if (search.selectedUsers.length)     params.user_ids    = search.selectedUsers.map(u => u.id);
    if (search.selectedProjects.length)  params.project_ids = search.selectedProjects.map(p => p.id);
    if (search.selectedSources.length)   params.source_ids  = search.selectedSources.map(s => s.id);
    if (search.selectedManager)          params.manager_id  = search.selectedManager.id;
    if (search.selectedCp.length)        params.cp_ids      = search.selectedCp.map(c => c.id);

    navigation.navigate('SearchResults' as any, {searchParams: params});
  };

  const clearFilters = () => {
    setSearch(defaultSearch());
    setUserList([]);
    setProjectList([]);
    setManagerList([]);
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>Advanced Search</Text>
            <Text style={styles.headerSub}>Filter leads precisely</Text>
          </View>
          <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
            <Icon name="refresh" size={15} color="#F4A623" />
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Form */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* Saved Searches banner — matches Vue router-link to SavedSearches */}
        {/* <TouchableOpacity
          style={styles.savedSearchBanner}
          onPress={() => navigation.navigate('SavedSearches' as any)}
          activeOpacity={0.85}>
          <Icon name="bookmark" size={18} color="#FFFFFF" />
          <Text style={styles.savedSearchBannerText}>Saved Searches</Text>
          <Icon name="chevron-forward" size={18} color="#FFFFFF" />
        </TouchableOpacity> */}

        {/* Basic Info */}
        <SectionDivider title="BASIC INFO" />

        <FormField
          label="Name"
          value={search.name}
          onChangeText={t => updateSearch('name', t)}
          placeholder="Search by name"
          iconName="person-outline"
        />
        <FormField
          label="Phone Number"
          value={search.phone}
          onChangeText={t => updateSearch('phone', t)}
          placeholder="Search by phone"
          keyboardType="phone-pad"
          iconName="call-outline"
        />
        <FormField
          label="Secondary Number"
          value={search.otherPhone}
          onChangeText={t => updateSearch('otherPhone', t)}
          placeholder="Search by secondary phone"
          keyboardType="phone-pad"
          iconName="phone-portrait-outline"
        />
        <FormField
          label="Email"
          value={search.email}
          onChangeText={t => updateSearch('email', t)}
          placeholder="Search by email"
          keyboardType="email-address"
          iconName="mail-outline"
        />
        <FormField
          label="Lead Number"
          value={search.leadNo}
          onChangeText={t => updateSearch('leadNo', t)}
          placeholder="e.g. LEA90977100"
          iconName="barcode-outline"
        />
        <FormField
          label="Comment"
          value={search.comment}
          onChangeText={t => updateSearch('comment', t)}
          placeholder="Search in comments"
          multiline
          iconName="chatbubble-outline"
        />

        {/* Date Ranges */}
        <SectionDivider title="DATE FILTERS" />

        <DateRangeRow
          label="Visit Date"
          fromValue={search.visitDateFrom}
          toValue={search.visitDateUpto}
          onFromChange={t => updateSearch('visitDateFrom', t)}
          onToChange={t => updateSearch('visitDateUpto', t)}
        />
        <DateRangeRow
          label="Next Call Date (NCD)"
          fromValue={search.ncdFrom}
          toValue={search.ncdUpto}
          onFromChange={t => updateSearch('ncdFrom', t)}
          onToChange={t => updateSearch('ncdUpto', t)}
        />
        <DateRangeRow
          label="Created At"
          fromValue={search.createdFrom}
          toValue={search.createdUpto}
          onFromChange={t => updateSearch('createdFrom', t)}
          onToChange={t => updateSearch('createdUpto', t)}
        />

        {/* Tag Selectors */}
        <SectionDivider title="FILTERS" />

        <TagSelector
          label="Status"
          selected={search.selectedStatuses}
          onPress={() => setStatusModal(true)}
          onRemove={item => removeFromList('selectedStatuses', item)}
          placeholder="Select statuses"
        />

        <TagSelector
          label="Assigned To"
          selected={search.selectedUsers}
          onPress={() => setUserModal(true)}
          onRemove={item => removeFromList('selectedUsers', item)}
          placeholder="Type name to search (3+ chars)"
        />

        <TagSelector
          label="Project"
          selected={search.selectedProjects}
          onPress={() => setProjectModal(true)}
          onRemove={item => removeFromList('selectedProjects', item)}
          placeholder="Type project name to search"
        />

        <TagSelector
          label="Source"
          selected={search.selectedSources}
          onPress={() => setSourceModal(true)}
          onRemove={item => removeFromList('selectedSources', item)}
          placeholder="Select sources"
        />

        {/* Manager — single select */}
        <View style={selectorStyles.wrap}>
          <Text style={selectorStyles.label}>Manager</Text>
          <TouchableOpacity style={selectorStyles.box} onPress={() => setManagerModal(true)} activeOpacity={0.8}>
            <Icon name="person-circle-outline" size={16} color="#1E3A5F" />
            <Text style={[selectorStyles.placeholder, search.selectedManager && {color: '#1E293B', fontWeight: '600'}]}>
              {search.selectedManager ? search.selectedManager.name : 'Type name to search'}
            </Text>
            {search.selectedManager ? (
              <TouchableOpacity onPress={() => updateSearch('selectedManager', null)}>
                <Icon name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            ) : (
              <Icon name="chevron-down" size={14} color="#94A3B8" />
            )}
          </TouchableOpacity>
        </View>

        {/* Apply Button */}
        <View style={styles.applyRow}>
          <TouchableOpacity
            style={styles.applyBtn}
            onPress={performSearch}
            activeOpacity={0.9}>
            <Icon name="search" size={18} color="#FFFFFF" />
            <Text style={styles.applyBtnText}>Apply Search</Text>
          </TouchableOpacity>
        </View>

        <View style={{height: 40}} />
      </ScrollView>

      {/* ── Modals ── */}

      <TagSelectModal
        visible={statusModal}
        title="Select Status"
        items={statusList}
        selected={search.selectedStatuses}
        onSelect={item => addToList('selectedStatuses', item)}
        onRemove={item => removeFromList('selectedStatuses', item)}
        onClose={() => setStatusModal(false)}
      />

      <TagSelectModal
        visible={userModal}
        title="Assigned To"
        items={userList}
        selected={search.selectedUsers}
        onSelect={item => addToList('selectedUsers', item)}
        onRemove={item => removeFromList('selectedUsers', item)}
        onClose={() => setUserModal(false)}
        onSearch={suggestUsers}
        searchPlaceholder="Type 3+ chars to search users"
        noDataText="Type 3+ characters to search"
        searching={userSearching}
      />

      <TagSelectModal
        visible={projectModal}
        title="Project"
        items={projectList}
        selected={search.selectedProjects}
        onSelect={item => addToList('selectedProjects', item)}
        onRemove={item => removeFromList('selectedProjects', item)}
        onClose={() => setProjectModal(false)}
        onSearch={suggestProjects}
        searchPlaceholder="Type 3+ chars to search projects"
        noDataText="Type 3+ characters to search"
        searching={projectSearching}
      />

      <TagSelectModal
        visible={sourceModal}
        title="Select Source"
        items={sourceList}
        selected={search.selectedSources}
        onSelect={item => addToList('selectedSources', item)}
        onRemove={item => removeFromList('selectedSources', item)}
        onClose={() => setSourceModal(false)}
      />

      {/* Manager modal — single select */}
      <TagSelectModal
        visible={managerModal}
        title="Select Manager"
        items={managerList}
        selected={search.selectedManager ? [search.selectedManager] : []}
        multipleAllowed={false}
        onSelect={item => { updateSearch('selectedManager', item); setManagerModal(false); }}
        onRemove={() => updateSearch('selectedManager', null)}
        onClose={() => setManagerModal(false)}
        onSearch={suggestManagers}
        searchPlaceholder="Type 3+ chars to search managers"
        noDataText="Type 3+ characters to search"
        searching={managerSearching}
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
    paddingBottom: 20, paddingHorizontal: 20,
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
  headerTopRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: {fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerSub:   {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2},

  clearBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: 'rgba(244,166,35,0.3)',
  },
  clearBtnText: {fontSize: 13, color: '#F4A623', fontWeight: '700'},

  scroll:        {flex: 1},
  scrollContent: {paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24},

  savedSearchBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: '#1E3A5F',
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20,
    marginTop: 16, marginBottom: 4,
  },
  savedSearchBannerText: {
    flex: 1, fontSize: 15, fontWeight: '700',
    color: '#FFFFFF', textAlign: 'center',
  },

  applyRow: {marginTop: 8},
  applyBtn: {
    height: 54, borderRadius: 16,
    backgroundColor: '#1E3A5F',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  applyBtnText: {fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3},
});

export default SearchScreen;
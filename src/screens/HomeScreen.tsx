// src/screens/HomeScreen.tsx
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Animated,
  Alert,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {CompositeNavigationProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {RootStackParamList} from '../types';
import {BottomTabParamList} from '../navigation/BottomNavigator';
import {getUser, clearUser} from '../utils/auth';
import api from '../utils/api';

const {width} = Dimensions.get('window');

// ✅ CompositeNavigationProp gives access to BOTH tab navigator (for Leads)
//    and root stack (for Login, LeadDetail etc.)
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Dashboard'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

interface DashboardData {
  todays_call: number;
  backlogs: number;
}

const LEAD_STATUSES = [
  {id: 6,  label: 'Hot Leads',         icon: 'flame',        color: '#FF6B35'},
  {id: 8,  label: 'Visit Planned',     icon: 'home',         color: '#10B981'},
  {id: 1,  label: 'New Leads',         icon: 'star',         color: '#6366F1'},
  {id: 2,  label: 'Attempted Contact', icon: 'call',         color: '#F59E0B'},
  {id: 3,  label: 'Following Up',      icon: 'sync-circle',  color: '#3B82F6'},
];

// ─── StatBadge ────────────────────────────────────────────────────────────────

interface StatBadgeProps {
  value: number;
  label: string;
  accent: string;
  delay: number;
}

const StatBadge: React.FC<StatBadgeProps> = ({value, label, accent, delay}) => {
  const opacity   = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity,    {toValue: 1, duration: 400, useNativeDriver: true}),
        Animated.spring(translateY, {toValue: 0, tension: 90, friction: 9, useNativeDriver: true}),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[badgeStyles.wrap, {opacity, transform: [{translateY}]}]}>
      <View style={[badgeStyles.pill, {borderColor: accent + '30', backgroundColor: accent + '10'}]}>
        <Text style={[badgeStyles.value, {color: accent}]}>{value}</Text>
        <Text style={badgeStyles.label}>{label}</Text>
      </View>
    </Animated.View>
  );
};

const badgeStyles = StyleSheet.create({
  wrap: {flex: 1},
  pill: {
    borderRadius: 16, borderWidth: 1.5,
    paddingVertical: 14, paddingHorizontal: 10,
    alignItems: 'center', gap: 4,
  },
  value: {fontSize: 28, fontWeight: '800', letterSpacing: -0.5},
  label: {fontSize: 11, color: '#94A3B8', fontWeight: '600', textAlign: 'center', letterSpacing: 0.3},
});

// ─── QuickNavCard ─────────────────────────────────────────────────────────────

interface QuickNavCardProps {
  iconName: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  delay: number;
  accentColor: string;
}

const QuickNavCard: React.FC<QuickNavCardProps> = ({
  iconName, title, subtitle, onPress, delay, accentColor,
}) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(-16)).current;
  const scale      = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity,    {toValue: 1, duration: 380, useNativeDriver: true}),
        Animated.spring(translateX, {toValue: 0, tension: 90, friction: 9, useNativeDriver: true}),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePressIn  = useCallback(() =>
    Animated.spring(scale, {toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true}).start(),
  []); // eslint-disable-line react-hooks/exhaustive-deps
  const handlePressOut = useCallback(() =>
    Animated.spring(scale, {toValue: 1, tension: 200, friction: 10, useNativeDriver: true}).start(),
  []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[navStyles.wrapper, {opacity, transform: [{translateX}, {scale}]}]}>
      <TouchableOpacity
        style={navStyles.card}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}>
        <View style={[navStyles.strip, {backgroundColor: accentColor}]} />
        <View style={navStyles.cardInner}>
          <View style={[navStyles.iconBubble, {backgroundColor: accentColor + '18'}]}>
            <Icon name={iconName} size={22} color={accentColor} />
          </View>
          <View style={navStyles.textBlock}>
            <Text style={navStyles.cardTitle}>{title}</Text>
            {subtitle != null && subtitle.length > 0 && (
              <Text style={navStyles.subtitle}>{subtitle}</Text>
            )}
          </View>
          <View style={[navStyles.arrowBadge, {backgroundColor: accentColor + '18'}]}>
            <Icon name="chevron-forward" size={16} color={accentColor} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const navStyles = StyleSheet.create({
  wrapper: {marginBottom: 12},
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', minHeight: 72,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  strip: {position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, borderTopLeftRadius: 16, borderBottomLeftRadius: 16},
  cardInner: {flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingLeft: 22, paddingRight: 16, gap: 14},
  iconBubble: {width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center'},
  textBlock: {flex: 1},
  cardTitle: {fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 2, letterSpacing: -0.1},
  subtitle: {fontSize: 12, color: '#94A3B8', fontWeight: '500'},
  arrowBadge: {width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center'},
});

// ─── StatusCell ───────────────────────────────────────────────────────────────

interface StatusCellProps {
  iconName: string;
  label: string;
  color: string;
  onPress: () => void;
  isRightCol: boolean;
  isLastRow: boolean;
}

const StatusCell: React.FC<StatusCellProps> = ({
  iconName, label, color, onPress, isRightCol, isLastRow,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn  = useCallback(() =>
    Animated.spring(scale, {toValue: 0.93, tension: 200, friction: 10, useNativeDriver: true}).start(),
  []); // eslint-disable-line react-hooks/exhaustive-deps
  const handlePressOut = useCallback(() =>
    Animated.spring(scale, {toValue: 1, tension: 200, friction: 10, useNativeDriver: true}).start(),
  []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[
      cellStyles.wrap,
      isRightCol && cellStyles.rightCol,
      isLastRow  && cellStyles.lastRow,
      {transform: [{scale}]},
    ]}>
      <TouchableOpacity
        style={cellStyles.inner}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}>
        <View style={[cellStyles.iconRing, {backgroundColor: color + '15', borderColor: color + '30'}]}>
          <Icon name={iconName} size={24} color={color} />
        </View>
        <Text style={cellStyles.cellLabel}>{label}</Text>
        <View style={[cellStyles.dot, {backgroundColor: color}]} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const cellStyles = StyleSheet.create({
  wrap: {width: '50%', minHeight: 110, borderBottomWidth: 1, borderRightWidth: 1, borderColor: '#F1F5F9', backgroundColor: '#FFFFFF'},
  rightCol: {borderRightWidth: 0},
  lastRow:  {borderBottomWidth: 0},
  inner: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 14, gap: 8},
  iconRing: {width: 52, height: 52, borderRadius: 16, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center'},
  cellLabel: {fontSize: 12, color: '#475569', fontWeight: '600', textAlign: 'center', letterSpacing: 0.1},
  dot: {width: 6, height: 6, borderRadius: 3},
});

// ─── SectionHeader ────────────────────────────────────────────────────────────

const SectionHeader: React.FC<{title: string; iconName: string}> = ({title, iconName}) => (
  <View style={sectionStyles.row}>
    <Icon name={iconName} size={14} color="#64748B" />
    <Text style={sectionStyles.title}>{title}</Text>
    <View style={sectionStyles.line} />
  </View>
);

const sectionStyles = StyleSheet.create({
  row:   {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14, marginTop: 4},
  title: {fontSize: 13, fontWeight: '700', color: '#64748B', letterSpacing: 0.8, textTransform: 'uppercase'},
  line:  {flex: 1, height: 1, backgroundColor: '#E2E8F0'},
});

// ─── HomeScreen ───────────────────────────────────────────────────────────────

const HomeScreen: React.FC<Props> = ({navigation}) => {
  const [userName,      setUserName]      = useState('');
  const [userEmail,     setUserEmail]     = useState('');
  const [todayCount,    setTodayCount]    = useState(0);
  const [blCount,       setBlCount]       = useState(0);
  const [statusListIds] = useState<number[]>([1, 2, 3, 6, 8]);

  const headerOpacity    = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-10)).current;
  const fabScale         = useRef(new Animated.Value(0)).current;
  const bodyOpacity      = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadUser();
    fetchDashboard();

    const anim = Animated.sequence([
      Animated.parallel([
        Animated.timing(headerOpacity,    {toValue: 1, duration: 500, useNativeDriver: true}),
        Animated.timing(headerTranslateY, {toValue: 0, duration: 500, useNativeDriver: true}),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(bodyOpacity, {toValue: 1, duration: 400, useNativeDriver: true}),
        Animated.spring(fabScale,    {toValue: 1, tension: 80, friction: 7, useNativeDriver: true}),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadUser = async () => {
    try {
      const user = await getUser();
      if (user) {
        setUserName(user.name);
        setUserEmail(user.email);
      }
    } catch (e) {
      console.log('loadUser error:', e);
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await api.get<DashboardData>('mobile_crm/dashboard');
      setTodayCount(res.todays_call);
      setBlCount(res.backlogs);
    } catch (e) {
      console.log('dashboard error:', e);
    }
  };

  const handleLogout = useCallback(() => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await clearUser();
          navigation.replace('Login');
        },
      },
    ]);
  }, [navigation]);

  // ✅ Navigate to Leads tab directly — works because HomeScreen's navigation
  //    is now typed as CompositeNavigationProp which includes the tab navigator
  const goToLeads = useCallback((statusId: number | 'all') => {
    navigation.navigate('Leads', {statusId});
  }, [navigation]);

  const visibleStatuses = LEAD_STATUSES.filter(s => statusListIds.includes(s.id));
  const allCells = [
    ...visibleStatuses,
    {id: -1, label: 'View All', icon: 'grid', color: '#6366F1'},
  ];
  const totalRows = Math.ceil(allCells.length / 2);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* ── Header ── */}
      <Animated.View style={[styles.header, {opacity: headerOpacity, transform: [{translateY: headerTranslateY}]}]}>
        <View style={styles.blobTR} />
        <View style={styles.blobBL} />

        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>LQ</Text>
            </View>
            <View>
              <Text style={styles.brandName}>
                Lead<Text style={styles.brandAccent}>Quest</Text>
              </Text>
              <Text style={styles.brandTag}>PROPERTY CRM</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.avatarBtn} onPress={handleLogout}>
            <Text style={styles.avatarText}>
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.greetBlock}>
          <Text style={styles.greetSub}>{greeting}</Text>
          <Text style={styles.greetName}>{userName || 'User'}</Text>
          <Text style={styles.greetEmail}>{userEmail}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatBadge value={todayCount} label={'Today\'s\nCalls'}    accent="#F4A623" delay={500} />
          <View style={styles.statsDivider} />
          <StatBadge value={blCount}    label={'Pending\nBacklogs'}   accent="#10B981" delay={650} />
          <View style={styles.statsDivider} />
          <StatBadge value={visibleStatuses.length} label={'Active\nStatuses'} accent="#6366F1" delay={800} />
        </View>
      </Animated.View>

      {/* ── Scrollable Body ── */}
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Animated.View style={{opacity: bodyOpacity}}>

          {/* Quick Actions */}
          <View style={styles.section}>
            <SectionHeader title="Quick Actions" iconName="flash" />
            <QuickNavCard
              iconName="call"
              title="Today's Calls"
              subtitle={`${todayCount} call${todayCount !== 1 ? 's' : ''} scheduled for today`}
              onPress={() => navigation.navigate('Leads', {statusId: 'all', todaysCallOnly: true})}
              delay={200}
              accentColor="#F4A623"
            />
            <QuickNavCard
              iconName="layers"
              title="Backlogs"
              subtitle={`${blCount} overdue call${blCount !== 1 ? 's' : ''} need attention`}
              // Backlogs card
              onPress={() => navigation.navigate('Leads', {statusId: 'all', backlogsOnly: true})}
              delay={300}
              accentColor="#EF4444"
            />
            <QuickNavCard
              iconName="document-text"
              title="Call Logs"
              subtitle="Review your call history"
              onPress={() => navigation.navigate('CallLogs')}
              delay={400}
              accentColor="#3B82F6"
            />
          </View>

          {/* Leads by Status */}
          <View style={styles.section}>
            <SectionHeader title="Leads by Status" iconName="home" />
            <View style={styles.summaryCard}>
              <View style={styles.statusGrid}>
                {allCells.map((cell, index) => {
                  const isRightCol = index % 2 !== 0;
                  const rowIndex   = Math.floor(index / 2);
                  const isLastRow  = rowIndex === totalRows - 1;
                  return (
                    <StatusCell
                      key={cell.id}
                      iconName={cell.icon}
                      label={cell.label}
                      color={cell.color}
                      isRightCol={isRightCol}
                      isLastRow={isLastRow}
                      // ✅ Navigate directly to Leads tab — same tab navigator
                      onPress={() => goToLeads(cell.id === -1 ? 'all' : cell.id)}
                    />
                  );
                })}
              </View>
            </View>
          </View>

          {/* Tools */}
          {/* <View style={styles.section}>
            <SectionHeader title="Tools" iconName="construct" />
            <TouchableOpacity
              style={styles.savedSearch}
              onPress={() => navigation.navigate('Leads', {statusId: 'all'})}
              activeOpacity={0.85}>
              <View style={styles.savedSearchIcon}>
                <Icon name="bookmark" size={20} color="#6366F1" />
              </View>
              <View style={styles.savedSearchTextWrap}>
                <Text style={styles.savedSearchTitle}>Saved Searches</Text>
                <Text style={styles.savedSearchSub}>Your bookmarked lead filters</Text>
              </View>
              <View style={styles.savedSearchArrowWrap}>
                <Icon name="chevron-forward" size={16} color="#64748B" />
              </View>
            </TouchableOpacity>
          </View> */}

          <View style={styles.bottomPad} />
        </Animated.View>
      </Animated.ScrollView>

      {/* ── FAB ── */}
      <Animated.View style={[styles.fabWrapper, {transform: [{scale: fabScale}]}]}>
        <TouchableOpacity
          style={styles.fab}
onPress={() => navigation.navigate('LeadForm')}
          activeOpacity={0.85}>
          <Text style={styles.fabIcon}>＋</Text>
        </TouchableOpacity>
        <Text style={styles.fabLabel}>New Lead</Text>
      </Animated.View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8FAFC'},

  header: {
    backgroundColor: '#1E3A5F',
    paddingHorizontal: 22, paddingTop: 52, paddingBottom: 28,
    overflow: 'hidden',
  },
  blobTR: {
    position: 'absolute', top: -60, right: -60,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#F4A623', opacity: 0.12,
  },
  blobBL: {
    position: 'absolute', bottom: -40, left: -40,
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: '#3B82F6', opacity: 0.15,
  },

  topBar:    {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22},
  brandRow:  {flexDirection: 'row', alignItems: 'center', gap: 10},
  logoMark:  {width: 38, height: 38, borderRadius: 10, backgroundColor: '#F4A623', justifyContent: 'center', alignItems: 'center'},
  logoMarkText: {fontSize: 13, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5},
  brandName: {fontSize: 18, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  brandAccent: {color: '#F4A623'},
  brandTag:  {fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.4)', letterSpacing: 3},

  avatarBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#F4A623', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#F4A623', shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  avatarText: {fontSize: 17, fontWeight: '800', color: '#FFFFFF'},

  greetBlock: {marginBottom: 24},
  greetSub:   {fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 4},
  greetName:  {fontSize: 24, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5, marginBottom: 2},
  greetEmail: {fontSize: 12, color: 'rgba(255,255,255,0.4)'},

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 6, paddingHorizontal: 8, gap: 4,
  },
  statsDivider: {width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.12)'},

  scroll:        {flex: 1},
  scrollContent: {paddingTop: 20, paddingHorizontal: 18},
  section:       {marginBottom: 22},

  summaryCard: {
    backgroundColor: '#FFFFFF', borderRadius: 18, overflow: 'hidden',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  statusGrid: {flexDirection: 'row', flexWrap: 'wrap'},

  savedSearch: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, gap: 14,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  savedSearchIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#F0F4FF', justifyContent: 'center', alignItems: 'center',
  },
  savedSearchTextWrap: {flex: 1},
  savedSearchTitle: {fontSize: 15, fontWeight: '700', color: '#1E293B'},
  savedSearchSub:   {fontSize: 12, color: '#94A3B8', marginTop: 2},
  savedSearchArrowWrap: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center',
  },

  fabWrapper: {position: 'absolute', bottom: 90, right: 20, alignItems: 'center', gap: 4},
  fab: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
    borderWidth: 2, borderColor: '#F4A623',
  },
  fabIcon:  {fontSize: 26, color: '#FFFFFF', lineHeight: 32},
  fabLabel: {fontSize: 10, fontWeight: '700', color: '#64748B', letterSpacing: 0.5},

  bottomPad: {height: 110},
});

export default HomeScreen;
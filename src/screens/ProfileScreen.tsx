// src/screens/ProfileScreen.tsx
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  Animated,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {getUser, clearUser} from '../utils/auth';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import api from '../utils/api';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const [userName,  setUserName]  = useState('');
  const [userEmail, setUserEmail] = useState('');

  const headerAnim  = useRef(new Animated.Value(0)).current;
  const cardAnim    = useRef(new Animated.Value(0)).current;
  const cardSlide   = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    (async () => {
      const user = await getUser();
      if (user) {
        setUserName(user.name);
        setUserEmail(user.email);
      }
    })();

    Animated.sequence([
      Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}),
      Animated.parallel([
        Animated.timing(cardAnim,  {toValue: 1, duration: 400, useNativeDriver: true}),
        Animated.spring(cardSlide, {toValue: 0, tension: 80, friction: 9, useNativeDriver: true}),
      ]),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete('logout');
            } catch (_) {}
            await clearUser();
            navigation.replace('Login');
          },
        },
      ],
    );
  };

  // Derive initials (up to 2 chars)
  const initials = userName
    ? userName.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'U';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A5F" />

      {/* ── Header ── */}
      <Animated.View style={[styles.header, {opacity: headerAnim}]}>
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        {/* Avatar + name in header */}
        <View style={styles.headerContent}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.headerName}>{userName || 'User'}</Text>
          <Text style={styles.headerEmail}>{userEmail}</Text>
        </View>
      </Animated.View>

      {/* ── Body ── */}
      <Animated.View style={[styles.body, {opacity: cardAnim, transform: [{translateY: cardSlide}]}]}>

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Icon name="person-outline" size={18} color="#1E3A5F" />
            </View>
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>{userName || '—'}</Text>
            </View>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Icon name="mail-outline" size={18} color="#1E3A5F" />
            </View>
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{userEmail || '—'}</Text>
            </View>
          </View>
        </View>

        {/* App info card */}
        <View style={styles.appCard}>
          <View style={styles.appRow}>
            <View style={[styles.appIconWrap, {backgroundColor: '#FFF7ED'}]}>
              <Icon name="business-outline" size={18} color="#F4A623" />
            </View>
            <View style={styles.appText}>
              <Text style={styles.appLabel}>Application</Text>
              <Text style={styles.appValue}>LeadQuest CRM</Text>
            </View>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.appRow}>
            <View style={[styles.appIconWrap, {backgroundColor: '#F0FDF4'}]}>
              <Icon name="shield-checkmark-outline" size={18} color="#10B981" />
            </View>
            <View style={styles.appText}>
              <Text style={styles.appLabel}>Role</Text>
              <Text style={styles.appValue}>Sales Executive</Text>
            </View>
          </View>
        </View>

        {/* Sign out button */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}>
          <View style={styles.signOutIconWrap}>
            <Icon name="log-out-outline" size={20} color="#EF4444" />
          </View>
          <Text style={styles.signOutText}>Sign Out</Text>
          <Icon name="chevron-forward" size={18} color="#EF4444" />
        </TouchableOpacity>

        <Text style={styles.versionText}>LeadQuest Mobile CRM · v1.0.0</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8FAFC'},

  // ── Header ──
  header: {
    backgroundColor: '#1E3A5F',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 48,
    paddingHorizontal: 24,
    overflow: 'hidden',
    alignItems: 'center',
  },
  headerDecor1: {
    position: 'absolute', top: -60, right: -60,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#F4A623', opacity: 0.12,
  },
  headerDecor2: {
    position: 'absolute', bottom: -40, left: -40,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: '#3B82F6', opacity: 0.15,
  },
  headerContent: {alignItems: 'center', gap: 8},

  avatarRing: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 3, borderColor: '#F4A623',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 4,
  },
  avatarCircle: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: '#F4A623',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText:   {fontSize: 30, fontWeight: '900', color: '#FFFFFF'},
  headerName:   {fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerEmail:  {fontSize: 13, color: 'rgba(255,255,255,0.55)', fontWeight: '500'},

  // ── Body ──
  body: {
    flex: 1,
    marginTop: -24,
    paddingHorizontal: 18,
    paddingTop: 0,
  },

  // Info card
  infoCard: {
    backgroundColor: '#FFFFFF', borderRadius: 18,
    padding: 6, marginBottom: 12,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 14, paddingVertical: 14, paddingHorizontal: 12,
  },
  infoIconWrap: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center', alignItems: 'center',
    flexShrink: 0,
  },
  infoText:  {flex: 1},
  infoLabel: {fontSize: 11, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.3, marginBottom: 3, textTransform: 'uppercase'},
  infoValue: {fontSize: 15, fontWeight: '700', color: '#1E293B'},
  infoDivider: {height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 12},

  // App card
  appCard: {
    backgroundColor: '#FFFFFF', borderRadius: 18,
    padding: 6, marginBottom: 20,
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  appRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 14, paddingVertical: 14, paddingHorizontal: 12,
  },
  appIconWrap: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  appText:  {flex: 1},
  appLabel: {fontSize: 11, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.3, marginBottom: 3, textTransform: 'uppercase'},
  appValue: {fontSize: 15, fontWeight: '700', color: '#1E293B'},

  // Sign out button
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#FEF2F2',
    borderRadius: 18, paddingVertical: 16, paddingHorizontal: 18,
    borderWidth: 1.5, borderColor: '#FECACA',
    shadowColor: '#EF4444', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
  },
  signOutIconWrap: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FECACA',
    justifyContent: 'center', alignItems: 'center',
  },
  signOutText: {
    flex: 1, fontSize: 16, fontWeight: '700',
    color: '#EF4444', letterSpacing: 0.2,
  },

  versionText: {
    fontSize: 11, color: '#CBD5E1', fontWeight: '500',
    textAlign: 'center', marginTop: 24,
  },
});

export default ProfileScreen;
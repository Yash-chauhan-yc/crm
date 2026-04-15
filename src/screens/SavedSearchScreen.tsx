// src/screens/SavedSearchesScreen.tsx
import React, {useEffect, useState, useRef} from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import api from '../utils/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SavedSearches'>;
};

interface SavedSearch {
  id: number;
  name: string;
}

// ─── SavedSearchesScreen ──────────────────────────────────────────────────────

const SavedSearchesScreen: React.FC<Props> = ({navigation}) => {
  const [searches,  setSearches]  = useState<SavedSearch[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [deleting,  setDeleting]  = useState<number | null>(null);

  const headerAnim  = useRef(new Animated.Value(0)).current;
  const listAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerAnim, {toValue: 1, duration: 400, useNativeDriver: true}),
      Animated.timing(listAnim,   {toValue: 1, duration: 300, useNativeDriver: true}),
    ]).start();
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get<{searches: SavedSearch[]}>('mobile_crm/saved_searches');
      setSearches(res.searches || []);
    } catch (e) {
      console.log('loadData error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (search: SavedSearch) => {
    Alert.alert(
      'Delete Search',
      `Delete "${search.name}"?`,
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            setDeleting(search.id);
            try {
              await api.delete(`mobile_crm/saved_searches/${search.id}`);
              setSearches(prev => prev.filter(s => s.id !== search.id));
            } catch (e: any) {
              Alert.alert('Error', e?.message || 'Could not delete search.');
            } finally {
              setDeleting(null);
            }
          },
        },
      ],
    );
  };

  const handleApply = (search: SavedSearch) => {
    navigation.navigate('SearchResults' as any, {ssId: search.id, title: search.name});
  };

  // ─── Render ────────────────────────────────────────────────────────────────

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
            <Text style={styles.headerTitle}>Saved Searches</Text>
            <Text style={styles.headerSub}>Your bookmarked filters</Text>
          </View>
          {searches.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{searches.length}</Text>
            </View>
          )}
        </View>
      </Animated.View>

      {/* Content */}
      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#1E3A5F" />
          <Text style={styles.loaderText}>Loading searches...</Text>
        </View>
      ) : searches.length === 0 ? (
        <Animated.View style={[styles.emptyWrap, {opacity: listAnim}]}>
          <View style={styles.emptyIconWrap}>
            <Icon name="bookmark-outline" size={52} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>No Saved Searches</Text>
          <Text style={styles.emptySub}>
            Run a search and save it to find leads faster next time.
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.goBack()}>
            <Icon name="search" size={16} color="#FFFFFF" />
            <Text style={styles.emptyBtnText}>Go to Search</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : (
        <Animated.View style={[{flex: 1}, {opacity: listAnim}]}>
          <FlatList
            data={searches}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({item, index}) => (
              <SearchRow
                search={item}
                index={index}
                onApply={() => handleApply(item)}
                onDelete={() => handleDelete(item)}
                deleting={deleting === item.id}
              />
            )}
          />
        </Animated.View>
      )}
    </View>
  );
};

// ─── SearchRow ────────────────────────────────────────────────────────────────

const SearchRow: React.FC<{
  search: SavedSearch;
  index: number;
  onApply: () => void;
  onDelete: () => void;
  deleting: boolean;
}> = ({search, index, onApply, onDelete, deleting}) => {
  const scale   = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(index * 60),
      Animated.parallel([
        Animated.timing(opacity,    {toValue: 1, duration: 300, useNativeDriver: true}),
        Animated.spring(translateY, {toValue: 0, tension: 90, friction: 9, useNativeDriver: true}),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePressIn  = () => Animated.spring(scale, {toValue: 0.98, tension: 200, friction: 10, useNativeDriver: true}).start();
  const handlePressOut = () => Animated.spring(scale, {toValue: 1,    tension: 200, friction: 10, useNativeDriver: true}).start();

  // Pick accent from index
  const accents = ['#6366F1', '#F4A623', '#10B981', '#EF4444', '#3B82F6', '#8B5CF6'];
  const accent  = accents[index % accents.length];

  return (
    <Animated.View style={[rowStyles.wrap, {opacity, transform: [{translateY}, {scale}]}]}>
      <TouchableOpacity
        style={rowStyles.card}
        onPress={onApply}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}>
        {/* Left accent strip */}
        <View style={[rowStyles.strip, {backgroundColor: accent}]} />

        {/* Icon */}
        <View style={[rowStyles.iconWrap, {backgroundColor: accent + '15'}]}>
          <Icon name="bookmark" size={20} color={accent} />
        </View>

        {/* Name */}
        <View style={rowStyles.textWrap}>
          <Text style={rowStyles.name}>{search.name}</Text>
          <Text style={rowStyles.sub}>Tap to apply this search</Text>
        </View>

        {/* Delete */}
        <TouchableOpacity
          style={rowStyles.deleteBtn}
          onPress={onDelete}
          disabled={deleting}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          {deleting ? (
            <ActivityIndicator size="small" color="#EF4444" />
          ) : (
            <View style={rowStyles.deleteCircle}>
              <Icon name="trash-outline" size={15} color="#EF4444" />
            </View>
          )}
        </TouchableOpacity>

        {/* Arrow */}
        <View style={[rowStyles.arrowWrap, {backgroundColor: accent + '15'}]}>
          <Icon name="chevron-forward" size={16} color={accent} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const rowStyles = StyleSheet.create({
  wrap: {marginHorizontal: 16, marginBottom: 10},
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingLeft: 20, paddingRight: 14, gap: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#1E3A5F', shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  strip: {position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, borderTopLeftRadius: 16, borderBottomLeftRadius: 16},
  iconWrap: {width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', flexShrink: 0},
  textWrap: {flex: 1},
  name: {fontSize: 15, fontWeight: '700', color: '#1E293B', letterSpacing: -0.1},
  sub:  {fontSize: 12, color: '#94A3B8', marginTop: 2, fontWeight: '500'},
  deleteBtn: {padding: 4, flexShrink: 0},
  deleteCircle: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
    justifyContent: 'center', alignItems: 'center',
  },
  arrowWrap: {width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexShrink: 0},
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8FAFC'},

  header: {
    backgroundColor: '#1E3A5F',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20, paddingHorizontal: 16,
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
  headerRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitles: {flex: 1},
  headerTitle:  {fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  headerSub:    {fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2},
  countBadge:   {backgroundColor: '#F4A623', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3},
  countText:    {fontSize: 12, fontWeight: '800', color: '#FFFFFF'},

  listContent: {paddingTop: 16, paddingBottom: 32},

  loaderWrap: {flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12},
  loaderText: {fontSize: 14, color: '#94A3B8', fontWeight: '500'},

  emptyWrap: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 40, gap: 12,
  },
  emptyIconWrap: {
    width: 96, height: 96, borderRadius: 28,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  emptyTitle: {fontSize: 20, fontWeight: '800', color: '#334155'},
  emptySub: {fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20},
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1E3A5F', borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 12, marginTop: 8,
  },
  emptyBtnText: {fontSize: 14, fontWeight: '700', color: '#FFFFFF'},
});

export default SavedSearchesScreen;
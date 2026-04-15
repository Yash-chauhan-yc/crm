// src/navigation/BottomNavigator.tsx
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Platform} from 'react-native';
import {createBottomTabNavigator, BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {Colors, Shadows, BorderRadius} from '../theme';

import HomeScreen    from '../screens/HomeScreen';
import LeadsScreen   from '../screens/LeadsScreen';
import SearchScreen  from '../screens/SearchScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Leads accepts statusId param so HomeScreen can navigate with a filter
export type BottomTabParamList = {
  Dashboard: undefined;
  Leads: {
    statusId?: number | 'all' | 'others';
    todaysCallOnly?: boolean;
    backlogsOnly?: boolean;        //  add this
  } | undefined;
  Search: undefined;
  Profile: undefined;
};
const Tab = createBottomTabNavigator<BottomTabParamList>();

// ─── Icon components ──────────────────────────────────────────────────────────

const HomeIcon = ({color, focused}: {color: string; focused: boolean}) => (
  <View style={iconStyles.wrapper}>
    <View style={[iconStyles.houseBase, {borderColor: color}]}>
      <View style={[iconStyles.houseRoof, {borderBottomColor: color}]} />
      {focused && <View style={[iconStyles.houseDoor, {backgroundColor: color}]} />}
    </View>
  </View>
);

const LeadsIcon = ({color, focused}: {color: string; focused: boolean}) => (
  <View style={iconStyles.wrapper}>
    <View style={[iconStyles.leadCircle, {borderColor: color}]}>
      {focused && <View style={[iconStyles.leadDot, {backgroundColor: color}]} />}
    </View>
    <View style={[iconStyles.leadLine, {backgroundColor: color}]} />
    <View style={[iconStyles.leadLineShort, {backgroundColor: color}]} />
  </View>
);

const SearchIcon = ({color}: {color: string}) => (
  <View style={iconStyles.wrapper}>
    <View style={[iconStyles.searchCircle, {borderColor: color}]} />
    <View style={[iconStyles.searchHandle, {backgroundColor: color, transform: [{rotate: '45deg'}]}]} />
  </View>
);

const ProfileIcon = ({color, focused}: {color: string; focused: boolean}) => (
  <View style={iconStyles.wrapper}>
    <View style={[iconStyles.profileHead, {borderColor: color, backgroundColor: focused ? color + '22' : 'transparent'}]} />
    <View style={[iconStyles.profileBody, {borderColor: color}]} />
  </View>
);

const iconStyles = StyleSheet.create({
  wrapper: {width: 24, height: 24, alignItems: 'center', justifyContent: 'center'},
  houseBase: {width: 16, height: 10, borderWidth: 2, borderTopWidth: 0, borderRadius: 2, marginTop: 6, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 1},
  houseRoof: {position: 'absolute', top: -9, width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderBottomWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent'},
  houseDoor: {width: 5, height: 6, borderRadius: 1},
  leadCircle: {width: 10, height: 10, borderRadius: 5, borderWidth: 2, marginBottom: 2},
  leadDot: {width: 4, height: 4, borderRadius: 2},
  leadLine: {width: 14, height: 2, borderRadius: 1, marginBottom: 2},
  leadLineShort: {width: 10, height: 2, borderRadius: 1},
  searchCircle: {width: 13, height: 13, borderRadius: 7, borderWidth: 2, position: 'absolute', top: 0, left: 0},
  searchHandle: {width: 2, height: 7, borderRadius: 1, position: 'absolute', bottom: 0, right: 2},
  profileHead: {width: 10, height: 10, borderRadius: 5, borderWidth: 2, marginBottom: 2},
  profileBody: {width: 16, height: 8, borderRadius: 8, borderWidth: 2, borderBottomWidth: 0},
});

// ─── Custom Tab Bar ───────────────────────────────────────────────────────────

const CustomTabBar: React.FC<BottomTabBarProps> = ({state, descriptors, navigation}) => {
  const tabs = [
    {key: 'Dashboard', label: 'Home',    Icon: HomeIcon},
    {key: 'Leads',     label: 'Leads',   Icon: LeadsIcon},
    {key: 'Search',    label: 'Search',  Icon: SearchIcon},
    {key: 'Profile',   label: 'Log Out', Icon: ProfileIcon},
  ];

  return (
    <View style={tabStyles.container}>
      <View style={tabStyles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const {options} = descriptors[route.key];
          const tab = tabs.find(t => t.key === route.name);
          if (!tab) return null;
          const color = focused ? Colors.primary : Colors.textMuted;

          const onPress = () => {
            const event = navigation.emit({type: 'tabPress', target: route.key, canPreventDefault: true});
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={focused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={tabStyles.tab}
              activeOpacity={0.7}>
              {focused && <View style={tabStyles.activePill} />}
              <tab.Icon color={color} focused={focused} />
              <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{tab.label}</Text>
              {focused && <View style={tabStyles.activeDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const tabStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    ...Shadows.medium,
  },
  bar: {flexDirection: 'row', paddingHorizontal: 8},
  tab: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 6, gap: 4, position: 'relative',
    borderRadius: BorderRadius.md, minHeight: 52,
  },
  activePill: {
    position: 'absolute', top: 0, bottom: 0, left: 4, right: 4,
    backgroundColor: Colors.primary + '12',
    borderRadius: BorderRadius.md,
  },
  label: {fontSize: 10, fontWeight: '600', color: Colors.textMuted, letterSpacing: 0.3},
  labelActive: {color: Colors.primary, fontWeight: '700'},
  activeDot: {
    position: 'absolute', bottom: 4,
    width: 4, height: 4, borderRadius: 2,
    backgroundColor: Colors.accent,
  },
});

// ─── Navigator ────────────────────────────────────────────────────────────────

const BottomTabNavigator: React.FC = () => (
  <Tab.Navigator
    tabBar={props => <CustomTabBar {...props} />}
    screenOptions={{headerShown: false}}>
    <Tab.Screen name="Dashboard" component={HomeScreen} />
    <Tab.Screen name="Leads"     component={LeadsScreen} />
    <Tab.Screen name="Search"    component={SearchScreen} />
    <Tab.Screen name="Profile"   component={ProfileScreen} />
  </Tab.Navigator>
);

export default BottomTabNavigator;
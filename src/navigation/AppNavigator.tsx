// src/navigation/AppNavigator.tsx
import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import {getToken} from '../utils/auth';

import SplashScreen         from '../screens/SplashScreen';
import LoginScreen          from '../screens/LoginScreen';
import BottomTabNavigator   from './BottomNavigator';
import LeadDetailScreen     from '../screens/LeadDetailScreen';
import SavedSearchesScreen  from '../screens/SavedSearchScreen';
import SearchResultsScreen  from '../screens/SearchResultScreen';
import CallLogsScreen from '../screens/CallLogScreen';
import LeadFormScreen from '../screens/LeadFormScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Splash');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getToken();
      setInitialRoute(token ? 'Home' : 'Splash');
      setReady(true);
    };
    checkAuth();
  }, []);

  if (!ready) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{headerShown: false, animation: 'fade'}}>
        <Stack.Screen name="Splash"         component={SplashScreen}        options={{animation: 'none'}} />
        <Stack.Screen name="Login"          component={LoginScreen}         options={{animation: 'fade'}} />
        <Stack.Screen name="Home"           component={BottomTabNavigator}  options={{animation: 'fade'}} />
        <Stack.Screen name="LeadDetail"     component={LeadDetailScreen}    options={{animation: 'slide_from_right'}} />
        <Stack.Screen name="SavedSearches"  component={SavedSearchesScreen} options={{animation: 'slide_from_right'}} />
        <Stack.Screen name="SearchResults"  component={SearchResultsScreen} options={{animation: 'slide_from_right'}} />
        <Stack.Screen name="CallLogs"       component={CallLogsScreen}      options={{animation: 'slide_from_right'}} />
        <Stack.Screen name="LeadForm"       component={LeadFormScreen}      options={{animation: 'slide_from_right'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
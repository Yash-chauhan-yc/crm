// src/screens/LoginScreen.tsx
import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Colors, Spacing, BorderRadius, Shadows} from '../theme';
import {RootStackParamList, LoginResponse, ApiError} from '../types';
import api from '../utils/api';
import {saveUser} from '../utils/auth';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const {height} = Dimensions.get('window');

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  icon: string;
  error?: string;
  rightAction?: {label: string; onPress: () => void};
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  icon,
  error,
  rightAction,
}) => {
  const [focused, setFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.spring(focusAnim, {toValue: 1, tension: 100, friction: 8, useNativeDriver: false}).start();
  };
  const handleBlur = () => {
    setFocused(false);
    Animated.spring(focusAnim, {toValue: 0, tension: 100, friction: 8, useNativeDriver: false}).start();
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? Colors.error : Colors.lightGray, error ? Colors.error : Colors.primary],
  });

  const labelColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.textSecondary, Colors.primary],
  });

  return (
    <View style={inputStyles.wrapper}>
      <Animated.Text style={[inputStyles.label, {color: labelColor}]}>{label}</Animated.Text>
      <Animated.View style={[inputStyles.container, {borderColor}, focused && inputStyles.focusedContainer]}>
      <View style={inputStyles.iconContainer}>
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={focused ? Colors.primary : Colors.textMuted}
        />
      </View>
        <TextInput
          style={inputStyles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType || 'default'}
          autoCapitalize="none"
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {rightAction && (
          <TouchableOpacity onPress={rightAction.onPress} style={inputStyles.rightAction}>
            <Text style={inputStyles.rightActionText}>{rightAction.label}</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
      {error ? <Text style={inputStyles.errorText}>{error}</Text> : null}
    </View>
  );
};

const inputStyles = StyleSheet.create({
  wrapper: {marginBottom: 20},
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.offWhite,
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 14,
    height: 54,
  },
  focusedContainer: {
    backgroundColor: Colors.white,
    ...Shadows.small,
  },
  iconContainer: {marginRight: 10, width: 22, alignItems: 'center'},
  icon: {fontSize: 16},
  input: {flex: 1, fontSize: 15, color: Colors.textPrimary, fontWeight: '500'},
  rightAction: {paddingLeft: 10},
  rightActionText: {fontSize: 13, color: Colors.primary, fontWeight: '600'},
  errorText: {fontSize: 12, color: Colors.error, marginTop: 5, marginLeft: 4},
});

const LoginScreen: React.FC<Props> = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{email?: string; password?: string}>({});

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(40)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(logoOpacity, {toValue: 1, duration: 500, useNativeDriver: true}),
        Animated.spring(logoScale, {toValue: 1, tension: 80, friction: 8, useNativeDriver: true}),
      ]),
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(headerOpacity, {toValue: 1, duration: 500, useNativeDriver: true}),
        Animated.timing(headerTranslateY, {toValue: 0, duration: 500, useNativeDriver: true}),
      ]),
      Animated.parallel([
        Animated.timing(cardOpacity, {toValue: 1, duration: 600, useNativeDriver: true}),
        Animated.timing(cardTranslateY, {toValue: 0, duration: 600, useNativeDriver: true}),
      ]),
    ]).start();
  }, []);

  const validate = (): boolean => {
    const newErrors: {email?: string; password?: string} = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    Animated.sequence([
      Animated.timing(buttonScale, {toValue: 0.96, duration: 80, useNativeDriver: true}),
      Animated.timing(buttonScale, {toValue: 1, duration: 80, useNativeDriver: true}),
    ]).start();

    setLoading(true);

    try {
      const res = await api.post<LoginResponse>('login', {email, password});
      const resData = res.data;

      await saveUser({
        token: resData.token,
        name: resData.name,
        email: resData.email,
        logo_url: resData.logo_url,
      });

      navigation.replace('Home');
    } catch (err) {
      const apiErr = err as ApiError;
      Alert.alert('Login Failed', apiErr.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.gradientStart} />

      {/* Top Background */}
      <View style={styles.topBackground}>
        <View style={styles.bgCircle1} />
        <View style={styles.bgCircle2} />
        <View style={styles.bgDiagonalBar} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.headerSection}>
            <Animated.View style={[styles.logoContainer, {opacity: logoOpacity, transform: [{scale: logoScale}]}]}>
              <View style={styles.logoBox}>
                <Text style={styles.logoText}>LQ</Text>
                <View style={styles.logoBar} />
              </View>
              <View style={[styles.logoCorner, styles.cornerTL]} />
              <View style={[styles.logoCorner, styles.cornerTR]} />
              <View style={[styles.logoCorner, styles.cornerBL]} />
              <View style={[styles.logoCorner, styles.cornerBR]} />
            </Animated.View>

            <Animated.View style={[styles.brandBlock, {opacity: headerOpacity, transform: [{translateY: headerTranslateY}]}]}>
              <Text style={styles.brandName}>
                Lead<Text style={styles.brandAccent}>Quest</Text>
              </Text>
              <Text style={styles.brandTag}>MOBILE CRM</Text>
            </Animated.View>
          </View>

          {/* Card */}
          <Animated.View style={[styles.card, {opacity: cardOpacity, transform: [{translateY: cardTranslateY}]}]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Welcome back</Text>
              <Text style={styles.cardSubtitle}>Sign in to your account to continue</Text>
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerLabel}>SIGN IN</Text>
              <View style={styles.dividerLine} />
            </View>

            <InputField
              label="Email Address"
              value={email}
              onChangeText={text => {
                setEmail(text);
                if (errors.email) setErrors(prev => ({...prev, email: ''}));
              }}
              placeholder="you@company.com"
              keyboardType="email-address"
icon="email-outline"        // for email field
              error={errors.email}
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={text => {
                setPassword(text);
                if (errors.password) setErrors(prev => ({...prev, password: ''}));
              }}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
icon="lock-outline"         // for password field
              error={errors.password}
              rightAction={{
                label: showPassword ? 'Hide' : 'Show',
                onPress: () => setShowPassword(!showPassword),
              }}
            />

            {/* Remember me */}
            <View style={styles.optionsRow}>
              <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe(!rememberMe)}>
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <Animated.View style={{transform: [{scale: buttonScale}]}}>
              <TouchableOpacity
                style={[styles.loginButton, loading && styles.loginButtonLoading]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.9}>
                <View style={styles.loginButtonInner}>
                  {loading ? (
                    <ActivityIndicator color={Colors.white} size="small" />
                  ) : (
                    <>
                      <Text style={styles.loginButtonText}>Sign In</Text>
                      <Text style={styles.loginButtonArrow}>→</Text>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          {/* Footer */}
          <Animated.Text style={[styles.footerText, {opacity: cardOpacity}]}>
            By signing in, you agree to our{' '}
            <Text style={styles.footerLink}>Terms of Service</Text> and{' '}
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </Animated.Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.offWhite},
  topBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.42,
    backgroundColor: Colors.primary,
    overflow: 'hidden',
  },
  bgCircle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.primaryLight,
    opacity: 0.5,
  },
  bgCircle2: {
    position: 'absolute',
    top: 60,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.primaryDark,
    opacity: 0.6,
  },
  bgDiagonalBar: {
    position: 'absolute',
    bottom: -20,
    left: -40,
    right: -40,
    height: 80,
    backgroundColor: Colors.offWhite,
    transform: [{rotate: '-3deg'}],
    borderRadius: 20,
  },
  keyboardView: {flex: 1},
  scrollContent: {paddingHorizontal: 24, paddingBottom: 40},
  headerSection: {alignItems: 'center', paddingTop: 60, paddingBottom: 24},
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(244,166,35,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  logoBox: {alignItems: 'center'},
  logoText: {fontSize: 26, fontWeight: '900', color: Colors.white, letterSpacing: 1},
  logoBar: {width: 24, height: 2.5, backgroundColor: Colors.accent, borderRadius: 2, marginTop: 3},
  logoCorner: {position: 'absolute', width: 10, height: 10, borderColor: Colors.accent},
  cornerTL: {top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 3},
  cornerTR: {top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 3},
  cornerBL: {bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 3},
  cornerBR: {bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 3},
  brandBlock: {alignItems: 'center'},
  brandName: {fontSize: 32, fontWeight: '800', color: Colors.white, letterSpacing: -0.5},
  brandAccent: {color: Colors.accent},
  brandTag: {fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 5, marginTop: 2},
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 32,
    ...Shadows.large,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    marginTop: 8,
  },
  cardHeader: {marginBottom: 24},
  cardTitle: {fontSize: 24, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3},
  cardSubtitle: {fontSize: 14, color: Colors.textSecondary, marginTop: 4, lineHeight: 20},
  dividerRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 12},
  dividerLine: {flex: 1, height: 1, backgroundColor: Colors.lightGray},
  dividerLabel: {fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 2},
  optionsRow: {marginBottom: 24, marginTop: -4},
  rememberRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    backgroundColor: Colors.offWhite,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  checkmark: {fontSize: 11, color: Colors.white, fontWeight: '700'},
  rememberText: {fontSize: 13, color: Colors.textSecondary},
  loginButton: {
    height: 54,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  loginButtonLoading: {opacity: 0.85},
  loginButtonInner: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  loginButtonText: {fontSize: 16, fontWeight: '700', color: Colors.white, letterSpacing: 0.5},
  loginButtonArrow: {fontSize: 18, color: Colors.accent, fontWeight: '700'},
  footerText: {fontSize: 12, color: Colors.textMuted, textAlign: 'center', marginTop: 20, lineHeight: 18},
  footerLink: {color: Colors.primary, fontWeight: '600'},
});

export default LoginScreen;
// src/screens/SplashScreen.js
import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Colors, Typography, Spacing} from '../theme';
import { RootStackParamList } from '../types';

const {width, height} = Dimensions.get('window');


// Props type
type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({navigation}) => {
  // Animated values
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const dotScale1 = useRef(new Animated.Value(0)).current;
  const dotScale2 = useRef(new Animated.Value(0)).current;
  const dotScale3 = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const ringScale1 = useRef(new Animated.Value(0)).current;
  const ringOpacity1 = useRef(new Animated.Value(0.6)).current;
  const ringScale2 = useRef(new Animated.Value(0)).current;
  const ringOpacity2 = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Ring pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ringScale1, {
            toValue: 1.8,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity1, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(ringScale1, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity1, {
            toValue: 0.6,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();

    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ringScale2, {
              toValue: 2.2,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(ringOpacity2, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(ringScale2, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(ringOpacity2, {
              toValue: 0.4,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ).start();
    }, 600);

    // Main animation sequence
    Animated.sequence([
      // Logo pop in
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),

      // Title slide up
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),

      // Subtitle
      Animated.delay(100),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),

      // Tagline
      Animated.delay(200),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),

      // Loading dots
      Animated.delay(400),
      Animated.parallel([
        Animated.spring(dotScale1, {toValue: 1, tension: 80, friction: 5, useNativeDriver: true}),
      ]),
      Animated.delay(100),
      Animated.spring(dotScale2, {toValue: 1, tension: 80, friction: 5, useNativeDriver: true}),
      Animated.delay(100),
      Animated.spring(dotScale3, {toValue: 1, tension: 80, friction: 5, useNativeDriver: true}),

      // Hold
      Animated.delay(1000),

      // Shimmer / fade out
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.replace('Login');
    });

    // Shimmer loop on logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.container, {opacity: screenOpacity}]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Colors.gradientStart}
      />

      {/* Background gradient effect using Views */}
      <View style={styles.backgroundTop} />
      <View style={styles.backgroundBottom} />
      <View style={styles.backgroundAccentDot} />
      <View style={styles.backgroundAccentDot2} />

      {/* Decorative grid lines */}
      <View style={styles.gridOverlay}>
        {[...Array(8)].map((_, i) => (
          <View key={i} style={styles.gridLine} />
        ))}
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Logo Container with rings */}
        <View style={styles.logoWrapper}>
          {/* Pulse rings */}
          <Animated.View
            style={[
              styles.pulseRing,
              {
                transform: [{scale: ringScale1}],
                opacity: ringOpacity1,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              styles.pulseRing2,
              {
                transform: [{scale: ringScale2}],
                opacity: ringOpacity2,
              },
            ]}
          />

          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: logoOpacity,
                transform: [{scale: logoScale}],
              },
            ]}>
            <View style={styles.logoInner}>
              {/* LQ monogram */}
              <Text style={styles.logoMonogram}>LQ</Text>
              {/* Small accent bar */}
              <View style={styles.logoAccentBar} />
            </View>
            {/* Corner accents */}
            <View style={[styles.cornerAccent, styles.cornerTL]} />
            <View style={[styles.cornerAccent, styles.cornerTR]} />
            <View style={[styles.cornerAccent, styles.cornerBL]} />
            <View style={[styles.cornerAccent, styles.cornerBR]} />
          </Animated.View>
        </View>

        {/* Brand Name */}
        <Animated.View
          style={[
            styles.titleBlock,
            {
              opacity: titleOpacity,
              transform: [{translateY: titleTranslateY}],
            },
          ]}>
          <Text style={styles.brandName}>
            Lead<Text style={styles.brandNameAccent}>Quest</Text>
          </Text>
          <Animated.View style={styles.titleUnderline} />
        </Animated.View>

        {/* Subtitle */}
        <Animated.Text style={[styles.subtitle, {opacity: subtitleOpacity}]}>
          MOBILE CRM
        </Animated.Text>

        {/* Tagline */}
        <Animated.Text style={[styles.tagline, {opacity: taglineOpacity}]}>
          Close more deals. Build better relationships.
        </Animated.Text>

        {/* Loading indicator */}
        <View style={styles.loadingRow}>
          <Animated.View
            style={[styles.loadingDot, {transform: [{scale: dotScale1}]}]}
          />
          <Animated.View
            style={[styles.loadingDot, styles.loadingDotAccent, {transform: [{scale: dotScale2}]}]}
          />
          <Animated.View
            style={[styles.loadingDot, {transform: [{scale: dotScale3}]}]}
          />
        </View>
      </View>

      {/* Bottom branding */}
      <Animated.View style={[styles.bottomBrand, {opacity: subtitleOpacity}]}>
        <View style={styles.bottomDivider} />
        <Text style={styles.bottomText}>POWERED BY LEADQUEST AI</Text>
        <View style={styles.bottomDivider} />
      </Animated.View>

      {/* Bottom decorative bar */}
      <View style={styles.accentBarBottom}>
        <View style={styles.accentBarFill} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gradientStart,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.5,
    backgroundColor: Colors.gradientStart,
  },
  backgroundBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.5,
    backgroundColor: Colors.primaryDark,
  },
  backgroundAccentDot: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primaryLight,
    opacity: 0.15,
  },
  backgroundAccentDot2: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: Colors.accent,
    opacity: 0.08,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    opacity: 0.04,
  },
  gridLine: {
    width: 1,
    flex: 1,
    backgroundColor: Colors.white,
    marginHorizontal: width / 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoWrapper: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  pulseRing2: {
    borderColor: Colors.primaryLight,
  },
  logoContainer: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: Colors.overlayLight,
    borderWidth: 1.5,
    borderColor: 'rgba(244,166,35,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  logoInner: {
    alignItems: 'center',
  },
  logoMonogram: {
    fontSize: 38,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 2,
  },
  logoAccentBar: {
    width: 32,
    height: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
    marginTop: 4,
  },
  cornerAccent: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: Colors.accent,
  },
  cornerTL: {
    top: -1,
    left: -1,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: -1,
    right: -1,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: 4,
  },
  titleBlock: {
    alignItems: 'center',
    marginBottom: 8,
  },
  brandName: {
    fontSize: 42,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  brandNameAccent: {
    color: Colors.accent,
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 6,
    marginBottom: 16,
    marginTop: 4,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.3,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 48,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  loadingDotAccent: {
    backgroundColor: Colors.accent,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bottomBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 48,
    gap: 12,
  },
  bottomDivider: {
    width: 32,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  bottomText: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 3,
  },
  accentBarBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  accentBarFill: {
    width: '60%',
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
});

export default SplashScreen;
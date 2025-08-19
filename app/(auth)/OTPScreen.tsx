// app/(auth)/PasswordChangedScreen.tsx
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function PasswordChangedScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Success Icon with Gradient Background */}
      <View style={styles.iconContainer}>
        <LinearGradient
          colors={['#3169dbff', '#0f56d1ff']}
          style={styles.gradientCircle}
        >
          <CheckCircle size={60} color="#FFFFFF" strokeWidth={2} />
        </LinearGradient>
      </View>

      <Text style={styles.title}>Password Changed!</Text>
      <Text style={styles.subtitle}>
        Your password has been successfully updated. You can now use your new password to access your account.
      </Text>

      <Pressable 
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed
        ]} 
        onPress={() => router.replace('/auth/LoginScreen')}
      >
        <Text style={styles.buttonText}>Back to Login</Text>
      </Pressable>

      {/* CleverCortex Branding */}
      <View style={styles.brandingContainer}>
        <Text style={styles.brandingText}>Powered by CleverCortex AI</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a2332', // Dark navy background
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconContainer: {
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#96b7deff',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#B0BEC5',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
    maxWidth: 300,
  },
  button: {
    backgroundColor: '#0f56d1ff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    maxWidth: 300,
    shadowColor: '#4A90E2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonPressed: {
    backgroundColor: '#196cd1ff',
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  brandingContainer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  brandingText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
});

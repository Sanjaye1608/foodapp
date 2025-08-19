import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert('Login Success', 'Welcome back to your culinary journey!');
      router.replace('/home');
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    }
  };

  return (
    <LinearGradient
      colors={['#1a2e05', '#2d5016', '#4a7c59']}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <Text style={styles.brandText}>F L A V O R C R A F T</Text>
          <View style={styles.taglineContainer}>
            <Text style={styles.taglineText}>CULINARY EXCELLENCE</Text>
          </View>
          <Text style={styles.welcomeText}>Welcome back, Chef! Ready to continue your culinary adventure?</Text>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#8fbc8f"
            />
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                style={styles.passwordInput}
                secureTextEntry={!showPassword}
                placeholderTextColor="#8fbc8f"
              />
              <Pressable 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Ionicons 
                  name={showPassword ? 'eye-off' : 'eye'} 
                  size={20} 
                  color="#8fbc8f" 
                />
              </Pressable>
            </View>
          </View>

          <Pressable onPress={() => router.push('/ForgotPasswordScreen')}>
            <Text style={styles.forgotText}>Forgot Recipe Access?</Text>
          </Pressable>

          <Pressable 
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.buttonPressed
            ]}
            onPress={handleLogin}
          >
            <LinearGradient
              colors={['#16a085', '#0d7377']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.buttonText}>Start Cooking</Text>
            </LinearGradient>
          </Pressable>

          <Text style={styles.orText}>Or Connect with</Text>

          <View style={styles.socialContainer}>
            <Pressable style={styles.socialBtn}>
              <Image 
                source={{ uri: 'https://img.icons8.com/ios-filled/50/ffffff/facebook.png' }} 
                style={styles.socialIcon} 
              />
            </Pressable>
            <Pressable style={styles.socialBtn}>
              <Image 
                source={{ uri: 'https://img.icons8.com/color/48/google-logo.png' }} 
                style={styles.socialIcon} 
              />
            </Pressable>
            <Pressable style={styles.socialBtn}>
              <Image 
                source={{ uri: 'https://img.icons8.com/ios-filled/50/ffffff/mac-os.png' }} 
                style={styles.socialIcon} 
              />
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            New to our kitchen? 
          </Text>
          <Pressable onPress={() => router.push('/signup')}>
            <Text style={styles.signupLink}> Join our community</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 60,
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  brandText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#ffffff',
    marginBottom: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  taglineContainer: {
    backgroundColor: 'rgba(139, 69, 19, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  taglineText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 1,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 32,
  },
  formContainer: {
    marginBottom: 40,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(143, 188, 143, 0.3)',
    padding: 18,
    borderRadius: 16,
    fontSize: 16,
    color: '#ffffff',
    backdropFilter: 'blur(10px)',
  },
  passwordContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(143, 188, 143, 0.3)',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    color: '#ffffff',
  },
  eyeButton: {
    padding: 4,
  },
  forgotText: {
    alignSelf: 'flex-end',
    marginBottom: 30,
    color: '#90ee90',
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    borderRadius: 16,
    marginBottom: 30,
    shadowColor: '#16a085',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  orText: {
    textAlign: 'center',
    marginBottom: 25,
    color: '#8fbc8f',
    fontSize: 14,
    fontWeight: '500',
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  socialBtn: {
    backgroundColor: 'rgba(64, 105, 60, 0.99)',
    borderWidth: 1,
    borderColor: 'rgba(143, 188, 143, 0.3)',
    borderRadius: 16,
    padding: 16,
    backdropFilter: 'blur(10px)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  socialIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#8fbc8f',
    fontSize: 14,
    fontWeight: '500',
  },
  signupLink: {
    color: '#16a085',
    fontSize: 14,
    fontWeight: '600',
  },
});
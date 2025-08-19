import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { auth, db } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    try {
      // Check if email exists
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        Alert.alert('Error', 'This email is already registered.');
        return;
      }

      // Create user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Add to Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        username,
        email,
        createdAt: new Date(),
      });

      Alert.alert('Success', 'Welcome to the FlavorCraft community!');
      router.replace('./login');
    } catch (error) {
      Alert.alert('Registration Failed', error.message);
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
          <Text style={styles.welcomeText}>Join Our Culinary Community</Text>
          <Text style={styles.subtitleText}>Start your journey to culinary mastery with expertly crafted recipes</Text>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Chef Name"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              placeholderTextColor="#8fbc8f"
              autoCapitalize="none"
            />
          </View>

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
                placeholder="Create your kitchen key"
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

          <View style={styles.inputContainer}>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Confirm your kitchen key"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={styles.passwordInput}
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor="#8fbc8f"
              />
              <Pressable 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
              >
                <Ionicons 
                  name={showConfirmPassword ? 'eye-off' : 'eye'} 
                  size={20} 
                  color="#8fbc8f" 
                />
              </Pressable>
            </View>
          </View>

          <Pressable 
            style={({ pressed }) => [
              styles.registerButton,
              pressed && styles.buttonPressed
            ]}
            onPress={handleRegister}
          >
            <LinearGradient
              colors={['#16a085', '#0d7377']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.buttonText}>Begin Your Culinary Journey</Text>
            </LinearGradient>
          </Pressable>

          <Text style={styles.orText}>Or Join with</Text>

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
            Already part of our kitchen? 
          </Text>
          <Pressable onPress={() => router.push('/login')}>
            <Text style={styles.loginLink}> Sign in here</Text>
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
    marginBottom: 40,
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
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 14,
    color: '#c8e6c9',
    textAlign: 'center',
    lineHeight: 20,
  },
  formContainer: {
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 16,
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
  registerButton: {
    borderRadius: 16,
    marginTop: 10,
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
    backgroundColor: 'rgba(58, 99, 60, 1)',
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
  loginLink: {
    color: '#16a085',
    fontSize: 14,
    fontWeight: '600',
  },
});
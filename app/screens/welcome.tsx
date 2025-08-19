import { View, Text, Pressable, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#1a3a2e', '#2d5a47', '#0f2419']}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.brandContainer}>
          <Text style={styles.header}>F L A V O R C R A F T</Text>
          <View style={styles.taglineContainer}>
            <Text style={styles.tagline}>Culinary Excellence</Text>


          </View>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#16a085', '#27ae60', '#d4af37']}
              style={styles.iconGradient}
            >
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.icon}
                resizeMode="cover"
              />
            </LinearGradient>
          </View>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>
                          Discover exceptional culinary experiences with expertly crafted recipes, 
              premium ingredients, and professional cooking guidance. Elevate your 
              kitchen skills and create restaurant-quality dishes at home.
          </Text>
        </View>
        <View style={styles.buttonContainer}>
          <Pressable 
            style={({ pressed }) => [
              styles.loginBtn,
              pressed && styles.buttonPressed
            ]}
            onPress={() => router.push('/login')}
          >
            <LinearGradient
              colors={['#16a085', '#1abc9c']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.loginText}>Login</Text>
            </LinearGradient>
          </Pressable>

          <Pressable 
            style={({ pressed }) => [
              styles.registerBtn,
              pressed && styles.buttonPressed
            ]}
            onPress={() => router.push('/signup')}
          >
            <Text style={styles.registerText}>Register</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Powered by CleverCortex AI
        </Text>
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
    paddingHorizontal: 50,
    paddingVertical: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    alignItems: 'center',
  },
  header: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#ffffff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    marginBottom: 12,
  },
  taglineContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  tagline: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f4d03f',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
 iconContainer: {
    marginBottom: 18,
    marginTop: 34,
  },
  iconGradient: {
    width: 200,
    height: 200,
    borderRadius: 100,
    padding: 4,
    shadowColor: '#16a085',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    elevation: 12,
  },
  icon: {
    width: 192,
    height: 192,
    borderRadius: 96,
  },
  descriptionContainer: {
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  description: {
    fontSize: 16,
    color: '#a8d8c3',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  loginBtn: {
    borderRadius: 16,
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
  loginText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  registerBtn: {
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(168, 216, 195, 0.4)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(10px)',
  },
  registerText: {
    color: '#d5f5e7',
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  footer: {
    paddingBottom: 40,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#5a8a6b',
    fontWeight: '500',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});

import { StyleSheet, View, Image, Text, Pressable, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#1a2e05', '#2d5016', '#4a7c59']}
      style={styles.container}
    >
      {/* ✅ Transparent StatusBar over gradient */}
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* ✅ SafeAreaView ensures content doesn't overlap status bar */}
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <View style={styles.content}>
          <View style={styles.brandContainer}>
            <Text style={styles.header}>FlavorCraft</Text>
            <View style={styles.taglineContainer}>
              <Text style={styles.tagline}>Culinary Excellence</Text>
            </View>
          </View>

          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#f97316', '#ea580c', '#dc2626']}
              style={styles.iconGradient}
            >
              <Image
                source={{ uri: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400' }}
                style={styles.icon}
                resizeMode="cover"
              />
            </LinearGradient>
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
                styles.button,
                pressed && styles.buttonPressed
              ]}
              onPress={() => router.push('./welcome')}
            >
              <LinearGradient
                colors={['#059669', '#047857']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.buttonText}>Start Cooking</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Premium Culinary Platform
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  header: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#ffffff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  taglineContainer: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.3)',
  },
  tagline: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fed7aa',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  iconContainer: {
    marginBottom: 31,
    marginTop: -15,
  },
  iconGradient: {
    width: 200,
    height: 200,
    borderRadius: 100,
    padding: 4,
    shadowColor: '#f97316',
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
    paddingHorizontal: 8,
  },
  description: {
    fontSize: 17,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    borderRadius: 16,
    shadowColor: '#059669',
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
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    paddingBottom: 40,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});
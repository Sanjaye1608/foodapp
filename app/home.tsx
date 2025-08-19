import { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { User, Plus, ShoppingBag, ChefHat, Utensils, Heart } from 'lucide-react-native';

export default function Home() {
  const router = useRouter();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient
      colors={['#1a2e05', '#2d5016', '#4a7c59']}
      style={styles.container}
    >
      {/* Header with Profile */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.welcomeText}>Welcome Chef!</Text>
            <Text style={styles.subText}>Ready to craft something delicious?</Text>
          </Animated.View>
        </View>
        <Pressable 
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
        >
          <User size={24} color="#ffffff" />
        </Pressable>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Brand Section */}
        <Animated.View 
          style={[
            styles.brandContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.logoContainer}>
            <ChefHat size={48} color="#16a085" />
          </View>
          <Text style={styles.brandText}>F L A V O R C R A F T</Text>
          <View style={styles.taglineContainer}>
            <Text style={styles.taglineText}>CULINARY EXCELLENCE</Text>
          </View>
          <Text style={styles.descriptionText}>
            Where passion meets flavor. Create, share, and discover exceptional culinary experiences.
          </Text>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View 
          style={[
            styles.actionsContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <Pressable 
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.buttonPressed
            ]}
            onPress={() => router.push('/post')}
          >
            <LinearGradient
              colors={['#16a085', '#0d7377']}
              style={styles.buttonGradient}
            >
              <Plus size={28} color="#ffffff" />
              <Text style={styles.buttonText}>Post Food</Text>
              <Text style={styles.buttonSubtext}>Share your culinary creation</Text>
            </LinearGradient>
          </Pressable>

          <Pressable 
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.buttonPressed
            ]}
            onPress={() => router.push('/collect')}
          >
            <LinearGradient
              colors={['#e67e22', '#d35400']}
              style={styles.buttonGradient}
            >
              <ShoppingBag size={28} color="#ffffff" />
              <Text style={styles.buttonText}>Collect Food</Text>
              <Text style={styles.buttonSubtext}>Discover amazing dishes</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Feature Highlights */}
        <Animated.View 
          style={[
            styles.featuresContainer,
            { opacity: fadeAnim }
          ]}
        >
          <View style={styles.featureItem}>
            <Utensils size={20} color="#16a085" />
            <Text style={styles.featureText}>Expert Recipes</Text>
          </View>
          <View style={styles.featureItem}>
            <Heart size={20} color="#e67e22" />
            <Text style={styles.featureText}>Community Driven</Text>
          </View>
          <View style={styles.featureItem}>
            <ChefHat size={20} color="#8b4513" />
            <Text style={styles.featureText}>Culinary Mastery</Text>
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subText: {
    fontSize: 14,
    color: '#c8e6c9',
    fontWeight: '500',
  },
  profileButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 40,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(22, 160, 133, 0.3)',
    shadowColor: '#16a085',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
  },
  brandText: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#ffffff',
    marginBottom: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  taglineContainer: {
    backgroundColor: 'rgba(139, 69, 19, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(139, 69, 19, 0.6)',
  },
  taglineText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  descriptionText: {
    fontSize: 16,
    color: '#c8e6c9',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  actionsContainer: {
    gap: 20,
    marginBottom: 40,
  },
  actionButton: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 8,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonGradient: {
    paddingVertical: 24,
    paddingHorizontal: 32,
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  buttonSubtext: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.9,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  featureItem: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  featureText: {
    fontSize: 12,
    color: '#c8e6c9',
    fontWeight: '600',
    textAlign: 'center',
  },
});
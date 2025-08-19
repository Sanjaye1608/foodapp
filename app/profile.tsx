import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  User,
  LogOut,
  Award,
  TrendingUp,
  Calendar,
  Star,
  Gift,
  Target,
  Users,
  Utensils,
  Heart,
  Trophy,
  ChefHat,
  Flame,
} from 'lucide-react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

interface UserStats {
  postsCreated: number;
  foodCollected: number;
  totalLogins: number;
  currentLevel: number;
  experience: number;
  loginStreak: number;
  lastLoginDate: string;
  achievements: string[];
  totalRatingsGiven: number;
  averageRatingReceived: number;
  totalReviewsReceived: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

const { width } = Dimensions.get('window');

export default function Profile() {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [stats, setStats] = useState<UserStats>({
    postsCreated: 0,
    foodCollected: 0,
    totalLogins: 1,
    currentLevel: 1,
    experience: 0,
    loginStreak: 1,
    lastLoginDate: new Date().toISOString().split('T')[0],
    achievements: [],
    totalRatingsGiven: 0,
    averageRatingReceived: 0,
    totalReviewsReceived: 0,
  });

  const router = useRouter();

  useEffect(() => {
    const getUserData = async () => {
      try {
        const user = await AsyncStorage.getItem('user');
        if (user) {
          const parsed = JSON.parse(user);
          setEmail(parsed.email);
          setUsername(parsed.username);
        }

        // Load user statistics
        const userStats = await AsyncStorage.getItem('userStats');
        if (userStats) {
          const parsedStats = JSON.parse(userStats);
          setStats(parsedStats);
        }

        // Update login count and streak
        await updateLoginStats();
        
        // Calculate stats from posts and reviews
        await calculateUserStats();
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    getUserData();
  }, []);

  const updateLoginStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentStats = await AsyncStorage.getItem('userStats');
      let updatedStats = stats;

      if (currentStats) {
        updatedStats = JSON.parse(currentStats);
      }

      if (updatedStats.lastLoginDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        // Update login streak
        if (updatedStats.lastLoginDate === yesterdayStr) {
          updatedStats.loginStreak += 1;
        } else {
          updatedStats.loginStreak = 1;
        }

        updatedStats.totalLogins += 1;
        updatedStats.lastLoginDate = today;
        
        // Add experience for daily login
        updatedStats.experience += 10;
        
        await AsyncStorage.setItem('userStats', JSON.stringify(updatedStats));
        setStats(updatedStats);
      }
    } catch (error) {
      console.error('Error updating login stats:', error);
    }
  };

  const calculateUserStats = async () => {
    try {
      const posts = await AsyncStorage.getItem('posts');
      const parsedPosts = posts ? JSON.parse(posts) : [];
      
      let postsCreated = 0;
      let foodCollected = 0;
      let totalRatingsGiven = 0;
      let totalRatingsReceived = 0;
      let totalReviewsReceived = 0;

      parsedPosts.forEach((post: any) => {
        if (post.user === username) {
          postsCreated++;
          if (post.ratings && post.ratings.length > 0) {
            totalRatingsReceived += post.ratings.reduce((sum: number, rating: number) => sum + rating, 0);
            totalReviewsReceived += post.ratings.length;
          }
        }
        
        if (post.pickedUp) {
          foodCollected++;
        }
        
        if (post.reviews && post.reviews.length > 0) {
          totalRatingsGiven += post.reviews.length;
        }
      });

      const averageRatingReceived = totalReviewsReceived > 0 ? totalRatingsReceived / totalReviewsReceived : 0;

      // Calculate level and experience
      const totalActivity = postsCreated * 50 + foodCollected * 30 + totalRatingsGiven * 20;
      const currentLevel = Math.floor(totalActivity / 200) + 1;
      const experience = totalActivity % 200;

      const updatedStats = {
        ...stats,
        postsCreated,
        foodCollected,
        currentLevel,
        experience,
        totalRatingsGiven,
        averageRatingReceived,
        totalReviewsReceived,
      };

      setStats(updatedStats);
      await AsyncStorage.setItem('userStats', JSON.stringify(updatedStats));
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('user');
            router.replace('/login');
          }
        }
      ]
    );
  };

  const getAchievements = (): Achievement[] => {
    return [
      {
        id: 'first_post',
        title: 'Food Sharer',
        description: 'Share your first food item',
        icon: <Utensils size={20} color="#E67E22" />,
        unlocked: stats.postsCreated >= 1,
        progress: Math.min(stats.postsCreated, 1),
        target: 1,
      },
      {
        id: 'collector',
        title: 'Food Collector',
        description: 'Collect your first shared food',
        icon: <Gift size={20} color="#20B2AA" />,
        unlocked: stats.foodCollected >= 1,
        progress: Math.min(stats.foodCollected, 1),
        target: 1,
      },
      {
        id: 'prolific_sharer',
        title: 'Prolific Sharer',
        description: 'Share 10 food items',
        icon: <Trophy size={20} color="#F39C12" />,
        unlocked: stats.postsCreated >= 10,
        progress: Math.min(stats.postsCreated, 10),
        target: 10,
      },
      {
        id: 'community_helper',
        title: 'Community Helper',
        description: 'Collect 5 food items',
        icon: <Heart size={20} color="#E74C3C" />,
        unlocked: stats.foodCollected >= 5,
        progress: Math.min(stats.foodCollected, 5),
        target: 5,
      },
      {
        id: 'reviewer',
        title: 'Food Critic',
        description: 'Leave 5 food reviews',
        icon: <Star size={20} color="#9B59B6" />,
        unlocked: stats.totalRatingsGiven >= 5,
        progress: Math.min(stats.totalRatingsGiven, 5),
        target: 5,
      },
      {
        id: 'streak_master',
        title: 'Streak Master',
        description: 'Login for 7 consecutive days',
        icon: <Flame size={20} color="#E67E22" />,
        unlocked: stats.loginStreak >= 7,
        progress: Math.min(stats.loginStreak, 7),
        target: 7,
      },
    ];
  };

  const getLevelProgress = () => {
    return (stats.experience / 200) * 100;
  };

  const getNextLevelXP = () => {
    return 200 - stats.experience;
  };

  const getLevelTitle = (level: number) => {
    if (level >= 20) return 'Master Chef';
    if (level >= 15) return 'Culinary Expert';
    if (level >= 10) return 'Food Enthusiast';
    if (level >= 5) return 'Community Helper';
    return 'Food Explorer';
  };

  if (!fontsLoaded) {
    return null;
  }

  const achievements = getAchievements();
  const unlockedAchievements = achievements.filter(a => a.unlocked);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <User size={32} color="#FFFFFF" />
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>{stats.currentLevel}</Text>
            </View>
          </View>
          
          <View style={styles.userDetails}>
            <Text style={styles.username}>{username}</Text>
            <Text style={styles.email}>{email}</Text>
            <Text style={styles.levelTitle}>{getLevelTitle(stats.currentLevel)}</Text>
          </View>
        </View>

        {/* Level Progress */}
        <View style={styles.levelProgressContainer}>
          <View style={styles.levelProgressHeader}>
            <Text style={styles.levelProgressTitle}>Level {stats.currentLevel}</Text>
            <Text style={styles.levelProgressText}>
              {getNextLevelXP()} XP to Level {stats.currentLevel + 1}
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${getLevelProgress()}%` }]} />
            </View>
          </View>
        </View>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <ChefHat size={24} color="#E67E22" />
            </View>
            <Text style={styles.statNumber}>{stats.postsCreated}</Text>
            <Text style={styles.statLabel}>Food Shared</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Gift size={24} color="#20B2AA" />
            </View>
            <Text style={styles.statNumber}>{stats.foodCollected}</Text>
            <Text style={styles.statLabel}>Food Collected</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Star size={24} color="#F39C12" />
            </View>
            <Text style={styles.statNumber}>{stats.totalRatingsGiven}</Text>
            <Text style={styles.statLabel}>Reviews Given</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Flame size={24} color="#E74C3C" />
            </View>
            <Text style={styles.statNumber}>{stats.loginStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Impact Summary */}
        <View style={styles.impactCard}>
          <View style={styles.impactHeader}>
            <TrendingUp size={20} color="#27AE60" />
            <Text style={styles.impactTitle}>Community Impact</Text>
          </View>
          <Text style={styles.impactText}>
            You've helped reduce food waste and supported {stats.foodCollected + stats.postsCreated} food sharing activities!
          </Text>
          {stats.averageRatingReceived > 0 && (
            <View style={styles.ratingInfo}>
              <Star size={16} color="#F39C12" />
              <Text style={styles.ratingInfoText}>
                Average rating received: {stats.averageRatingReceived.toFixed(1)}/5.0 
                ({stats.totalReviewsReceived} reviews)
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Achievements Section */}
      <View style={styles.achievementsContainer}>
        <View style={styles.sectionHeader}>
          <Award size={20} color="#F39C12" />
          <Text style={styles.sectionTitle}>Achievements</Text>
          <Text style={styles.achievementCount}>
            {unlockedAchievements.length}/{achievements.length}
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsList}>
          {achievements.map((achievement) => (
            <View
              key={achievement.id}
              style={[
                styles.achievementCard,
                achievement.unlocked ? styles.achievementUnlocked : styles.achievementLocked
              ]}
            >
              <View style={[
                styles.achievementIcon,
                achievement.unlocked ? styles.achievementIconUnlocked : styles.achievementIconLocked
              ]}>
                {achievement.icon}
              </View>
              <Text style={[
                styles.achievementTitle,
                achievement.unlocked ? styles.achievementTitleUnlocked : styles.achievementTitleLocked
              ]}>
                {achievement.title}
              </Text>
              <Text style={[
                styles.achievementDescription,
                achievement.unlocked ? styles.achievementDescriptionUnlocked : styles.achievementDescriptionLocked
              ]}>
                {achievement.description}
              </Text>
              
              {!achievement.unlocked && achievement.progress !== undefined && achievement.target && (
                <View style={styles.achievementProgress}>
                  <View style={styles.achievementProgressBar}>
                    <View style={[
                      styles.achievementProgressFill,
                      { width: `${(achievement.progress / achievement.target) * 100}%` }
                    ]} />
                  </View>
                  <Text style={styles.achievementProgressText}>
                    {achievement.progress}/{achievement.target}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Activity Summary */}
      <View style={styles.activityContainer}>
        <View style={styles.sectionHeader}>
          <Calendar size={20} color="#8E44AD" />
          <Text style={styles.sectionTitle}>Activity Summary</Text>
        </View>

        <View style={styles.activityCard}>
          <View style={styles.activityItem}>
            <Users size={18} color="#20B2AA" />
            <Text style={styles.activityLabel}>Total Logins:</Text>
            <Text style={styles.activityValue}>{stats.totalLogins}</Text>
          </View>
          
          <View style={styles.activityItem}>
            <Target size={18} color="#E67E22" />
            <Text style={styles.activityLabel}>Total Experience:</Text>
            <Text style={styles.activityValue}>{stats.experience + (stats.currentLevel - 1) * 200} XP</Text>
          </View>
          
          <View style={styles.activityItem}>
            <Flame size={18} color="#E74C3C" />
            <Text style={styles.activityLabel}>Best Streak:</Text>
            <Text style={styles.activityValue}>{stats.loginStreak} days</Text>
          </View>
        </View>
      </View>

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={18} color="#E74C3C" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D4A2B',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#20B2AA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#F39C12',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  levelBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
    marginBottom: 4,
  },
  levelTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#20B2AA',
  },
  levelProgressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
  },
  levelProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelProgressTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  levelProgressText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#20B2AA',
    borderRadius: 4,
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: (width - 52) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 8,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#8F9BB3',
    textAlign: 'center',
  },
  impactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  impactTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginLeft: 8,
  },
  impactText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#5D6D7E',
    lineHeight: 24,
    marginBottom: 12,
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  ratingInfoText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginLeft: 6,
  },
  achievementsContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginLeft: 8,
    flex: 1,
  },
  achievementCount: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#B8D4B8',
  },
  achievementsList: {
    paddingLeft: 20,
  },
  achievementCard: {
    width: 140,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
  },
  achievementUnlocked: {
    backgroundColor: '#FFFFFF',
  },
  achievementLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  achievementIconUnlocked: {
    backgroundColor: '#F8F9FA',
  },
  achievementIconLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  achievementTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementTitleUnlocked: {
    color: '#2D4A2B',
  },
  achievementTitleLocked: {
    color: '#B8D4B8',
  },
  achievementDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 16,
  },
  achievementDescriptionUnlocked: {
    color: '#8F9BB3',
  },
  achievementDescriptionLocked: {
    color: 'rgba(184, 212, 184, 0.7)',
  },
  achievementProgress: {
    width: '100%',
    marginTop: 8,
  },
  achievementProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  achievementProgressFill: {
    height: '100%',
    backgroundColor: '#20B2AA',
    borderRadius: 2,
  },
  achievementProgressText: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
    textAlign: 'center',
  },
  activityContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activityLabel: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#5D6D7E',
    marginLeft: 12,
  },
  activityValue: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
  },
  logoutContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderWidth: 1,
    borderColor: '#E74C3C',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  logoutButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#E74C3C',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 100,
  },
});
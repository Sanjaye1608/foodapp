import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { MapPin, Clock, Users, Calendar, Star, Navigation, CircleCheck as CheckCircle, MessageCircle, Tag, Utensils, ThumbsUp, Send } from 'lucide-react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

interface FoodPost {
  id: string;
  user: string;
  title: string;
  imageUri: string;
  description: string;
  category: string;
  quantity: string;
  expiryDate: string;
  pickupTime: string;
  dietaryTags: string[];
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  timestamp: number;
  status: string;
  pickedUp?: boolean;
  reviews?: string[];
  ratings?: number[];
}

export default function DiscoverTab() {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  const [posts, setPosts] = useState<FoodPost[]>([]);
  const [reviewTexts, setReviewTexts] = useState<{ [key: string]: string }>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [ratings, setRatings] = useState<{ [key: string]: number }>({});

  const categories = ['All', 'Main Course', 'Appetizer', 'Dessert', 'Beverage', 'Snack', 'Bread & Bakery'];

  // Load posts from AsyncStorage
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await AsyncStorage.getItem('posts');
        const loadedPosts = data ? JSON.parse(data) : [];
        // Filter out expired posts or show them with different styling
        setPosts(loadedPosts);
      } catch (error) {
        console.error('Error loading posts:', error);
      }
    };

    loadPosts();
    const interval = setInterval(loadPosts, 2000);
    return () => clearInterval(interval);
  }, []);

  // Save posts back to storage
  const savePosts = async (updatedPosts: FoodPost[]) => {
    try {
      setPosts(updatedPosts);
      await AsyncStorage.setItem('posts', JSON.stringify(updatedPosts));
    } catch (error) {
      console.error('Error saving posts:', error);
    }
  };

  // Add review for a post
  const addReview = async (postId: string) => {
    const text = reviewTexts[postId]?.trim();
    const rating = ratings[postId];
    
    if (!text || !rating) {
      Alert.alert('Review Required', 'Please write a review and select a rating before submitting');
      return;
    }

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          reviews: [...(post.reviews || []), text],
          ratings: [...(post.ratings || []), rating]
        };
      }
      return post;
    });

    setReviewTexts({ ...reviewTexts, [postId]: '' });
    setRatings({ ...ratings, [postId]: 0 });
    savePosts(updatedPosts);
    Alert.alert('Thank You! 🌟', 'Your review has been posted successfully');
  };

  // Confirm pickup
  const confirmPickup = (postId: string) => {
    Alert.alert(
      'Confirm Pickup',
      'Are you sure you want to mark this food as picked up?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            const updatedPosts = posts.map(post => 
              post.id === postId ? { ...post, pickedUp: true, status: 'completed' } : post
            );
            savePosts(updatedPosts);
            Alert.alert('Success! 🎉', 'Food marked as picked up. Don\'t forget to leave a review!');
          }
        }
      ]
    );
  };

  // Calculate time remaining
  const getTimeRemaining = (timestamp: number, expiryDate: string) => {
    if (!expiryDate) return { text: 'No expiry set', color: '#8F9BB3', urgent: false };

    // Simple time parsing - in a real app you'd want more robust date handling
    const now = new Date();
    const posted = new Date(timestamp);
    const hoursElapsed = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);

    // Assume expiry is in hours from posting for demo
    const expiryHours = 24; // Default 24 hours
    const remaining = expiryHours - hoursElapsed;

    if (remaining <= 0) {
      return { text: 'Expired', color: '#E74C3C', urgent: true };
    } else if (remaining <= 2) {
      return { text: `${Math.floor(remaining * 60)}m left`, color: '#E67E22', urgent: true };
    } else {
      return { text: `${Math.floor(remaining)}h left`, color: '#27AE60', urgent: false };
    }
  };

  // Open directions in maps
  const openDirections = (post: FoodPost) => {
    if (!post.location) return;
    
    const url = Platform.select({
      ios: `maps:0,0?q=${post.location.latitude},${post.location.longitude}`,
      android: `geo:0,0?q=${post.location.latitude},${post.location.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${post.location.latitude},${post.location.longitude}`
    });

    Linking.openURL(url);
  };

  // Calculate average rating
  const getAverageRating = (post: FoodPost) => {
    if (!post.ratings || post.ratings.length === 0) return 0;
    const sum = post.ratings.reduce((acc, rating) => acc + rating, 0);
    return sum / post.ratings.length;
  };

  // Render star rating
  const renderStars = (rating: number, size: number = 16) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={size}
          color={i <= rating ? '#F39C12' : '#E5E5E5'}
          fill={i <= rating ? '#F39C12' : 'transparent'}
        />
      );
    }
    return stars;
  };

  // Render interactive star rating for reviews
  const renderInteractiveStars = (postId: string) => {
    const currentRating = ratings[postId] || 0;
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => setRatings({ ...ratings, [postId]: i })}
          style={styles.starButton}
        >
          <Star
            size={20}
            color={i <= currentRating ? '#F39C12' : '#E5E5E5'}
            fill={i <= currentRating ? '#F39C12' : 'transparent'}
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  // Filter posts by category
  const filteredPosts = selectedCategory === 'All' 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Food</Text>
        <Text style={styles.headerSubtitle}>Find fresh food shared by your community</Text>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryFilter,
                selectedCategory === cat && styles.categoryFilterSelected
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[
                styles.categoryFilterText,
                selectedCategory === cat && styles.categoryFilterTextSelected
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Food Posts */}
      {filteredPosts.length === 0 ? (
        <View style={styles.emptyState}>
          <Utensils size={48} color="#8F9BB3" />
          <Text style={styles.emptyStateTitle}>No Food Available</Text>
          <Text style={styles.emptyStateText}>
            {selectedCategory === 'All' 
              ? 'Be the first to share food in your community!' 
              : `No ${selectedCategory.toLowerCase()} available right now`}
          </Text>
        </View>
      ) : (
        filteredPosts.map((post, index) => {
          const timeInfo = getTimeRemaining(post.timestamp, post.expiryDate);
          const averageRating = getAverageRating(post);
          const postKey = post.id || index.toString();
          
          return (
            <View key={postKey} style={styles.foodCard}>
              {/* Food Image */}
              {post.imageUri && (
                <Image source={{ uri: post.imageUri }} style={styles.foodImage} />
              )}

              {/* Status Badge */}
              <View style={[
                styles.statusBadge,
                post.pickedUp ? styles.statusCompleted : styles.statusAvailable
              ]}>
                <Text style={styles.statusText}>
                  {post.pickedUp ? '✅ Completed' : '🟢 Available'}
                </Text>
              </View>

              {/* Food Info */}
              <View style={styles.foodInfo}>
                <View style={styles.titleRow}>
                  <Text style={styles.foodTitle}>{post.title}</Text>
                  {averageRating > 0 && (
                    <View style={styles.ratingContainer}>
                      <View style={styles.starsContainer}>
                        {renderStars(Math.round(averageRating), 14)}
                      </View>
                      <Text style={styles.ratingText}>
                        {averageRating.toFixed(1)} ({post.ratings?.length || 0})
                      </Text>
                    </View>
                  )}
                </View>
                
                <Text style={styles.foodDescription}>{post.description}</Text>

                {/* Category and Quantity */}
                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Tag size={16} color="#E67E22" />
                    <Text style={styles.detailText}>{post.category}</Text>
                  </View>
                  {post.quantity && (
                    <View style={styles.detailItem}>
                      <Users size={16} color="#E67E22" />
                      <Text style={styles.detailText}>{post.quantity}</Text>
                    </View>
                  )}
                </View>

                {/* Time Information */}
                <View style={styles.timeContainer}>
                  <View style={styles.timeItem}>
                    <Clock size={16} color={timeInfo.color} />
                    <Text style={[styles.timeText, { color: timeInfo.color }]}>
                      {timeInfo.text}
                    </Text>
                  </View>
                  {post.pickupTime && (
                    <View style={styles.timeItem}>
                      <Calendar size={16} color="#8F9BB3" />
                      <Text style={styles.timeText}>{post.pickupTime}</Text>
                    </View>
                  )}
                </View>

                {/* Dietary Tags */}
                {post.dietaryTags && post.dietaryTags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {post.dietaryTags.map((tag, tagIndex) => (
                      <View key={tagIndex} style={styles.dietaryTag}>
                        <Text style={styles.dietaryTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Location */}
                <View style={styles.locationContainer}>
                  <MapPin size={16} color="#E67E22" />
                  <Text style={styles.locationText}>{post.address}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                  <TouchableOpacity
                    style={styles.directionsButton}
                    onPress={() => openDirections(post)}
                  >
                    <Navigation size={16} color="#20B2AA" />
                    <Text style={styles.directionsButtonText}>Get Directions</Text>
                  </TouchableOpacity>

                  {!post.pickedUp ? (
                    <TouchableOpacity
                      style={styles.pickupButton}
                      onPress={() => confirmPickup(postKey)}
                    >
                      <CheckCircle size={16} color="#fff" />
                      <Text style={styles.pickupButtonText}>Confirm Pickup</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.completedBadge}>
                      <CheckCircle size={16} color="#27AE60" />
                      <Text style={styles.completedText}>Picked Up</Text>
                    </View>
                  )}
                </View>

                {/* Enhanced Reviews Section */}
                {post.reviews && post.reviews.length > 0 && (
                  <View style={styles.reviewsSection}>
                    <View style={styles.reviewsHeader}>
                      <Star size={18} color="#F39C12" />
                      <Text style={styles.reviewsTitle}>
                        Community Reviews ({post.reviews.length})
                      </Text>
                      {averageRating > 0 && (
                        <View style={styles.averageRatingBadge}>
                          <Text style={styles.averageRatingText}>
                            {averageRating.toFixed(1)} ⭐
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.reviewsList}>
                      {post.reviews.map((review, reviewIndex) => (
                        <View key={reviewIndex} style={styles.reviewItem}>
                          <View style={styles.reviewHeader}>
                            <View style={styles.reviewStars}>
                              {post.ratings && post.ratings[reviewIndex] && 
                                renderStars(post.ratings[reviewIndex], 12)
                              }
                            </View>
                            <Text style={styles.reviewDate}>
                              {new Date().toLocaleDateString()}
                            </Text>
                          </View>
                          <Text style={styles.reviewText}>"{review}"</Text>
                          <View style={styles.reviewFooter}>
                            <TouchableOpacity style={styles.helpfulButton}>
                              <ThumbsUp size={12} color="#8F9BB3" />
                              <Text style={styles.helpfulText}>Helpful</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Add Review (only after pickup) */}
                {post.pickedUp && (
                  <View style={styles.reviewInputSection}>
                    <View style={styles.reviewInputHeader}>
                      <MessageCircle size={16} color="#20B2AA" />
                      <Text style={styles.reviewInputTitle}>Share Your Experience</Text>
                    </View>
                    
                    {/* Star Rating Input */}
                    <View style={styles.ratingInputContainer}>
                      <Text style={styles.ratingLabel}>Rate this food:</Text>
                      <View style={styles.interactiveStars}>
                        {renderInteractiveStars(postKey)}
                      </View>
                    </View>

                    {/* Review Text Input */}
                    <View style={styles.reviewInputContainer}>
                      <TextInput
                        placeholder="How was the food? Share details about taste, quality, and your experience..."
                        style={styles.reviewInput}
                        value={reviewTexts[postKey] || ''}
                        onChangeText={(text) =>
                          setReviewTexts({ 
                            ...reviewTexts, 
                            [postKey]: text 
                          })
                        }
                        multiline
                        numberOfLines={4}
                        placeholderTextColor="#8F9BB3"
                      />
                      <TouchableOpacity
                        style={[
                          styles.reviewSubmitButton,
                          (!reviewTexts[postKey]?.trim() || !ratings[postKey]) && styles.reviewSubmitButtonDisabled
                        ]}
                        onPress={() => addReview(postKey)}
                        disabled={!reviewTexts[postKey]?.trim() || !ratings[postKey]}
                      >
                        <Send size={14} color="#fff" />
                        <Text style={styles.reviewSubmitText}>Post Review</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* Posted by */}
                <View style={styles.userInfo}>
                
                  <Text style={styles.timestampText}>
                    {new Date(post.timestamp).toLocaleDateString()} at{' '}
                    {new Date(post.timestamp).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                </View>
              </View>
            </View>
          );
        })
      )}
      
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
    paddingBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
    textAlign: 'center',
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryFilter: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#B8D4B8',
    backgroundColor: 'transparent',
    marginRight: 8,
  },
  categoryFilterSelected: {
    backgroundColor: '#20B2AA',
    borderColor: '#20B2AA',
  },
  categoryFilterText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
  },
  categoryFilterTextSelected: {
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#8F9BB3',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  foodCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  foodImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    zIndex: 1,
  },
  statusAvailable: {
    backgroundColor: 'rgba(39, 174, 96, 0.9)',
  },
  statusCompleted: {
    backgroundColor: 'rgba(149, 165, 166, 0.9)',
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  foodInfo: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  foodTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginRight: 12,
  },
  ratingContainer: {
    alignItems: 'flex-end',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#8F9BB3',
  },
  foodDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#5D6D7E',
    lineHeight: 24,
    marginBottom: 16,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#2D4A2B',
    marginLeft: 6,
  },
  timeContainer: {
    marginBottom: 16,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  dietaryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#E8F5E8',
    marginRight: 6,
    marginBottom: 6,
  },
  dietaryTagText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#27AE60',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FEF9E7',
    borderRadius: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#2D4A2B',
    marginLeft: 8,
  },
  actionContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  directionsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#20B2AA',
    backgroundColor: 'transparent',
    marginRight: 8,
  },
  directionsButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#20B2AA',
    marginLeft: 6,
  },
  pickupButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#20B2AA',
    marginLeft: 8,
  },
  pickupButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  completedBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#E8F5E8',
    marginLeft: 8,
  },
  completedText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#27AE60',
    marginLeft: 6,
  },
  reviewsSection: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F0F8F0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8F5E8',
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewsTitle: {
    fontSize: 17,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginLeft: 8,
    flex: 1,
  },
  averageRatingBadge: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  averageRatingText: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  reviewsList: {
    gap: 12,
  },
  reviewItem: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reviewStars: {
    flexDirection: 'row',
  },
  reviewDate: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#8F9BB3',
  },
  reviewText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#5D6D7E',
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  helpfulText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#8F9BB3',
    marginLeft: 4,
  },
  reviewInputSection: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  reviewInputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewInputTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginLeft: 8,
  },
  ratingInputContainer: {
    marginBottom: 16,
  },
  ratingLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginBottom: 8,
  },
  interactiveStars: {
    flexDirection: 'row',
    gap: 4,
  },
  starButton: {
    padding: 4,
  },
  reviewInputContainer: {
    gap: 12,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#2D4A2B',
    backgroundColor: '#FAFAFA',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  reviewSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#20B2AA',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignSelf: 'flex-start',
    shadowColor: '#20B2AA',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  reviewSubmitButtonDisabled: {
    backgroundColor: '#BDC3C7',
    shadowOpacity: 0,
    elevation: 0,
  },
  reviewSubmitText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  userInfo: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
  },
  userText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginBottom: 4,
  },
  timestampText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#8F9BB3',
  },
  bottomPadding: {
    height: 100,
  },
});
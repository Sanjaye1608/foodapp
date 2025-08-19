import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Camera, MapPin, Clock, Tag, Users, Calendar, CircleCheck as CheckCircle, Plus, ArrowLeft, ArrowRight } from 'lucide-react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

interface DietaryTag {
  id: string;
  label: string;
  selected: boolean;
}

export default function PostFood() {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<any>(null);
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([
    { id: 'vegetarian', label: 'Vegetarian', selected: false },
    { id: 'vegan', label: 'Vegan', selected: false },
    { id: 'glutenfree', label: 'Gluten Free', selected: false },
    { id: 'dairyfree', label: 'Dairy Free', selected: false },
    { id: 'nutfree', label: 'Nut Free', selected: false },
    { id: 'halal', label: 'Halal', selected: false },
  ]);

  const categories = ['Main Course', 'Appetizer', 'Dessert', 'Beverage', 'Snack', 'Bread & Bakery'];

  const steps = [
    'Food Photo',
    'Food Details',
    'Additional Information',
    'Dietary Information',
    'Pickup Location',
    'Review & Post'
  ];

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Location access helps others find your food easily');
      return;
    }

    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(loc.coords);

      const geocode = await Location.reverseGeocodeAsync(loc.coords);
      if (geocode.length) {
        const place = geocode[0];
        const formatted = `${place.name || ''} ${place.street || ''}, ${place.city || ''}, ${place.region || ''}`.trim();
        setAddress(formatted);
      }
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get current location');
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  const toggleDietaryTag = (tagId: string) => {
    setDietaryTags(prev => 
      prev.map(tag => 
        tag.id === tagId ? { ...tag, selected: !tag.selected } : tag
      )
    );
  };

  const handleNextStep = () => {
    // Validate current step before proceeding
    if (currentStep === 0 && !imageUri) {
      Alert.alert('Photo Required', 'Please add a photo of your food');
      return;
    }
    
    if (currentStep === 1 && (!title || !description || !category)) {
      Alert.alert('Information Required', 'Please fill in all required food details');
      return;
    }
    
    setCurrentStep(prev => prev + 1);
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handlePost = async () => {
    if (!title || !description || !imageUri || !location || !category) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    const user = await AsyncStorage.getItem('user') || 'Anonymous User';
    const selectedDietaryTags = dietaryTags.filter(tag => tag.selected).map(tag => tag.label);
    
    const post = {
      id: Date.now().toString(),
      user,
      title,
      imageUri,
      description,
      category,
      quantity,
      expiryDate,
      pickupTime,
      dietaryTags: selectedDietaryTags,
      location,
      address,
      timestamp: Date.now(),
      status: 'available',
    };

    try {
      const existing = await AsyncStorage.getItem('posts');
      const posts = existing ? JSON.parse(existing) : [];
      posts.unshift(post); // Add new post at the beginning
      await AsyncStorage.setItem('posts', JSON.stringify(posts));

      // Reset form
      setImageUri(null);
      setTitle('');
      setDescription('');
      setCategory('');
      setQuantity('');
      setExpiryDate('');
      setPickupTime('');
      setDietaryTags(prev => prev.map(tag => ({ ...tag, selected: false })));
      setCurrentStep(0);

      Alert.alert('Success! 🎉', 'Your food has been posted and is now available for pickup!');
    } catch (error) {
      Alert.alert('Error', 'Failed to post food. Please try again.');
    }
  };

  const renderStepIndicator = () => {
    return (
      <View style={styles.stepIndicatorContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <View style={[
              styles.stepCircle,
              index === currentStep && styles.stepCircleActive,
              index < currentStep && styles.stepCircleCompleted
            ]}>
              {index < currentStep ? (
                <CheckCircle size={16} color="#FFFFFF" />
              ) : (
                <Text style={[
                  styles.stepNumber,
                  index === currentStep && styles.stepNumberActive
                ]}>
                  {index + 1}
                </Text>
              )}
            </View>
            <Text style={[
              styles.stepLabel,
              index === currentStep && styles.stepLabelActive,
              index < currentStep && styles.stepLabelCompleted
            ]}>
              {step}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Food Photo
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Add a Photo of Your Food</Text>
            <Text style={styles.stepSubtitle}>A good photo helps people see what you're offering</Text>
            
            <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.selectedImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Camera size={32} color="#20B2AA" />
                  <Text style={styles.imagePlaceholderText}>Tap to add photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        );
      
      case 1: // Food Details
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Food Details</Text>
            <Text style={styles.stepSubtitle}>Tell us about the food you're sharing</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Food Title *</Text>
              <TextInput
                placeholder="e.g., Homemade Vegetable Curry"
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#8F9BB3"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Description *</Text>
              <TextInput
                placeholder="Describe the food, ingredients, and any special notes..."
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                placeholderTextColor="#8F9BB3"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Category *</Text>
              <View style={styles.categoryContainer}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryChip,
                      category === cat && styles.categoryChipSelected
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[
                      styles.categoryChipText,
                      category === cat && styles.categoryChipTextSelected
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        );
      
      case 2: // Additional Information
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Additional Information</Text>
            <Text style={styles.stepSubtitle}>Help people understand what you're offering</Text>
            
            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.inputLabel}>Quantity/Servings</Text>
                <TextInput
                  placeholder="e.g., 4 servings"
                  style={styles.input}
                  value={quantity}
                  onChangeText={setQuantity}
                  placeholderTextColor="#8F9BB3"
                />
              </View>
              
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.inputLabel}>Best Before</Text>
                <TextInput
                  placeholder="e.g., Today 8PM"
                  style={styles.input}
                  value={expiryDate}
                  onChangeText={setExpiryDate}
                  placeholderTextColor="#8F9BB3"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Preferred Pickup Time</Text>
              <TextInput
                placeholder="e.g., Available until 9PM today"
                style={styles.input}
                value={pickupTime}
                onChangeText={setPickupTime}
                placeholderTextColor="#8F9BB3"
              />
            </View>
          </View>
        );
      
      case 3: // Dietary Information
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Dietary Information</Text>
            <Text style={styles.stepSubtitle}>Select any dietary tags that apply</Text>
            
            <View style={styles.tagsContainer}>
              {dietaryTags.map((tag) => (
                <TouchableOpacity
                  key={tag.id}
                  style={[
                    styles.dietaryTag,
                    tag.selected && styles.dietaryTagSelected
                  ]}
                  onPress={() => toggleDietaryTag(tag.id)}
                >
                  <Text style={[
                    styles.dietaryTagText,
                    tag.selected && styles.dietaryTagTextSelected
                  ]}>
                    {tag.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      
      case 4: // Pickup Location
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Pickup Location</Text>
            <Text style={styles.stepSubtitle}>Where can people pick up the food?</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Address *</Text>
              <TextInput
                placeholder="Enter the pickup address"
                style={[styles.input, styles.textArea]}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                placeholderTextColor="#8F9BB3"
              />
            </View>
            
            <View style={styles.locationContainer}>
              <MapPin size={20} color="#E67E22" />
              <Text style={styles.locationText}>We've detected your current location</Text>
            </View>
            <TouchableOpacity style={styles.refreshLocationButton} onPress={getLocation}>
              <Text style={styles.refreshLocationText}>Update My Location</Text>
            </TouchableOpacity>
          </View>
        );
      
      case 5: // Review & Post
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review Your Post</Text>
            <Text style={styles.stepSubtitle}>Make sure everything looks good before posting</Text>
            
            <View style={styles.reviewContainer}>
              {imageUri && (
                <Image source={{ uri: imageUri }} style={styles.reviewImage} />
              )}
              
              <View style={styles.reviewSection}>
                <Text style={styles.reviewTitle}>{title || 'No title'}</Text>
                <Text style={styles.reviewCategory}>{category || 'No category'}</Text>
                <Text style={styles.reviewDescription}>{description || 'No description'}</Text>
                
                {(quantity || expiryDate || pickupTime) && (
                  <View style={styles.reviewDetails}>
                    {quantity && <Text style={styles.reviewDetail}>Quantity: {quantity}</Text>}
                    {expiryDate && <Text style={styles.reviewDetail}>Best Before: {expiryDate}</Text>}
                    {pickupTime && <Text style={styles.reviewDetail}>Pickup Time: {pickupTime}</Text>}
                  </View>
                )}
                
                {dietaryTags.some(tag => tag.selected) && (
                  <View style={styles.reviewTags}>
                    <Text style={styles.reviewSectionTitle}>Dietary Tags:</Text>
                    <View style={styles.tagsContainer}>
                      {dietaryTags.filter(tag => tag.selected).map(tag => (
                        <View key={tag.id} style={[styles.dietaryTag, styles.dietaryTagSelected]}>
                          <Text style={styles.dietaryTagTextSelected}>{tag.label}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                
                <View style={styles.reviewLocation}>
                  <Text style={styles.reviewSectionTitle}>Pickup Location:</Text>
                  <Text style={styles.reviewAddress}>{address || 'No address provided'}</Text>
                </View>
              </View>
            </View>
          </View>
        );
      
      default:
        return null;
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Share Your Food</Text>
        <Text style={styles.headerSubtitle}>Step {currentStep + 1} of {steps.length}: {steps[currentStep]}</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderStepIndicator()}
        {renderStepContent()}
        
        <View style={styles.navigationButtons}>
          {currentStep > 0 && (
            <TouchableOpacity style={styles.prevButton} onPress={handlePreviousStep}>
              <ArrowLeft size={20} color="#2D4A2B" />
              <Text style={styles.prevButtonText}>Previous</Text>
            </TouchableOpacity>
          )}
          
          {currentStep < steps.length - 1 ? (
            <TouchableOpacity style={styles.nextButton} onPress={handleNextStep}>
              <Text style={styles.nextButtonText}>Next</Text>
              <ArrowRight size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.postButton} onPress={handlePost}>
              <CheckCircle size={20} color="#FFFFFF" />
              <Text style={styles.postButtonText}>Share Food</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D4A2B',
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#B8D4B8',
  },
  stepIndicatorContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepCircleActive: {
    backgroundColor: '#20B2AA',
  },
  stepCircleCompleted: {
    backgroundColor: '#2D4A2B',
  },
  stepNumber: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#666',
  },
  stepNumberActive: {
    color: '#FFFFFF',
  },
  stepLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  stepLabelActive: {
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
  },
  stepLabelCompleted: {
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
  },
  stepContent: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  stepTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    marginBottom: 20,
  },
  imagePickerButton: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
  },
  imagePlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  imagePlaceholderText: {
    marginTop: 8,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#20B2AA',
  },
  selectedImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#2D4A2B',
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#E67E22',
    borderColor: '#E67E22',
  },
  categoryChipText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  dietaryTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
    marginRight: 8,
    marginBottom: 8,
  },
  dietaryTagSelected: {
    backgroundColor: '#20B2AA',
    borderColor: '#20B2AA',
  },
  dietaryTagText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  dietaryTagTextSelected: {
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
  },
  locationText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#2D4A2B',
  },
  refreshLocationButton: {
    alignSelf: 'flex-start',
  },
  refreshLocationText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#20B2AA',
  },
  reviewContainer: {
    marginTop: 16,
  },
  reviewImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  reviewSection: {
    marginBottom: 16,
  },
  reviewTitle: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: '#2D4A2B',
    marginBottom: 4,
  },
  reviewCategory: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#E67E22',
    marginBottom: 12,
  },
  reviewDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    marginBottom: 16,
    lineHeight: 24,
  },
  reviewDetails: {
    marginBottom: 16,
  },
  reviewDetail: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    marginBottom: 4,
  },
  reviewTags: {
    marginBottom: 16,
  },
  reviewSectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginBottom: 8,
  },
  reviewLocation: {
    marginBottom: 16,
  },
  reviewAddress: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    lineHeight: 20,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 20,
  },
  prevButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  prevButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#2D4A2B',
    marginLeft: 8,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#20B2AA',
  },
  nextButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#2D4A2B',
  },
  postButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 20,
  },
});
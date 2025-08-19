import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  TextInput,
  ScrollView,
  Image,
  StyleSheet,
  Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PostFood() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<any>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location access is required to post food');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);

    const geocode = await Location.reverseGeocodeAsync(loc.coords);
    if (geocode.length) {
      const place = geocode[0];
      const formatted = `${place.name}, ${place.city}, ${place.region}`;
      setAddress(formatted);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  const handlePost = async () => {
    if (!description || !imageUri || !location) {
      Alert.alert('Missing Fields', 'Please fill all fields and select an image');
      return;
    }

    const user = await AsyncStorage.getItem('user');
    const post = {
      user,
      imageUri,
      description,
      location,
      address,
      timestamp: Date.now(),
    };

    const existing = await AsyncStorage.getItem('posts');
    const posts = existing ? JSON.parse(existing) : [];
    posts.push(post);
    await AsyncStorage.setItem('posts', JSON.stringify(posts));

    setImageUri(null);
    setDescription('');
    Alert.alert('Success', 'Food posted successfully!');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Post Leftover Food</Text>

      <Button title="Pick Image" onPress={pickImage} />

      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}

      <TextInput
        placeholder="Enter food description"
        style={styles.input}
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.locationText}>📍 {address}</Text>

      <Button title="Post Food" onPress={handlePost} color="#28a745" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginVertical: 10,
  },
  locationText: {
    fontSize: 16,
    marginVertical: 10,
    color: '#555',
  },
});

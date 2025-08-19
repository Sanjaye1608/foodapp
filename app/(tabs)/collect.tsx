import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Button,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";

export default function CollectFood() {
  const [posts, setPosts] = useState<any[]>([]);
  const [reviewTexts, setReviewTexts] = useState<{ [key: number]: string }>({});

  // Load posts from AsyncStorage
  useEffect(() => {
    const load = async () => {
      const data = await AsyncStorage.getItem("posts");
      setPosts(data ? JSON.parse(data) : []);
    };
    const interval = setInterval(load, 1000);
    return () => clearInterval(interval);
  }, []);

  // Save posts back
  const savePosts = async (updated: any[]) => {
    setPosts(updated);
    await AsyncStorage.setItem("posts", JSON.stringify(updated));
  };

  // Add review for a post
  const addReview = async (index: number) => {
    const text = reviewTexts[index]?.trim();
    if (!text) return;

    const updatedPosts = [...posts];
    if (!updatedPosts[index].reviews) {
      updatedPosts[index].reviews = [];
    }
    updatedPosts[index].reviews.push(text);

    setReviewTexts({ ...reviewTexts, [index]: "" });
    savePosts(updatedPosts);
  };

  // Confirm pickup
  const confirmPickup = (index: number) => {
    const updated = [...posts];
    updated[index].pickedUp = true;
    savePosts(updated);
    Alert.alert("✅ Pickup Confirmed", "This food has been marked as picked up.");
  };

  // Expiry countdown
  const timeLeft = (postedAt: number, expiryHours: number) => {
    if (!postedAt || !expiryHours) return "⏳ No expiry set";

    const elapsed = (Date.now() - postedAt) / (1000 * 60 * 60); // hours
    const remaining = expiryHours - elapsed;

    if (remaining <= 0) return "❌ Expired";
    return `⏳ ${Math.floor(remaining)}h ${Math.floor(
      (remaining % 1) * 60
    )}m left`;
  };

  return (
    <ScrollView>
      {/* Map showing all markers */}
      <MapView style={styles.map}>
        {posts.map((p, i) =>
          p.location ? (
            <Marker
              key={i}
              coordinate={{
                latitude: p.location.latitude,
                longitude: p.location.longitude,
              }}
              title={p.description}
            />
          ) : null
        )}
      </MapView>

      {/* List of posts */}
      {posts.map((p, i) => (
        <View key={i} style={styles.card}>
          {p.imageUri && (
            <Image source={{ uri: p.imageUri }} style={styles.image} />
          )}
          <Text style={styles.text}>🍴 Description: {p.description}</Text>
          <Text style={styles.text}>📍 Address: {p.address}</Text>

          {/* Expiry countdown */}
          <Text style={styles.expiry}>
            {timeLeft(p.postedAt, p.expiry || 2)}
          </Text>

          <Button
            title="View on Google Maps"
            onPress={() => {
              const url = `https://www.google.com/maps/dir/?api=1&destination=${p.location.latitude},${p.location.longitude}`;
              Linking.openURL(url);
            }}
          />

          {/* Pickup confirmation */}
          {!p.pickedUp ? (
            <TouchableOpacity
              style={styles.pickupBtn}
              onPress={() => confirmPickup(i)}
            >
              <Text style={styles.pickupText}>Confirm Pickup</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.pickedLabel}>✅ Picked Up</Text>
          )}

          {/* Reviews */}
          {p.reviews && p.reviews.length > 0 && (
            <View style={styles.reviewBox}>
              <Text style={styles.reviewHeading}>⭐ Reviews:</Text>
              {p.reviews.map((r: string, idx: number) => (
                <Text key={idx} style={styles.reviewText}>
                  - {r}
                </Text>
              ))}
            </View>
          )}

          {/* Add review input (only after pickup) */}
          {p.pickedUp && (
            <View style={styles.reviewInputContainer}>
              <TextInput
                placeholder="Write a review..."
                style={styles.input}
                value={reviewTexts[i] || ""}
                onChangeText={(t) =>
                  setReviewTexts({ ...reviewTexts, [i]: t })
                }
              />
              <TouchableOpacity
                style={styles.button}
                onPress={() => addReview(i)}
              >
                <Text style={styles.buttonText}>Post</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  map: { width: Dimensions.get("window").width, height: 300 },
  card: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  image: { width: "100%", height: 200, borderRadius: 8, marginBottom: 8 },
  text: { fontSize: 14, marginBottom: 5, color: "#333" },
  expiry: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#E67E22",
  },
  pickupBtn: {
    backgroundColor: "#27AE60",
    padding: 10,
    borderRadius: 6,
    marginTop: 8,
  },
  pickupText: { color: "white", fontWeight: "bold", textAlign: "center" },
  pickedLabel: {
    color: "#27AE60",
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 4,
  },
  reviewBox: {
    marginTop: 10,
    backgroundColor: "#f9f9f9",
    padding: 8,
    borderRadius: 6,
  },
  reviewHeading: { fontWeight: "bold", marginBottom: 5 },
  reviewText: { fontSize: 13, color: "#444" },
  reviewInputContainer: {
    flexDirection: "row",
    marginTop: 10,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
  },
  buttonText: { color: "white", fontWeight: "bold" },
});

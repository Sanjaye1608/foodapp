import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  StyleSheet, 
  FlatList, 
  Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Reviews() {
  const [review, setReview] = useState("");
  const [reviews, setReviews] = useState<{ text: string; date: string }[]>([]);

  // Load reviews from storage
  useEffect(() => {
    const loadReviews = async () => {
      const storedReviews = await AsyncStorage.getItem("reviews");
      if (storedReviews) {
        setReviews(JSON.parse(storedReviews));
      }
    };
    loadReviews();
  }, []);

  // Save new review
  const handleAddReview = async () => {
    if (!review.trim()) {
      Alert.alert("Error", "Please enter a review");
      return;
    }

    const newReview = { text: review, date: new Date().toLocaleString() };
    const updatedReviews = [...reviews, newReview];

    await AsyncStorage.setItem("reviews", JSON.stringify(updatedReviews));
    setReviews(updatedReviews);
    setReview("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Reviews</Text>

      <TextInput
        placeholder="Write your review..."
        value={review}
        onChangeText={setReview}
        style={styles.input}
      />

      <Button title="Submit Review" onPress={handleAddReview} />

      <FlatList
        data={reviews}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.reviewBox}>
            <Text style={styles.reviewText}>{item.text}</Text>
            <Text style={styles.date}>{item.date}</Text>
          </View>
        )}
        style={{ marginTop: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f9f9f9" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  reviewBox: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  reviewText: { fontSize: 16, color: "#333" },
  date: { fontSize: 12, color: "#888", marginTop: 4 },
});

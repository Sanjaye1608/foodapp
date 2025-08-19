import { View, Button, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function Home() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Button title="Post Food" onPress={() => router.push('/post')} />
      <Button title="Collect Food" onPress={() => router.push('/collect')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, justifyContent: 'center', gap: 20 },
});

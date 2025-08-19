import { Stack } from "expo-router";

export default function MainLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="home" options={{ headerShown: false }} />
      <Stack.Screen name="post" options={{ title: "Post Food" }} />
      <Stack.Screen name="collect" options={{ title: "Collect Food" }} />
      <Stack.Screen name="profile" options={{ title: "Profile" }} />
    </Stack>
  );
}

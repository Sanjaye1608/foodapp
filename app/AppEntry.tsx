// app/AppEntry.tsx
import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AppEntry() {
  const router = useRouter();

  useEffect(() => {
    const checkLogin = async () => {
      const user = await AsyncStorage.getItem('user');
      if (user) {
        router.replace('../../welcome');
      } else {
        router.replace('/login');
      }
    };
    checkLogin();
  }, []);

  return <Stack />;
}

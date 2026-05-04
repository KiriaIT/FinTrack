'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export default function HomePage() {
  const router = useRouter();
  const { loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
    const token = localStorage.getItem('fintrack_token');
    if (token) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  }, [router, loadFromStorage]);

  return null;
}

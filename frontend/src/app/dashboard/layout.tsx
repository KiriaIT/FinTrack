'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box } from '@mui/material';
import Sidebar from '@/components/layout/Sidebar';
import { useAuthStore } from '@/stores/authStore';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    if (!isAuthenticated) {
      const token = localStorage.getItem('fintrack_token');
      if (!token) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, router]);

  return (
    <Box className="flex min-h-screen" sx={{ bgcolor: '#0a0e1a' }}>
      <div className="ambient-bg" />
      <Sidebar />
      <Box
        component="main"
        className="flex-1 min-h-screen relative z-10"
        sx={{
          ml: { xs: 0, md: '280px' },
          p: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 8, md: 4 },
          maxWidth: { md: 'calc(100vw - 280px)' },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

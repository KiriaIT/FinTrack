'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Typography,
  IconButton,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Receipt as TransactionsIcon,
  AccountBalance as BudgetsIcon,
  Flag as GoalsIcon,
  BarChart as AnalyticsIcon,
  Category as CategoriesIcon,
  CurrencyExchange as CurrencyIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';

const DRAWER_WIDTH = 280;

const navItems = [
  { path: '/dashboard', label: 'მთავარი', icon: DashboardIcon },
  { path: '/dashboard/transactions', label: 'ტრანზაქციები', icon: TransactionsIcon },
  { path: '/dashboard/budgets', label: 'ბიუჯეტები', icon: BudgetsIcon },
  { path: '/dashboard/goals', label: 'მიზნები', icon: GoalsIcon },
  { path: '/dashboard/analytics', label: 'ანალიტიკა', icon: AnalyticsIcon },
  { path: '/dashboard/categories', label: 'კატეგორიები', icon: CategoriesIcon },
  { path: '/dashboard/currencies', label: 'ვალუტები', icon: CurrencyIcon },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const { user, logout } = useAuthStore();

  const handleNavigate = (path: string) => {
    router.push(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const drawerContent = (
    <Box className="flex flex-col h-full" sx={{ bgcolor: 'transparent' }}>
      {/* Logo */}
      <Box className="p-6 pb-4">
        <Box className="flex items-center justify-center">
          <Image
            src="/fintrack-title.png"
            alt="FinTrack"
            width={185}
            height={90}
            priority
            style={{ width: '100%', maxWidth: 185, height: 'auto' }}
          />
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(148, 163, 184, 0.06)', mx: 2 }} />

      {/* Navigation */}
      <List className="flex-1 px-3 py-4" sx={{ '& .MuiListItemButton-root': { mb: 0.5 } }}>
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          return (
            <ListItemButton
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              sx={{
                borderRadius: '12px',
                py: 1.3,
                px: 2,
                position: 'relative',
                bgcolor: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                '&:hover': {
                  bgcolor: isActive
                    ? 'rgba(99, 102, 241, 0.15)'
                    : 'rgba(148, 163, 184, 0.06)',
                },
                ...(isActive && {
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 3,
                    height: 20,
                    borderRadius: 4,
                    bgcolor: '#818cf8',
                  },
                }),
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: isActive ? '#818cf8' : 'text.secondary',
                }}
              >
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#f1f5f9' : 'text.secondary',
                }}
              />
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background: 'rgba(99, 102, 241, 0.08)',
                    zIndex: -1,
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(148, 163, 184, 0.06)', mx: 2 }} />

      {/* User profile */}
      <Box className="p-4">
        <Box className="flex items-center gap-3 p-3 rounded-xl" sx={{ bgcolor: 'rgba(15, 23, 42, 0.5)' }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              fontSize: '0.85rem',
              fontWeight: 700,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <Box className="flex-1 min-w-0">
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8rem' }}
              noWrap
            >
              {user?.name || 'მომხმარებელი'}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontSize: '0.7rem' }}
              noWrap
            >
              {user?.email || ''}
            </Typography>
          </Box>
          <IconButton
            onClick={handleLogout}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: '#f43f5e', bgcolor: 'rgba(244, 63, 94, 0.1)' },
            }}
          >
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile menu button */}
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{
            position: 'fixed',
            top: 16,
            left: 16,
            zIndex: 1300,
            bgcolor: 'rgba(17, 24, 39, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            color: 'text.primary',
            '&:hover': { bgcolor: 'rgba(17, 24, 39, 1)' },
          }}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </IconButton>
      )}

      {/* Mobile Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: 'rgba(10, 14, 26, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(148, 163, 184, 0.06)',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}

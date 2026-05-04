'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login, isLoading } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      toast.success('წარმატებით შეხვედით!');
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'შესვლა ვერ მოხერხდა'));
    }
  };

  return (
    <Box
      className="min-h-screen flex items-center justify-center p-4"
      sx={{ bgcolor: '#0a0e1a' }}
    >
      <div className="ambient-bg" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <Box className="text-center mb-8">
          <Box className="flex justify-center mb-3">
            <Image
              src="/fintrack-title.png"
              alt="FinTrack"
              width={220}
              height={105}
              priority
              style={{ width: '100%', maxWidth: 220, height: 'auto' }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            შედით თქვენს ანგარიშზე
          </Typography>
        </Box>

        <Card
          className="glass-card"
          sx={{ p: 4 }}
        >
          <form onSubmit={handleSubmit}>
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              label="ელ. ფოსტა"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 2.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="პაროლი"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                      sx={{ color: 'text.secondary' }}
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6366f1, #818cf8)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                },
                '&:disabled': {
                  background: 'rgba(99, 102, 241, 0.3)',
                },
              }}
            >
              {isLoading ? (
                <CircularProgress size={24} sx={{ color: '#fff' }} />
              ) : (
                'შესვლა'
              )}
            </Button>
          </form>

          <Box className="text-center mt-4">
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              არ გაქვთ ანგარიში?{' '}
              <Link
                href="/register"
                style={{
                  color: '#818cf8',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                რეგისტრაცია
              </Link>
            </Typography>
          </Box>
        </Card>
      </motion.div>
    </Box>
  );
}

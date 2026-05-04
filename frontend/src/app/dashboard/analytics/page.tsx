'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { analyticsApi, getApiErrorMessage } from '@/lib/api';

interface Trend {
  month: string;
  income: number;
  expense: number;
}

interface Daily {
  date: string;
  amount: number;
}

export default function AnalyticsPage() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [daily, setDaily] = useState<Daily[]>([]);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    const now = new Date();
    const [trendsRes, dailyRes] = await Promise.all([
      analyticsApi.getTrends(6),
      analyticsApi.getDailySpending(now.getFullYear(), now.getMonth() + 1),
    ]);
    setTrends(trendsRes.data || []);
    setDaily(dailyRes.data || []);
  }, []);

  useEffect(() => {
    loadAnalytics().catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Failed to load analytics')),
    );
  }, [loadAnalytics]);

  const totalDaily = useMemo(
    () => daily.reduce((sum, row) => sum + Number(row.amount), 0),
    [daily],
  );

  const chartData = useMemo(() => trends, [trends]);

  const spendingSummaryText = useMemo(
    () => `₾${totalDaily.toFixed(2)}`,
    [totalDaily],
  );

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Analytics
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card className="glass-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Income vs Expense (6 months)</Typography>
              <Box sx={{ height: 340 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="income" fill="#10b981" />
                    <Bar dataKey="expense" fill="#f43f5e" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card className="glass-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>This Month</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Recorded spending days: {daily.length}
              </Typography>
              <Typography variant="h5" sx={{ mt: 2, fontWeight: 700 }}>
                {spendingSummaryText}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Total daily spending sum
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Skeleton,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  AccountBalanceWallet as BalanceIcon,
  Receipt as TransactionsCountIcon,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { analyticsApi, transactionsApi, budgetsApi } from '@/lib/api';

interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  averageExpense: number;
  topCategory: string | null;
}

interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
}

interface CategoryBreakdown {
  categoryName: string;
  icon: string;
  color: string;
  total: number;
  percentage: number;
}

interface RecentTransaction {
  id: string;
  amount: number;
  description: string;
  type: 'income' | 'expense';
  date: string;
  category?: { name: string; icon: string; color: string };
}

interface BudgetItem {
  id: string;
  amount: number;
  spent: number;
  percentage: number;
  category?: { name: string; icon: string; color: string };
}

const formatCurrency = (amount: number, currency = '₾') =>
  `${amount >= 0 ? '' : '-'}${currency}${Math.abs(amount).toLocaleString('ka-GE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [recentTx, setRecentTx] = useState<RecentTransaction[]>([]);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split('T')[0];
      const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString()
        .split('T')[0];

      const [summaryRes, trendsRes, catRes, recentRes, budgetsRes] =
        await Promise.allSettled([
          analyticsApi.getDashboard(),
          analyticsApi.getTrends(6),
          analyticsApi.getCategoryBreakdown(startDate, endDate),
          transactionsApi.getRecent(7),
          budgetsApi.getAll(),
        ]);

      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value.data);
      if (trendsRes.status === 'fulfilled') setTrends(trendsRes.value.data);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data);
      if (recentRes.status === 'fulfilled') setRecentTx(recentRes.value.data);
      if (budgetsRes.status === 'fulfilled') setBudgets(budgetsRes.value.data);
    } catch {
      // Silent fail — components show empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const statCards = useMemo(
    () => [
      {
        title: 'შემოსავალი',
        value: formatCurrency(summary?.totalIncome || 0),
        icon: <IncomeIcon />,
        color: '#10b981',
        bgClass: 'stat-card-income',
      },
      {
        title: 'ხარჯები',
        value: formatCurrency(summary?.totalExpense || 0),
        icon: <ExpenseIcon />,
        color: '#f43f5e',
        bgClass: 'stat-card-expense',
      },
      {
        title: 'ბალანსი',
        value: formatCurrency(summary?.balance || 0),
        icon: <BalanceIcon />,
        color: '#818cf8',
        bgClass: 'stat-card-balance',
      },
      {
        title: 'ტრანზაქციები',
        value: summary?.transactionCount?.toString() || '0',
        icon: <TransactionsCountIcon />,
        color: '#f59e0b',
        bgClass: '',
      },
    ],
    [summary],
  );

  const formattedToday = useMemo(
    () =>
      new Date().toLocaleDateString('ka-GE', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [],
  );

  const topCategories = useMemo(() => categories.slice(0, 5), [categories]);
  const topBudgets = useMemo(() => budgets.slice(0, 5), [budgets]);

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={300} height={50} sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
          <Grid item xs={12} md={8}>
            <Skeleton variant="rounded" height={380} sx={{ borderRadius: 3 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rounded" height={380} sx={{ borderRadius: 3 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {/* Header */}
      <motion.div variants={itemVariants}>
        <Box className="mb-8">
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.02em' }}
          >
            მთავარი პანელი
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {formattedToday}
          </Typography>
        </Box>
      </motion.div>

      {/* Stat Cards */}
      <Grid container spacing={3} className="mb-6">
        {statCards.map((card, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <motion.div variants={itemVariants}>
              <Card
                className={`glass-card-hover ${card.bgClass}`}
                sx={{ p: 0 }}
              >
                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                  <Box className="flex items-center justify-between mb-3">
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        letterSpacing: '0.03em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {card.title}
                    </Typography>
                    <Box
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      sx={{
                        bgcolor: `${card.color}15`,
                        color: card.color,
                      }}
                    >
                      {card.icon}
                    </Box>
                  </Box>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, color: card.color, fontSize: '1.5rem' }}
                  >
                    {card.value}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} className="mb-6">
        {/* Monthly Trends Chart */}
        <Grid item xs={12} md={8}>
          <motion.div variants={itemVariants}>
            <Card className="glass-card" sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 3, fontSize: '1rem' }}
              >
                თვიური ტრენდები
              </Typography>
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends}>
                    <defs>
                      <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                    <XAxis
                      dataKey="month"
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₾${v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid rgba(148,163,184,0.1)',
                        borderRadius: 12,
                        color: '#f1f5f9',
                        fontSize: 13,
                      }}
                      formatter={(value: number) => [`₾${value.toFixed(2)}`, '']}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#incomeGrad)"
                      name="შემოსავალი"
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      stroke="#f43f5e"
                      strokeWidth={2.5}
                      fill="url(#expenseGrad)"
                      name="ხარჯი"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </motion.div>
        </Grid>

        {/* Category Pie Chart */}
        <Grid item xs={12} md={4}>
          <motion.div variants={itemVariants}>
            <Card className="glass-card" sx={{ p: 3, height: '100%' }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 2, fontSize: '1rem' }}
              >
                ხარჯები კატეგორიებით
              </Typography>
              {categories.length > 0 ? (
                <>
                  <Box sx={{ height: 200, mb: 2 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categories}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                          dataKey="total"
                          nameKey="categoryName"
                        >
                          {categories.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '1px solid rgba(148,163,184,0.1)',
                            borderRadius: 12,
                            color: '#f1f5f9',
                            fontSize: 13,
                          }}
                          formatter={(value: number) => [`₾${value.toFixed(2)}`, '']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                  <Box className="space-y-2">
                    {topCategories.map((cat, i) => (
                      <Box key={i} className="flex items-center justify-between">
                        <Box className="flex items-center gap-2">
                          <Box
                            className="w-3 h-3 rounded-full"
                            sx={{ bgcolor: cat.color }}
                          />
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                            {cat.icon} {cat.categoryName}
                          </Typography>
                        </Box>
                        <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                          {cat.percentage}%
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              ) : (
                <Box className="flex items-center justify-center h-48">
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    ჯერ ხარჯები არ არის
                  </Typography>
                </Box>
              )}
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Recent Transactions & Budgets */}
      <Grid container spacing={3}>
        {/* Recent Transactions */}
        <Grid item xs={12} md={7}>
          <motion.div variants={itemVariants}>
            <Card className="glass-card" sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 3, fontSize: '1rem' }}
              >
                ბოლო ტრანზაქციები
              </Typography>
              {recentTx.length > 0 ? (
                <Box className="space-y-2">
                  {recentTx.map((tx) => (
                    <Box
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-xl"
                      sx={{
                        bgcolor: 'rgba(15, 23, 42, 0.4)',
                        '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.7)' },
                        transition: 'background 0.2s',
                      }}
                    >
                      <Box className="flex items-center gap-3">
                        <Box
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                          sx={{
                            bgcolor: `${tx.category?.color || '#6366f1'}15`,
                          }}
                        >
                          {tx.category?.icon || '📦'}
                        </Box>
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, fontSize: '0.85rem' }}
                          >
                            {tx.description || tx.category?.name || 'ტრანზაქცია'}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', fontSize: '0.7rem' }}
                          >
                            {new Date(tx.date).toLocaleDateString('ka-GE')}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          color: tx.type === 'income' ? '#10b981' : '#f43f5e',
                          fontSize: '0.9rem',
                        }}
                      >
                        {tx.type === 'income' ? '+' : '-'}₾
                        {Number(tx.amount).toFixed(2)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box className="flex items-center justify-center h-40">
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    ჯერ ტრანზაქციები არ არის
                  </Typography>
                </Box>
              )}
            </Card>
          </motion.div>
        </Grid>

        {/* Budgets Overview */}
        <Grid item xs={12} md={5}>
          <motion.div variants={itemVariants}>
            <Card className="glass-card" sx={{ p: 3, height: '100%' }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 3, fontSize: '1rem' }}
              >
                ბიუჯეტის მდგომარეობა
              </Typography>
              {budgets.length > 0 ? (
                <Box className="space-y-4">
                  {topBudgets.map((budget) => {
                    const pct = Math.min(budget.percentage, 100);
                    const isOver = pct >= 90;

                    return (
                      <Box key={budget.id}>
                        <Box className="flex items-center justify-between mb-1">
                          <Box className="flex items-center gap-2">
                            <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                              {budget.category?.icon} {budget.category?.name}
                            </Typography>
                          </Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: isOver ? '#f43f5e' : 'text.secondary',
                              fontSize: '0.75rem',
                            }}
                          >
                            ₾{Number(budget.spent).toFixed(0)} / ₾{Number(budget.amount).toFixed(0)}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: 'rgba(148, 163, 184, 0.08)',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 4,
                              bgcolor: isOver
                                ? '#f43f5e'
                                : pct > 70
                                  ? '#f59e0b'
                                  : budget.category?.color || '#818cf8',
                            },
                          }}
                        />
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                <Box className="flex items-center justify-center h-40">
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    ბიუჯეტი ჯერ არ არის დაყენებული
                  </Typography>
                </Box>
              )}
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </motion.div>
  );
}

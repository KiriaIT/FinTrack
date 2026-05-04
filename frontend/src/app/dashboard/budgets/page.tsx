'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, MenuItem, TextField, Typography } from '@mui/material';
import { budgetsApi, categoriesApi, getApiErrorMessage } from '@/lib/api';

interface Category {
  id: string;
  name: string;
  icon: string;
  type: 'income' | 'expense';
}

interface Budget {
  id: string;
  amount: number;
  spent: number;
  percentage: number;
  category?: { name: string; icon: string };
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const [budgetsRes, categoriesRes] = await Promise.all([
      budgetsApi.getAll(),
      categoriesApi.getAll('expense'),
    ]);
    setBudgets(budgetsRes.data || []);
    setCategories(categoriesRes.data || []);
  };

  useEffect(() => {
    load().catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Failed to load budgets')),
    );
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await budgetsApi.create({ amount: Number(amount), categoryId });
      setAmount('');
      setCategoryId('');
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to create budget'));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Budgets
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card className="glass-card" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Create Budget</Typography>
          <Box component="form" onSubmit={onSubmit} className="flex gap-3 flex-wrap">
            <TextField
              label="Amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <TextField
              select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              sx={{ minWidth: 220 }}
            >
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </MenuItem>
              ))}
            </TextField>
            <Button type="submit" variant="contained">Save</Button>
          </Box>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Budget Status</Typography>
          {budgets.map((b) => (
            <Box key={b.id} sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {b.category?.icon} {b.category?.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {Number(b.spent).toFixed(2)} / {Number(b.amount).toFixed(2)} ({Math.round(b.percentage)}%)
              </Typography>
            </Box>
          ))}
          {!budgets.length && <Typography variant="body2" sx={{ color: 'text.secondary' }}>No budgets yet.</Typography>}
        </CardContent>
      </Card>
    </Box>
  );
}

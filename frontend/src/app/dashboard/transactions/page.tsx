'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { categoriesApi, getApiErrorMessage, transactionsApi } from '@/lib/api';

type TxType = 'income' | 'expense';

interface Category {
  id: string;
  name: string;
  icon: string;
  type: TxType;
}

interface Transaction {
  id: string;
  amount: number;
  description?: string;
  type: TxType;
  date: string;
}

export default function TransactionsPage() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    amount: '',
    type: 'expense' as TxType,
    description: '',
    date: new Date().toISOString().slice(0, 10),
    categoryId: '',
  });

  const loadData = useCallback(async () => {
    const [txRes, catRes] = await Promise.all([
      transactionsApi.getAll({ page: 1, limit: 20 }),
      categoriesApi.getAll(),
    ]);
    setItems(txRes.data.data || []);
    setCategories(catRes.data || []);
  }, []);

  useEffect(() => {
    loadData().catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Failed to load transactions')),
    );
  }, [loadData]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === form.type),
    [categories, form.type],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await transactionsApi.create({
        amount: Number(form.amount),
        type: form.type,
        description: form.description || undefined,
        date: form.date,
        categoryId: form.categoryId || undefined,
      });
      setForm({
        amount: '',
        type: form.type,
        description: '',
        date: new Date().toISOString().slice(0, 10),
        categoryId: '',
      });
      await loadData();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to create transaction'));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Transactions
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card className="glass-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Add Transaction
              </Typography>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Box component="form" onSubmit={submit}>
                <TextField
                  label="Amount"
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  fullWidth
                  required
                  sx={{ mb: 2 }}
                />
                <TextField
                  select
                  label="Type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as TxType, categoryId: '' })}
                  fullWidth
                  sx={{ mb: 2 }}
                >
                  <MenuItem value="income">Income</MenuItem>
                  <MenuItem value="expense">Expense</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Category"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  fullWidth
                  sx={{ mb: 2 }}
                >
                  <MenuItem value="">No category</MenuItem>
                  {filteredCategories.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.icon} {c.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  fullWidth
                  sx={{ mb: 2 }}
                />
                <TextField
                  label="Date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  fullWidth
                  required
                  sx={{ mb: 2 }}
                  InputLabelProps={{ shrink: true }}
                />
                <Button type="submit" variant="contained" fullWidth>
                  Save
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card className="glass-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                History
              </Typography>
              {items.map((tx) => (
                <Box
                  key={tx.id}
                  sx={{ py: 1.25, borderBottom: '1px solid rgba(148,163,184,0.1)' }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {tx.description || 'Transaction'} - {tx.type}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {new Date(tx.date).toLocaleDateString()} - {Number(tx.amount).toFixed(2)}
                  </Typography>
                </Box>
              ))}
              {!items.length && (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No transactions yet.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, MenuItem, TextField, Typography } from '@mui/material';
import { categoriesApi, getApiErrorMessage } from '@/lib/api';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    icon: '📦',
    color: '#6366f1',
    type: 'expense' as 'income' | 'expense',
  });

  const load = async () => {
    const { data } = await categoriesApi.getAll();
    setCategories(data || []);
  };

  useEffect(() => {
    load().catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Failed to load categories')),
    );
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await categoriesApi.create(form);
      setForm({ ...form, name: '' });
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to create category'));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Categories
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card className="glass-card" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Create Category</Typography>
          <Box component="form" onSubmit={create} className="flex gap-3 flex-wrap">
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <TextField
              label="Icon"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            />
            <TextField
              label="Color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
            <TextField
              select
              label="Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as 'income' | 'expense' })}
            >
              <MenuItem value="expense">Expense</MenuItem>
              <MenuItem value="income">Income</MenuItem>
            </TextField>
            <Button type="submit" variant="contained">Save</Button>
          </Box>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>All Categories</Typography>
          {categories.map((c) => (
            <Box key={c.id} sx={{ py: 1, borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
              <Typography variant="body2">
                {c.icon} {c.name} ({c.type})
              </Typography>
            </Box>
          ))}
          {!categories.length && <Typography variant="body2" sx={{ color: 'text.secondary' }}>No categories yet.</Typography>}
        </CardContent>
      </Card>
    </Box>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, MenuItem, TextField, Typography } from '@mui/material';
import { currenciesApi, getApiErrorMessage } from '@/lib/api';

interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
}

export default function CurrenciesPage() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [from, setFrom] = useState('GEL');
  const [to, setTo] = useState('USD');
  const [amount, setAmount] = useState('100');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    currenciesApi
      .getAll()
      .then((res) => setCurrencies(res.data || []))
      .catch((err: unknown) =>
        setError(getApiErrorMessage(err, 'Failed to load currencies')),
      );
  }, []);

  const convert = async () => {
    setError('');
    try {
      const { data } = await currenciesApi.convert(Number(amount), from, to);
      setResult(data.amount);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Conversion failed'));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Multi-currency Support
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card className="glass-card" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Currency Converter</Typography>
          <Box className="flex gap-3 flex-wrap items-end">
            <TextField
              label="Amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <TextField select label="From" value={from} onChange={(e) => setFrom(e.target.value)}>
              {currencies.map((c) => <MenuItem key={c.code} value={c.code}>{c.code}</MenuItem>)}
            </TextField>
            <TextField select label="To" value={to} onChange={(e) => setTo(e.target.value)}>
              {currencies.map((c) => <MenuItem key={c.code} value={c.code}>{c.code}</MenuItem>)}
            </TextField>
            <Button variant="contained" onClick={convert}>Convert</Button>
          </Box>
          {result !== null && (
            <Typography variant="body1" sx={{ mt: 2, fontWeight: 600 }}>
              {amount} {from} = {result.toFixed(2)} {to}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Supported Currencies</Typography>
          {currencies.map((c) => (
            <Box key={c.code} sx={{ py: 1, borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
              <Typography variant="body2">{c.symbol} {c.code} - {c.name}</Typography>
            </Box>
          ))}
        </CardContent>
      </Card>
    </Box>
  );
}

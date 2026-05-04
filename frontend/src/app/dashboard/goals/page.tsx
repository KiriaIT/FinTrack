'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, LinearProgress, TextField, Typography } from '@mui/material';
import { getApiErrorMessage, goalsApi } from '@/lib/api';

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  status: string;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [contributions, setContributions] = useState<Record<string, string>>({});
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await goalsApi.getAll();
    setGoals(data || []);
  };

  useEffect(() => {
    load().catch((err: unknown) =>
      setError(getApiErrorMessage(err, 'Failed to load goals')),
    );
  }, []);

  const createGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await goalsApi.create({ name, targetAmount: Number(targetAmount) });
      setName('');
      setTargetAmount('');
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to create goal'));
    }
  };

  const addContribution = async (goalId: string) => {
    const amount = Number(contributions[goalId] || 0);
    if (!amount || amount <= 0) {
      setError('Please enter a valid contribution amount');
      return;
    }

    setError('');
    setContributingGoalId(goalId);
    try {
      await goalsApi.contribute(goalId, amount);
      setContributions((prev) => ({ ...prev, [goalId]: '' }));
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to add contribution'));
    } finally {
      setContributingGoalId(null);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        Financial Goals
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card className="glass-card" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Add Goal</Typography>
          <Box component="form" onSubmit={createGoal} className="flex gap-3 flex-wrap">
            <TextField label="Goal name" value={name} onChange={(e) => setName(e.target.value)} required />
            <TextField
              label="Target amount"
              type="number"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              required
            />
            <Button type="submit" variant="contained">Create</Button>
          </Box>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>Progress & Contributions</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Add money to any goal as many times as needed (once, twice, or more per month).
          </Typography>
          {goals.map((goal) => {
            const pct = Math.min(
              (Number(goal.currentAmount) / Math.max(Number(goal.targetAmount), 1)) * 100,
              100,
            );
            return (
              <Box key={goal.id} sx={{ mb: 2.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {goal.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {Number(goal.currentAmount).toFixed(2)} / {Number(goal.targetAmount).toFixed(2)} ({goal.status})
                </Typography>
                <LinearProgress variant="determinate" value={pct} sx={{ mt: 1 }} />
                <Box className="flex gap-2 mt-3">
                  <TextField
                    size="small"
                    type="number"
                    label="Contribution amount"
                    value={contributions[goal.id] || ''}
                    onChange={(e) =>
                      setContributions((prev) => ({ ...prev, [goal.id]: e.target.value }))
                    }
                    sx={{ maxWidth: 180 }}
                  />
                  <Button
                    variant="outlined"
                    onClick={() => addContribution(goal.id)}
                    disabled={contributingGoalId === goal.id}
                  >
                    Contribute
                  </Button>
                </Box>
              </Box>
            );
          })}
          {!goals.length && <Typography variant="body2" sx={{ color: 'text.secondary' }}>No goals yet.</Typography>}
        </CardContent>
      </Card>
    </Box>
  );
}

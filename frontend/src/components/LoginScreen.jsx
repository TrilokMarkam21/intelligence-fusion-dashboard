import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SatelliteAlt from '@mui/icons-material/SatelliteAlt';
import Shield from '@mui/icons-material/Shield';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = {
  name: '',
  email: '',
  password: ''
};

export const LoginScreen = () => {
  const { login, register, error, setError } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="auth-shell">
      <Box className="auth-hero">
        <Stack direction="row" spacing={1.2} alignItems="center">
          <SatelliteAlt color="primary" />
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            Intelligence Fusion Dashboard
          </Typography>
        </Stack>
        <Typography variant="h2" sx={{ mt: 3, maxWidth: 780, fontWeight: 900 }}>
          Controlled access for geospatial intelligence operations.
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 620 }}>
          Authenticate to inspect fused OSINT, HUMINT, and IMINT layers, upload source files, and review raw metadata.
        </Typography>
      </Box>
      <Paper component="form" onSubmit={submit} className="auth-panel">
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Shield color="secondary" />
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              {isRegister ? 'Create Analyst Account' : 'Analyst Sign In'}
            </Typography>
          </Stack>
          {error && <Alert severity="error">{error}</Alert>}
          {isRegister && <TextField label="Name" value={form.name} onChange={update('name')} autoComplete="name" required />}
          <TextField label="Email" type="email" value={form.email} onChange={update('email')} autoComplete="email" required />
          <TextField
            label="Password"
            type="password"
            value={form.password}
            onChange={update('password')}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            helperText={isRegister ? 'Use at least 10 characters.' : ''}
            required
          />
          <Button type="submit" variant="contained" disabled={submitting} size="large" startIcon={submitting ? <CircularProgress color="inherit" size={18} /> : null}>
            {isRegister ? 'Create Account' : 'Sign In'}
          </Button>
          <Typography variant="body2" color="text.secondary">
            {isRegister ? 'Already have access?' : 'Need the first analyst account?'}{' '}
            <Link
              component="button"
              type="button"
              onClick={() => {
                setMode(isRegister ? 'login' : 'register');
                setError('');
              }}
            >
              {isRegister ? 'Sign in' : 'Register'}
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
};


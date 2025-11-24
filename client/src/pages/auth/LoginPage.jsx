import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Stack,
  Link,
  Alert
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { authApi } from '../../api/index.js';
import { useAuthStore } from '../../store/useAuthStore.js';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();
  const setSession = useAuthStore((state) => state.setSession);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (values) => {
    try {
      const data = await authApi.login(values);
      setSession(data);
      enqueueSnackbar('Welcome back! Redirecting to your dashboard.', { variant: 'success' });
      navigate(location.state?.from?.pathname || '/app/dashboard', { replace: true });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Unable to login. Please try again.', {
        variant: 'error'
      });
    }
  };

  return (
    <Box className="auth-bg">
      <Card className="auth-card" elevation={12}>
        <CardContent>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Log back in
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Track today’s impact and stay on pace with your sustainability goals.
          </Typography>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                autoComplete="email"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="Password"
                type="password"
                fullWidth
                autoComplete="current-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                {...register('password')}
              />
              <Link component={RouterLink} to="/auth/forgot" underline="hover" sx={{ alignSelf: 'flex-end' }}>
                Forgot password?
              </Link>
              <LoadingButton
                variant="contained"
                size="large"
                type="submit"
                loading={isSubmitting}
              >
                Sign in
              </LoadingButton>
              <Alert severity="info">
                New here? <Link component={RouterLink} to="/auth/register">Create your account</Link> in minutes.
              </Alert>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;

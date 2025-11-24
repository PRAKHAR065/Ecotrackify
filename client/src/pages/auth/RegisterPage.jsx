import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
  Alert
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { authApi } from '../../api/index.js';
import { useAuthStore } from '../../store/useAuthStore.js';

const schema = z
  .object({
    name: z.string().min(3, 'Name must include at least 3 characters'),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(10, 'Use at least 10 characters')
      .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^\w\s]).+$/, 'Include upper, lower, number & symbol'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the terms to continue' })
    })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

const RegisterPage = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const setSession = useAuthStore((state) => state.setSession);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false
    }
  });

  const onSubmit = async (values) => {
    try {
      const { confirmPassword, ...payload } = values;
      const data = await authApi.register(payload);
      setSession(data);
      enqueueSnackbar('Account created! Please verify your email to unlock all features.', {
        variant: 'success'
      });
      navigate('/app/dashboard', { replace: true });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Unable to register right now.', {
        variant: 'error'
      });
    }
  };

  return (
    <Box className="auth-bg">
      <Card className="auth-card" elevation={12}>
        <CardContent>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Start your sustainability journey
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create an Ecotrackify account to log emissions, set goals, and learn from the community.
          </Typography>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="Full name"
                fullWidth
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
                {...register('name')}
              />
              <TextField
                label="Work or personal email"
                type="email"
                fullWidth
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="Password"
                type="password"
                fullWidth
                error={Boolean(errors.password)}
                helperText={errors.password?.message || 'Use a passphrase with symbols for added strength.'}
                {...register('password')}
              />
              <TextField
                label="Confirm password"
                type="password"
                fullWidth
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <Controller
                name="acceptTerms"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="I agree to Ecotrackify's Terms of Service and Privacy Policy"
                  />
                )}
              />
              {errors.acceptTerms && <Alert severity="warning">{errors.acceptTerms.message}</Alert>}
              <LoadingButton type="submit" variant="contained" size="large" loading={isSubmitting}>
                Create account
              </LoadingButton>
              <Button component={RouterLink} to="/auth/login">
                Already have an account? Sign in
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;

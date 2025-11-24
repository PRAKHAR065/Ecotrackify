import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { authApi } from '../../api/index.js';

const schema = z.object({
  email: z.string().email('Enter a valid email')
});

const ForgotPasswordPage = () => {
  const { enqueueSnackbar } = useSnackbar();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = async (values) => {
    try {
      await authApi.forgotPassword(values);
      enqueueSnackbar('If an account exists, a secure reset link is on the way.', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar('Unable to send reset link right now.', { variant: 'error' });
    }
  };

  return (
    <Box className="auth-bg">
      <Card className="auth-card" elevation={12}>
        <CardContent>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Reset password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter the email linked to your Ecotrackify workspace. We will send a secure reset link.
          </Typography>
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register('email')}
              />
              <LoadingButton loading={isSubmitting} variant="contained" size="large" type="submit">
                Send reset link
              </LoadingButton>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ForgotPasswordPage;

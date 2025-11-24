import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Card, CardContent, Grid, Stack, TextField, Typography, Alert } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useMutation, useQuery } from '@tanstack/react-query';
import { userApi } from '../../api/index.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { PageHeader } from '../../components/PageHeader.jsx';

const schema = z.object({
  name: z.string().min(3).max(80),
  location: z.string().max(120).optional(),
  bio: z.string().max(200).optional(),
  householdSize: z.number().min(1).max(12).optional()
});

const SettingsPage = () => {
  const { enqueueSnackbar } = useSnackbar();
  const { user, updateUser } = useAuthStore((state) => ({
    user: state.user,
    updateUser: state.updateUser
  }));

  const { data } = useQuery({ queryKey: ['me'], queryFn: userApi.me, initialData: user });

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      location: user?.profile?.location || '',
      bio: user?.profile?.bio || '',
      householdSize: user?.profile?.householdSize || 1
    }
  });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        location: data.profile?.location || '',
        bio: data.profile?.bio || '',
        householdSize: data.profile?.householdSize || 1
      });
    }
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: userApi.update,
    onSuccess: (updated) => {
      enqueueSnackbar('Profile updated', { variant: 'success' });
      updateUser(updated);
    },
    onError: (error) => enqueueSnackbar(error.response?.data?.message || 'Unable to update profile', { variant: 'error' })
  });

  const onSubmit = (values) => {
    mutation.mutate({
      name: values.name,
      profile: {
        location: values.location,
        bio: values.bio,
        householdSize: Number(values.householdSize)
      }
    });
  };

  return (
    <Box>
      <PageHeader title="Profile & security" subtitle="Keep your profile up to date and make verification a priority." />
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Personal information
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Full name"
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    {...register('name')}
                  />
                  <TextField label="Location" {...register('location')} error={Boolean(errors.location)} helperText={errors.location?.message} />
                  <TextField
                    label="Household size"
                    type="number"
                    inputProps={{ min: 1, max: 12 }}
                    error={Boolean(errors.householdSize)}
                    helperText={errors.householdSize?.message}
                    {...register('householdSize', { valueAsNumber: true })}
                  />
                  <TextField
                    label="Bio"
                    multiline
                    minRows={3}
                    error={Boolean(errors.bio)}
                    helperText={errors.bio?.message}
                    {...register('bio')}
                  />
                  <LoadingButton type="submit" variant="contained" loading={isSubmitting || mutation.isLoading}>
                    Save changes
                  </LoadingButton>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          {!user?.isVerified && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Verify your email to unlock advanced analytics and community posting.
            </Alert>
          )}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Security checklist
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ecotrackify enforces strong passwords and session refresh tokens. If you suspect suspicious activity, reset your password from the login page.
              </Typography>
              <Typography variant="body2">
                - Keep notifications enabled for goal reminders
                <br />- Review business access regularly
                <br />- Contact support for account deletion requests
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPage;

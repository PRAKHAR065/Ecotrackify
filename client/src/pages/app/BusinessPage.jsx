import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Stack,
  TextField,
  Typography,
  Alert,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useMutation, useQuery } from '@tanstack/react-query';
import { businessApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';
import { StatCard } from '../../components/StatCard.jsx';
import { useAuthStore } from '../../store/useAuthStore.js';

const schema = z.object({
  name: z.string().min(3).max(120),
  domain: z.string().min(3).regex(/^[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
});

const BusinessPage = () => {
  const { user, updateUser } = useAuthStore((state) => ({
    user: state.user,
    updateUser: state.updateUser
  }));
  const { enqueueSnackbar } = useSnackbar();
  const isBusinessAdmin = user?.roles?.includes('business_admin');

  const { data, error, isError } = useQuery({
    queryKey: ['business-dashboard'],
    queryFn: businessApi.dashboard,
    enabled: Boolean(user?.businessId && isBusinessAdmin)
  });
  const totalsByCategory = data?.totalsByCategory || {};
  const totalCompanyCO2e = Object.values(totalsByCategory).reduce((sum, value) => sum + value, 0);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name: '', domain: '' } });

  const createBusiness = useMutation({
    mutationFn: businessApi.create,
    onSuccess: (business) => {
      enqueueSnackbar('Business workspace created', { variant: 'success' });
      const roles = Array.from(new Set([...(user?.roles || []), 'business_admin']));
      updateUser({ businessId: business._id, roles });
    },
    onError: (err) => enqueueSnackbar(err.response?.data?.message || 'Unable to create business', { variant: 'error' })
  });

  const onSubmit = (values) => {
    createBusiness.mutate(values);
  };

  return (
    <Box>
      <PageHeader
        title="Business analytics"
        subtitle={
          user?.businessId
            ? 'Review aggregated employee impact, celebrate wins, and share resources.'
            : 'Spin up a business workspace to support employees on their sustainability journey.'
        }
      />

      {!user?.businessId && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Create business account
                </Typography>
                <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                  <Stack spacing={2.5}>
                    <TextField
                      label="Business name"
                      error={Boolean(errors.name)}
                      helperText={errors.name?.message}
                      {...register('name')}
                    />
                    <TextField
                      label="Company domain"
                      placeholder="example.com"
                      error={Boolean(errors.domain)}
                      helperText={errors.domain?.message || 'Only approved domains can enroll during this pilot.'}
                      {...register('domain')}
                    />
                    <LoadingButton type="submit" variant="contained" loading={isSubmitting || createBusiness.isLoading}>
                      Create workspace
                    </LoadingButton>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Alert severity="info" sx={{ height: '100%' }}>
              Business accounts unlock aggregated dashboards, employee invites, and curated sustainability resources. Only verified domains are allowed to protect employee privacy.
            </Alert>
          </Grid>
        </Grid>
      )}

      {user?.businessId && (
        <Box sx={{ mt: 3 }}>
          {!isBusinessAdmin ? (
            <Alert severity="info">
              You are part of a business workspace. Reach out to an administrator to gain analytics access.
            </Alert>
          ) : isError ? (
            <Alert severity="error">{error?.response?.data?.message || 'Unable to load business data.'}</Alert>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <StatCard
                  label="Total CO₂e"
                  value={`${totalCompanyCO2e.toFixed(1)} kg`}
                  helper="Aggregate footprint"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  label="Goals completed"
                  value={`${data?.goals?.completed || 0}/${data?.goals?.total || 0}`}
                  helper="Employees hitting their targets"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard label="Active employees" value={data?.business?.employees?.length || 0} helper="Connected accounts" />
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Resources for teams
                    </Typography>
                    <List>
                      {(data?.business?.resources || [
                        { title: 'Low-impact commute handbook', description: 'Share proven policies and stipend ideas.' },
                        { title: 'Green workspace challenges', description: 'Monthly gamified prompts for employees.' }
                      ]).map((resource, index) => (
                        <ListItem key={index} divider>
                          <ListItemText primary={resource.title} secondary={resource.description} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Box>
      )}
    </Box>
  );
};

export default BusinessPage;

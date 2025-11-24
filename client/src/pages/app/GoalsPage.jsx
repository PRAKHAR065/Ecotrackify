import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dayjs from 'dayjs';
import {
  Box,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Chip
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { goalApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';

const schema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(300).optional(),
  targetValue: z.number().min(1).max(10_000),
  unit: z.string().min(1).default('%'),
  baselineValue: z.number().min(0).optional().default(0),
  targetDate: z
    .string()
    .refine((value) => dayjs(value).diff(dayjs(), 'day') >= 7, {
      message: 'Goals must be at least 7 days in the future'
    }),
  cadence: z.enum(['daily', 'weekly', 'monthly']).default('weekly')
});

const cadences = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' }
];

const goalStatusColor = (status) => {
  switch (status) {
    case 'completed':
    case 'on_track':
      return 'success';
    case 'off_track':
      return 'error';
    default:
      return 'warning';
  }
};

const GoalsPage = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      targetValue: 10,
      unit: '%',
      baselineValue: 0,
      targetDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
      cadence: 'weekly'
    }
  });

  const { data } = useQuery({ queryKey: ['goals'], queryFn: goalApi.list });

  const createMutation = useMutation({
    mutationFn: goalApi.create,
    onSuccess: () => {
      enqueueSnackbar('Goal created successfully', { variant: 'success' });
      queryClient.invalidateQueries(['goals']);
      reset({
        title: '',
        description: '',
        targetValue: 10,
        unit: '%',
        baselineValue: 0,
        targetDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
        cadence: 'weekly'
      });
    },
    onError: (error) => enqueueSnackbar(error.response?.data?.message || 'Unable to create goal', { variant: 'error' })
  });

  const onSubmit = (values) => {
    createMutation.mutate({
      ...values,
      targetValue: Number(values.targetValue),
      baselineValue: Number(values.baselineValue)
    });
  };

  return (
    <Box>
      <PageHeader
        title="Sustainability goals"
        subtitle="Set realistic SMART targets. Ecotrackify prevents unrealistic timelines and captures progress history."
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                New goal
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Goal title"
                    fullWidth
                    error={Boolean(errors.title)}
                    helperText={errors.title?.message}
                    {...register('title')}
                  />
                  <TextField
                    label="Description"
                    multiline
                    minRows={2}
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                    {...register('description')}
                  />
                  <TextField
                    label="Target value"
                    type="number"
                    inputProps={{ min: 1, max: 10000 }}
                    error={Boolean(errors.targetValue)}
                    helperText={errors.targetValue?.message}
                    {...register('targetValue', { valueAsNumber: true })}
                  />
                  <TextField label="Unit" error={Boolean(errors.unit)} helperText={errors.unit?.message} {...register('unit')} />
                  <TextField
                    label="Baseline value"
                    type="number"
                    inputProps={{ min: 0 }}
                    error={Boolean(errors.baselineValue)}
                    helperText={errors.baselineValue?.message}
                    {...register('baselineValue', { valueAsNumber: true })}
                  />
                  <TextField
                    label="Target date"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={Boolean(errors.targetDate)}
                    helperText={errors.targetDate?.message}
                    {...register('targetDate')}
                  />
                  <TextField label="Cadence" select {...register('cadence')}>
                    {cadences.map((item) => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <LoadingButton type="submit" variant="contained" loading={isSubmitting || createMutation.isLoading}>
                    Create goal
                  </LoadingButton>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Grid container spacing={2}>
            {data?.map((goal) => (
              <Grid item xs={12} key={goal._id}>
                <Card>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography variant="h6">{goal.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Due {dayjs(goal.targetDate).format('MMM D, YYYY')} • Cadence {goal.cadence}
                        </Typography>
                      </Box>
                    <Chip label={goal.status?.replace('_', ' ')} color={goalStatusColor(goal.status)} />
                    </Stack>
                    <Box sx={{ mt: 2 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))}
                        sx={{ height: 12, borderRadius: 999 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {goal.currentValue} / {goal.targetValue} {goal.unit}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {!data?.length && (
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography>No goals yet. Use the form to define your first sustainability objective.</Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default GoalsPage;

import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Chip,
  Divider
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { emissionApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';

const categories = ['transportation', 'energy', 'waste', 'food', 'other'];
const units = ['km', 'miles', 'kwh', 'kg', 'lbs', 'liters', 'gallons', 'items'];

const schema = z.object({
  category: z.string().nonempty('Select a category'),
  subCategory: z.string().optional(),
  quantity: z.number().min(0, 'Quantity cannot be negative').max(1_000_000),
  emissionFactor: z.number().positive('Emission factor must be positive').max(10_000),
  unit: z.string().nonempty('Choose a unit'),
  entryDate: z.string().refine((value) => dayjs(value).isSameOrBefore(dayjs()), {
    message: 'Entry date cannot be in the future'
  }),
  notes: z.string().max(200).optional()
});

const CarbonTrackerPage = () => {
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
      category: 'transportation',
      subCategory: '',
      quantity: 0,
      emissionFactor: 0,
      unit: 'km',
      entryDate: dayjs().format('YYYY-MM-DD'),
      notes: ''
    }
  });

  const { data, isLoading } = useQuery({ queryKey: ['emissions'], queryFn: () => emissionApi.list({ limit: 20 }) });

  const createMutation = useMutation({
    mutationFn: emissionApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['emissions']);
      enqueueSnackbar('Entry logged successfully', { variant: 'success' });
      reset({
        category: 'transportation',
        subCategory: '',
        quantity: 0,
        emissionFactor: 0,
        unit: 'km',
        entryDate: dayjs().format('YYYY-MM-DD'),
        notes: ''
      });
    },
    onError: (error) => {
      enqueueSnackbar(error.response?.data?.message || 'Unable to log entry', { variant: 'error' });
    }
  });

  const onSubmit = (values) => {
    createMutation.mutate({
      ...values,
      quantity: Number(values.quantity),
      emissionFactor: Number(values.emissionFactor)
    });
  };

  const rows = useMemo(() => data?.entries || [], [data]);

  const columns = [
    { field: 'category', headerName: 'Category', flex: 1, minWidth: 150 },
    {
      field: 'calculatedCO2e',
      headerName: 'CO₂e (kg)',
      flex: 1,
      minWidth: 150,
      valueGetter: (params) => params.row.calculatedCO2e?.toFixed(2)
    },
    {
      field: 'entryDate',
      headerName: 'Entry date',
      flex: 1,
      minWidth: 160,
      valueGetter: (params) => dayjs(params.row.entryDate).format('MMM D, YYYY')
    },
    {
      field: 'subCategory',
      headerName: 'Details',
      flex: 1,
      minWidth: 180,
      renderCell: (params) => <Chip label={params.row.subCategory || 'General'} size="small" color="success" />
    }
  ];

  return (
    <Box>
      <PageHeader
        title="Carbon tracker"
        subtitle="Capture transportation, energy, and lifestyle data with safeguards against negative inputs."
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add a footprint entry
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Category"
                    select
                    fullWidth
                    defaultValue="transportation"
                    error={Boolean(errors.category)}
                    helperText={errors.category?.message}
                    {...register('category')}
                  >
                    {categories.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField label="Sub-category" {...register('subCategory')} fullWidth />
                  <TextField
                    label="Quantity"
                    type="number"
                    inputProps={{ min: 0, step: 'any' }}
                    error={Boolean(errors.quantity)}
                    helperText={errors.quantity?.message}
                    {...register('quantity', { valueAsNumber: true })}
                  />
                  <TextField
                    label="Emission factor"
                    type="number"
                    inputProps={{ min: 0, step: 'any' }}
                    error={Boolean(errors.emissionFactor)}
                    helperText={errors.emissionFactor?.message}
                    {...register('emissionFactor', { valueAsNumber: true })}
                  />
                  <TextField
                    label="Unit"
                    select
                    fullWidth
                    error={Boolean(errors.unit)}
                    helperText={errors.unit?.message}
                    {...register('unit')}
                  >
                    {units.map((unit) => (
                      <MenuItem key={unit} value={unit}>
                        {unit}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Entry date"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={Boolean(errors.entryDate)}
                    helperText={errors.entryDate?.message}
                    {...register('entryDate')}
                  />
                  <TextField
                    label="Notes"
                    multiline
                    minRows={2}
                    error={Boolean(errors.notes)}
                    helperText={errors.notes?.message || 'Provide context such as trip purpose or meter source.'}
                    {...register('notes')}
                  />
                  <LoadingButton
                    type="submit"
                    variant="contained"
                    loading={isSubmitting || createMutation.isLoading}
                  >
                    Log entry
                  </LoadingButton>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: 520 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" gutterBottom>
                Recent entries
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <div style={{ flexGrow: 1 }}>
                <DataGrid
                  rows={rows}
                  columns={columns}
                  loading={isLoading}
                  getRowId={(row) => row._id}
                  disableRowSelectionOnClick
                  sx={{ border: 0 }}
                />
              </div>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CarbonTrackerPage;

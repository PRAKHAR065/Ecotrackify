import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Card,
  CardContent,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
  Chip,
  InputAdornment
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import SearchIcon from '@mui/icons-material/Search';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tipApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';

const schema = z.object({
  title: z.string().min(5).max(120),
  body: z.string().min(50, 'Share at least 50 characters').max(1000),
  tags: z.string().optional()
});

const CommunityPage = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isFetching } = useQuery({
    queryKey: ['tips', search],
    queryFn: () => tipApi.list(search ? { search } : undefined)
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: '', body: '', tags: '' }
  });

  const createMutation = useMutation({
    mutationFn: ({ tags, ...payload }) => tipApi.create({
      ...payload,
      tags: tags
        ?.split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 5)
    }),
    onSuccess: () => {
      enqueueSnackbar('Tip shared with the community!', { variant: 'success' });
      queryClient.invalidateQueries(['tips']);
      reset({ title: '', body: '', tags: '' });
    },
    onError: (error) => enqueueSnackbar(error.response?.data?.message || 'Unable to share tip', { variant: 'error' })
  });

  const likeMutation = useMutation({
    mutationFn: tipApi.toggleLike,
    onSuccess: () => queryClient.invalidateQueries(['tips'])
  });

  const onSubmit = (values) => {
    createMutation.mutate(values);
  };

  return (
    <Box>
      <PageHeader
        title="Eco-friendly practices"
        subtitle="Discover and share real-life tactics. We automatically block inappropriate content."
        actions={
          <TextField
            placeholder="Search tips"
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
        }
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Share a proven eco tip
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Title"
                    error={Boolean(errors.title)}
                    helperText={errors.title?.message}
                    {...register('title')}
                  />
                  <TextField
                    label="Your advice"
                    multiline
                    minRows={4}
                    error={Boolean(errors.body)}
                    helperText={errors.body?.message || 'Share actionable steps, resources, or measurable outcomes.'}
                    {...register('body')}
                  />
                  <TextField
                    label="Tags (comma separated)"
                    error={Boolean(errors.tags)}
                    helperText={errors.tags?.message || 'Add up to 5 keywords such as transport, food, energy.'}
                    {...register('tags')}
                  />
                  <LoadingButton
                    type="submit"
                    variant="contained"
                    loading={isSubmitting || createMutation.isLoading}
                  >
                    Publish tip
                  </LoadingButton>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Stack spacing={2}>
            {data?.map((tip) => (
              <Card key={tip._id}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                    <Box>
                      <Typography variant="h6">{tip.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {tip.body}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 1 }}>
                        {(tip.tags || []).map((tag) => (
                          <Chip key={tag} label={tag} color="success" size="small" />
                        ))}
                      </Stack>
                    </Box>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <IconButton
                        color="error"
                        onClick={() => likeMutation.mutate(tip._id)}
                        disabled={likeMutation.isLoading}
                        aria-label="Like tip"
                      >
                        <FavoriteIcon />
                      </IconButton>
                      <Typography variant="body2">{tip.likes?.length || 0}</Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
            {!data?.length && !isFetching && (
              <Card>
                <CardContent>
                  <Typography>No tips found for this search. Try a different keyword.</Typography>
                </CardContent>
              </Card>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CommunityPage;

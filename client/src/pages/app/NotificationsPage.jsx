import React from 'react';
import {
  Box,
  Card,
  CardContent,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from 'notistack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';
import { notificationApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';

dayjs.extend(relativeTime);
const schema = z.object({
  reminders: z.boolean(),
  tipsDigest: z.boolean(),
  quietHoursStart: z.number().min(0).max(23),
  quietHoursEnd: z.number().min(0).max(23)
});

const NotificationsPage = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: notificationApi.list });

  const {
    register,
    handleSubmit,
    setValue,
    control
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { reminders: true, tipsDigest: true, quietHoursStart: 22, quietHoursEnd: 7 }
  });

  const updatePrefs = useMutation({
    mutationFn: notificationApi.updatePrefs,
    onSuccess: (prefs) => {
      enqueueSnackbar('Notification preferences saved', { variant: 'success' });
      setValue('reminders', prefs.reminders);
      setValue('tipsDigest', prefs.tipsDigest);
      setValue('quietHoursStart', prefs.quietHoursStart);
      setValue('quietHoursEnd', prefs.quietHoursEnd);
    },
    onError: () => enqueueSnackbar('Unable to update preferences', { variant: 'error' })
  });

  const markRead = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  });

  const onSubmit = (values) => {
    updatePrefs.mutate(values);
  };

  return (
    <Box>
      <PageHeader
        title="Notifications & reminders"
        subtitle="Customize smart nudges. We respect quiet hours and never spam your inbox."
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Preferences
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Controller
                  name="reminders"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch {...field} checked={field.value} />}
                      label="Goal reminder notifications"
                    />
                  )}
                />
                <Controller
                  name="tipsDigest"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch {...field} checked={field.value} />}
                      label="Weekly eco tip digest"
                    />
                  )}
                />
                <TextField
                  label="Quiet hours start"
                  type="number"
                  inputProps={{ min: 0, max: 23 }}
                  margin="normal"
                  {...register('quietHoursStart', { valueAsNumber: true })}
                />
                <TextField
                  label="Quiet hours end"
                  type="number"
                  inputProps={{ min: 0, max: 23 }}
                  margin="normal"
                  {...register('quietHoursEnd', { valueAsNumber: true })}
                />
                <Button type="submit" variant="contained" sx={{ mt: 2 }}>
                  Save preferences
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent notifications
              </Typography>
              <List>
                {data?.length ? (
                  data.map((notification) => (
                    <ListItem
                      key={notification._id}
                      divider
                      secondaryAction={
                        !notification.isRead && (
                          <Button size="small" onClick={() => markRead.mutate(notification._id)}>
                            Mark read
                          </Button>
                        )
                      }
                    >
                      <ListItemText
                        primary={notification.title}
                        secondary={`${notification.message} · ${dayjs(notification.sentAt).fromNow()}`}
                      />
                    </ListItem>
                  ))
                ) : (
                  <ListItem>
                    <ListItemText primary="No notifications yet." />
                  </ListItem>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NotificationsPage;

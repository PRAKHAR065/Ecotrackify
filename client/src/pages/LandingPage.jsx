import React from 'react';
import { Box, Button, Container, Grid, Typography, Paper, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const highlights = [
  { title: 'Track smarter', subtitle: 'Log transport, energy, waste & more with guided factors.' },
  { title: 'Set focused goals', subtitle: 'Build realistic targets with proactive reminders.' },
  { title: 'Grow together', subtitle: 'Learn from real community tips vetted for quality.' }
];

export const LandingPage = () => (
  <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f0fff4,#e3f2fd)' }}>
    <Container sx={{ py: 10 }}>
      <Grid container spacing={6} alignItems="center">
        <Grid item xs={12} md={6}>
          <Typography variant="overline" color="primary.main" fontWeight={700}>
            Eco-first productivity
          </Typography>
          <Typography variant="h2" fontWeight={800} sx={{ my: 3 }}>
            Understand. Reduce. Celebrate your carbon impact.
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Ecotrackify brings advanced carbon insights, human coaching cues, and business-ready analytics into a single intuitive experience.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button component={RouterLink} to="/auth/register" size="large" variant="contained">
              Create account
            </Button>
            <Button component={RouterLink} to="/auth/login" size="large" variant="outlined">
              I already have an account
            </Button>
          </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={6} sx={{ p: 4, borderRadius: 4 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Why teams choose Ecotrackify
            </Typography>
            <Stack spacing={3}>
              {highlights.map((item) => (
                <Box key={item.title}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.subtitle}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  </Box>
);

export default LandingPage;

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  Typography
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts';
import ForestIcon from '@mui/icons-material/Forest';
import TimelineIcon from '@mui/icons-material/Timeline';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { dashboardApi } from '../../api/index.js';
import { PageHeader } from '../../components/PageHeader.jsx';
import { StatCard } from '../../components/StatCard.jsx';

const COLORS = ['#2e7d32', '#00c853', '#a5d6a7', '#81c784', '#388e3c'];

const DashboardPage = () => {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.overview });

  const pieData = Object.entries(data?.breakdown || {}).map(([key, value]) => ({ name: key, value }));
  const averageProgress =
    data?.goalProgress && data.goalProgress.length
      ? Math.round(
          data.goalProgress.reduce((sum, item) => sum + item.progress, 0) / data.goalProgress.length
        )
      : 0;

  return (
    <Box>
      <PageHeader title="Impact dashboard" subtitle="Monitor your emissions, goals, and inspiration in one glance." />
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <StatCard
              label="Total CO₂e"
              value={`${(data?.totals?.totalCO2e || 0).toFixed(2)} kg`}
              helper="Combined footprint from recent entries"
              icon={<ForestIcon />}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard
              label="Entries logged"
              value={data?.totals?.entries || 0}
              helper="Last 10 activities"
              icon={<TimelineIcon />}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard
              label="Avg goal progress"
              value={`${averageProgress}%`}
              helper="Keep goals above 75% to stay on track"
              icon={<TrendingDownIcon />}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ height: 360 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Emissions by source
                </Typography>
                {pieData.length ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" fill="#1B5E20" label>
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value.toFixed(2)} kg CO₂e`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography color="text.secondary">Add entries to see your breakdown.</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ height: 360 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Goal momentum
                </Typography>
                {data?.goalProgress?.length ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={data.goalProgress}>
                      <Line type="monotone" dataKey="progress" stroke="#1B5E20" strokeWidth={3} />
                      <Tooltip formatter={(value) => `${value}%`} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography color="text.secondary">
                    Create a sustainability goal to visualize your progress.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent entries
                </Typography>
                <List>
                  {data?.recentEntries?.length ? (
                    data.recentEntries.map((entry) => (
                      <ListItem key={entry._id} divider>
                        <ListItemText
                          primary={`${entry.category} • ${(entry.calculatedCO2e || 0).toFixed(2)} kg CO₂e`}
                          secondary={new Date(entry.entryDate).toLocaleDateString()}
                        />
                        <Chip label={entry.subCategory || 'General'} size="small" color="success" />
                      </ListItem>
                    ))
                  ) : (
                    <ListItem>
                      <ListItemText primary="No entries yet." />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Featured community tips
                </Typography>
                <List>
                  {data?.featuredTips?.length ? (
                    data.featuredTips.map((tip) => (
                      <ListItem key={tip._id} divider>
                        <ListItemText primary={tip.title} secondary={tip.body} />
                      </ListItem>
                    ))
                  ) : (
                    <ListItem>
                      <ListItemText primary="Share your first tip to inspire others." />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default DashboardPage;

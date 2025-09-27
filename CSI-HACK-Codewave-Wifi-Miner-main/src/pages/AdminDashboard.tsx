import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  Activity, 
  DollarSign, 
  Wifi, 
  Settings, 
  LogOut,
  TrendingUp,
  Eye,
  CheckCircle,
  Clock,
  Gauge
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard: React.FC = () => {
  const { adminLogout } = useAdminAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSessions: 0,
    totalAdViews: 0,
    totalTasks: 0,
    totalRevenue: 0,
    bandwidthUsed: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [earningsData, setEarningsData] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load earnings summary
      const { data: earnings } = await supabase
        .from('earnings_summary')
        .select('*')
        .order('date', { ascending: false })
        .limit(1);

      if (earnings?.[0]) {
        setStats({
          totalUsers: earnings[0].total_users || 0,
          totalSessions: earnings[0].total_sessions || 0,
          totalAdViews: earnings[0].total_ad_views || 0,
          totalTasks: earnings[0].total_tasks_completed || 0,
          totalRevenue: earnings[0].total_revenue || 0,
          bandwidthUsed: earnings[0].bandwidth_used_gb || 0
        });
      }

      // Load recent activities
      const { data: activities } = await supabase
        .from('user_activities')
        .select('*')
        .order('completed_at', { ascending: false })
        .limit(10);

      setRecentActivities(activities || []);

      // Load active sessions
      const { data: sessions } = await supabase
        .from('user_sessions')
        .select('*')
        .is('disconnected_at', null)
        .order('connected_at', { ascending: false });

      setActiveSessions(sessions || []);

      // Load admin settings
      const { data: adminSettings } = await supabase
        .from('admin_settings')
        .select('*');

      const settingsObj = {};
      adminSettings?.forEach(setting => {
        settingsObj[setting.setting_key] = setting.setting_value;
      });
      setSettings(settingsObj);

      // Load earnings trend (last 7 days)
      const { data: earningsTrend } = await supabase
        .from('earnings_summary')
        .select('date, total_revenue')
        .order('date', { ascending: false })
        .limit(7);

      setEarningsData((earningsTrend?.reverse() || []).map(item => ({
        ...item,
        total_revenue: Number(item.total_revenue) || 0
      })));

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    }
  };

  const updateSetting = async (key: string, value: string) => {
    try {
      const { error } = await supabase
        .from('admin_settings')
        .update({ setting_value: value, updated_at: new Date().toISOString() })
        .eq('setting_key', key);

      if (error) throw error;

      setSettings(prev => ({ ...prev, [key]: value }));
      toast({
        title: "Settings Updated",
        description: `${key} has been updated successfully`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    adminLogout();
    toast({
      title: "Logged Out",
      description: "You have been logged out from admin panel",
    });
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();
  const formatTime = (dateString: string) => new Date(dateString).toLocaleTimeString();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">WiFi Miner Admin Dashboard</h1>
          <Button onClick={handleLogout} variant="outline" className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Connected today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeSessions.length}</div>
              <p className="text-xs text-muted-foreground">Currently online</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Today's earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bandwidth Used</CardTitle>
              <Wifi className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.bandwidthUsed} GB</div>
              <p className="text-xs text-muted-foreground">Today's usage</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Active Users</TabsTrigger>
            <TabsTrigger value="activities">Recent Activities</TabsTrigger>
            <TabsTrigger value="settings">Bandwidth Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Revenue Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={earningsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Revenue']} />
                      <Line type="monotone" dataKey="total_revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Activity Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Activity Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-blue-500" />
                      <span>Ad Views</span>
                    </div>
                    <Badge variant="secondary">{stats.totalAdViews}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Tasks Completed</span>
                    </div>
                    <Badge variant="secondary">{stats.totalTasks}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-orange-500" />
                      <span>Total Sessions</span>
                    </div>
                    <Badge variant="secondary">{stats.totalSessions}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Active WiFi Users</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Connected At</TableHead>
                      <TableHead>Data Used (MB)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeSessions.map((session) => (
                      <TableRow key={session.id}>
                        <TableCell className="font-mono text-sm">{session.user_id?.slice(0, 8)}...</TableCell>
                        <TableCell>{session.device_name || 'Unknown Device'}</TableCell>
                        <TableCell>{session.ip_address || 'N/A'}</TableCell>
                        <TableCell>{formatTime(session.connected_at)}</TableCell>
                        <TableCell>{session.data_used_mb || 0}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activities">
            <Card>
              <CardHeader>
                <CardTitle>Recent User Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Activity Type</TableHead>
                      <TableHead>Credits Earned</TableHead>
                      <TableHead>Revenue Generated</TableHead>
                      <TableHead>Completed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentActivities.map((activity) => (
                      <TableRow key={activity.id}>
                        <TableCell className="font-mono text-sm">{activity.user_id?.slice(0, 8)}...</TableCell>
                        <TableCell>
                          <Badge variant={activity.activity_type === 'ad_view' ? 'default' : 'secondary'}>
                            {activity.activity_type}
                          </Badge>
                        </TableCell>
                        <TableCell>{activity.credits_earned || 0}</TableCell>
                        <TableCell>{formatCurrency(activity.revenue_generated || 0)}</TableCell>
                        <TableCell>{formatTime(activity.completed_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Bandwidth & Revenue Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="maxBandwidth">Max Bandwidth Per User (Mbps)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="maxBandwidth"
                        type="number"
                        value={settings.max_bandwidth_per_user || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, max_bandwidth_per_user: e.target.value }))}
                      />
                      <Button onClick={() => updateSetting('max_bandwidth_per_user', settings.max_bandwidth_per_user)}>
                        Update
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dailyLimit">Daily Bandwidth Limit (GB)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="dailyLimit"
                        type="number"
                        value={settings.daily_bandwidth_limit || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, daily_bandwidth_limit: e.target.value }))}
                      />
                      <Button onClick={() => updateSetting('daily_bandwidth_limit', settings.daily_bandwidth_limit)}>
                        Update
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adRevenue">Revenue Per Ad View ($)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="adRevenue"
                        type="number"
                        step="0.01"
                        value={settings.ad_revenue_per_view || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, ad_revenue_per_view: e.target.value }))}
                      />
                      <Button onClick={() => updateSetting('ad_revenue_per_view', settings.ad_revenue_per_view)}>
                        Update
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taskMultiplier">Task Revenue Multiplier</Label>
                    <div className="flex gap-2">
                      <Input
                        id="taskMultiplier"
                        type="number"
                        step="0.01"
                        value={settings.task_revenue_multiplier || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, task_revenue_multiplier: e.target.value }))}
                      />
                      <Button onClick={() => updateSetting('task_revenue_multiplier', settings.task_revenue_multiplier)}>
                        Update
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Gauge className="h-4 w-4" />
                    Current Usage Status
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Current Usage</div>
                        <div className="text-xl font-bold">{stats.bandwidthUsed} GB</div>
                        <div className="text-xs text-muted-foreground">
                          of {settings.daily_bandwidth_limit || 1000} GB daily limit
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Active Users</div>
                        <div className="text-xl font-bold">{activeSessions.length}</div>
                        <div className="text-xs text-muted-foreground">connected now</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Avg. Per User</div>
                        <div className="text-xl font-bold">
                          {activeSessions.length > 0 ? (stats.bandwidthUsed / activeSessions.length).toFixed(1) : 0} GB
                        </div>
                        <div className="text-xs text-muted-foreground">bandwidth usage</div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
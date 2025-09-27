import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Eye, 
  CheckCircle, 
  DollarSign, 
  TrendingUp, 
  Wifi,
  Download
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { Button } from '@/components/ui/button';

const OwnerDashboard = () => {
  // Mock data for charts
  const revenueData = [
    { name: 'Ads', value: 4500, color: 'hsl(var(--primary))' },
    { name: 'Bandwidth', value: 2800, color: 'hsl(var(--success))' },
    { name: 'Tasks', value: 1900, color: 'hsl(var(--accent))' },
  ];

  const earningsHistory = [
    { date: '01/10', ads: 150, bandwidth: 90, tasks: 65 },
    { date: '01/11', ads: 180, bandwidth: 95, tasks: 70 },
    { date: '01/12', ads: 165, bandwidth: 110, tasks: 80 },
    { date: '01/13', ads: 200, bandwidth: 85, tasks: 75 },
    { date: '01/14', ads: 220, bandwidth: 120, tasks: 90 },
    { date: '01/15', ads: 190, bandwidth: 100, tasks: 85 },
    { date: '01/16', ads: 240, bandwidth: 130, tasks: 95 },
  ];

  const payoutHistory = [
    { id: '1', source: 'Ad Revenue', amount: 125.50, date: '2024-01-15' },
    { id: '2', source: 'Bandwidth Sharing', amount: 89.25, date: '2024-01-14' },
    { id: '3', source: 'Microtask Commission', amount: 67.80, date: '2024-01-13' },
    { id: '4', source: 'Ad Revenue', amount: 143.75, date: '2024-01-12' },
    { id: '5', source: 'Bandwidth Sharing', amount: 95.40, date: '2024-01-11' },
  ];

  const totalRevenue = revenueData.reduce((sum, item) => sum + item.value, 0);

  const exportEarnings = () => {
    // Mock CSV generation
    const csvContent = [
      'Date,Source,Amount',
      ...payoutHistory.map(p => `${p.date},${p.source},${p.amount}`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wifi_miner_earnings.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">
            WiFi Owner Dashboard
          </h1>
          <p className="text-muted-foreground">Monitor your WiFi monetization performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="p-6 gradient-primary text-white shadow-glow">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8" />
              <Badge variant="secondary" className="bg-white/20 text-white border-white/20">
                Today
              </Badge>
            </div>
            <div className="text-2xl font-bold mb-1">247</div>
            <p className="text-white/80 text-sm">Users Connected</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Eye className="w-8 h-8 text-accent" />
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <div className="text-2xl font-bold mb-1">1,542</div>
            <p className="text-muted-foreground text-sm">Ad Impressions</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8 text-success" />
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <div className="text-2xl font-bold mb-1">89</div>
            <p className="text-muted-foreground text-sm">Tasks Completed</p>
          </Card>

          <Card className="p-6 gradient-success text-white">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8" />
              <Wifi className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold mb-1">${totalRevenue.toFixed(2)}</div>
            <p className="text-white/80 text-sm">Total Revenue</p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          {/* Revenue Sources */}
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Revenue Sources
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenueData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {revenueData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-4 mt-4">
              {revenueData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}: ${item.value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Earnings Trend */}
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              Earnings Trend (7 Days)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={earningsHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="ads" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="Ads"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bandwidth" 
                    stroke="hsl(var(--success))" 
                    strokeWidth={2}
                    name="Bandwidth"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="tasks" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={2}
                    name="Tasks"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Payout History */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-success" />
              Payout History
            </h3>
            <Button 
              onClick={exportEarnings}
              variant="outline" 
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </div>
          
          <div className="space-y-3">
            {payoutHistory.map((payout) => (
              <div 
                key={payout.id}
                className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-smooth"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-success/10">
                    <DollarSign className="w-4 h-4 text-success" />
                  </div>
                  <div>
                    <p className="font-medium">{payout.source}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(payout.date).toLocaleDateString('en-US', {
                        month: '2-digit',
                        day: '2-digit',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="font-semibold text-success">
                  +${payout.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default OwnerDashboard;
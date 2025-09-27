import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Activity, TrendingUp, Wifi } from 'lucide-react';

interface LiveActivity {
  id: string;
  user: string;
  action: 'joined' | 'earned' | 'redeemed';
  amount?: number;
  timestamp: Date;
  location: string;
}

const RealTimeActivity = () => {
  const [activities, setActivities] = useState<LiveActivity[]>([]);
  const [stats, setStats] = useState({
    activeUsers: 0,
    totalEarned: 0,
    creditsPerMinute: 0
  });

  useEffect(() => {
    // Simulate real-time activity feed
    const generateActivity = () => {
      const users = ['Alex', 'Sarah', 'Mike', 'Emma', 'John', 'Lisa', 'David', 'Anna'];
      const locations = ['Coffee Shop', 'Airport', 'Mall', 'Library', 'Hotel', 'Restaurant'];
      const actions: LiveActivity['action'][] = ['joined', 'earned', 'redeemed'];
      
      const newActivity: LiveActivity = {
        id: Math.random().toString(),
        user: users[Math.floor(Math.random() * users.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        amount: Math.floor(Math.random() * 100) + 10,
        timestamp: new Date(),
        location: locations[Math.floor(Math.random() * locations.length)]
      };

      setActivities(prev => [newActivity, ...prev.slice(0, 9)]);
      
      // Update stats
      setStats(prev => ({
        activeUsers: Math.floor(Math.random() * 50) + 20,
        totalEarned: prev.totalEarned + (newActivity.action === 'earned' ? newActivity.amount || 0 : 0),
        creditsPerMinute: Math.floor(Math.random() * 500) + 200
      }));
    };

    const interval = setInterval(generateActivity, 2000);
    
    // Generate initial activities
    for (let i = 0; i < 5; i++) {
      setTimeout(generateActivity, i * 400);
    }

    return () => clearInterval(interval);
  }, []);

  const getActivityIcon = (action: LiveActivity['action']) => {
    switch (action) {
      case 'joined': return <Wifi className="w-4 h-4 text-primary" />;
      case 'earned': return <TrendingUp className="w-4 h-4 text-success" />;
      case 'redeemed': return <Activity className="w-4 h-4 text-accent" />;
    }
  };

  const getActivityText = (activity: LiveActivity) => {
    switch (activity.action) {
      case 'joined': return `${activity.user} joined WiFi at ${activity.location}`;
      case 'earned': return `${activity.user} earned ${activity.amount} credits`;
      case 'redeemed': return `${activity.user} redeemed a reward`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.activeUsers}</p>
              <p className="text-sm text-muted-foreground">Active Users</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalEarned.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Earned</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded-lg">
              <Activity className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.creditsPerMinute}</p>
              <p className="text-sm text-muted-foreground">Credits/min</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Live Activity Feed */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <h3 className="font-semibold">Live Activity Feed</h3>
        </div>
        
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {activities.map((activity) => (
            <div 
              key={activity.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 animate-fade-in"
            >
              {getActivityIcon(activity.action)}
              <div className="flex-1">
                <p className="text-sm">{getActivityText(activity)}</p>
                <p className="text-xs text-muted-foreground">
                  {activity.timestamp.toLocaleTimeString()}
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                {activity.location}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default RealTimeActivity;
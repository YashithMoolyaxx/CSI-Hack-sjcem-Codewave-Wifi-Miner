import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Coins, 
  TrendingUp, 
  Users, 
  Activity, 
  Gift,
  History,
  Wifi
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import RealTimeActivity from '@/components/RealTimeActivity';
import Leaderboard from '@/components/Leaderboard';
import AchievementSystem from '@/components/AchievementSystem';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import VoiceAssistant from '@/components/VoiceAssistant';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leaderboard' | 'achievements' | 'activity'>('dashboard');

  // Mock transaction data
  const transactions = [
    { id: '1', type: 'ad', amount: 50, date: '2024-01-15', description: 'Video Ad Watched' },
    { id: '2', type: 'task', amount: 75, date: '2024-01-14', description: 'Survey Completed' },
    { id: '3', type: 'bandwidth', amount: 25, date: '2024-01-14', description: 'Bandwidth Shared' },
    { id: '4', type: 'reward', amount: -200, date: '2024-01-13', description: 'Gift Card Redeemed' },
    { id: '5', type: 'ad', amount: 50, date: '2024-01-13', description: 'Banner Ad Viewed' },
  ];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'ad':
        return <Wifi className="w-4 h-4" />;
      case 'task':
        return <TrendingUp className="w-4 h-4" />;
      case 'bandwidth':
        return <TrendingUp className="w-4 h-4" />;
      case 'reward':
        return <Gift className="w-4 h-4" />;
      default:
        return <Coins className="w-4 h-4" />;
    }
  };

  const getTransactionColor = (type: string, amount: number) => {
    if (amount < 0) return 'text-destructive';
    switch (type) {
      case 'ad':
        return 'text-primary';
      case 'task':
        return 'text-accent';
      case 'bandwidth':
        return 'text-success';
      default:
        return 'text-foreground';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-muted-foreground">Manage your WiFi earnings and rewards</p>
        </div>

      {/* Enhanced Navigation */}
      <div className="border-b border-border mb-6">
        <div className="flex gap-1">
          {[
            { key: 'dashboard', label: 'Dashboard', icon: Activity },
            { key: 'activity', label: 'Live Activity', icon: Users },
            { key: 'leaderboard', label: 'Leaderboard', icon: TrendingUp },
            { key: 'achievements', label: 'Achievements', icon: Gift }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                activeTab === key
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Voice Assistant */}
          <VoiceAssistant />
          
          {/* Credits Overview */}
          <Card className="p-6 bg-gradient-to-r from-primary/10 to-accent/10" data-credits>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-full mb-4 shadow-glow">
                <Coins className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gradient mb-2">
                {user?.credits?.toLocaleString() || '0'}
              </h2>
              <p className="text-muted-foreground mb-4">Available Credits</p>
              
              {/* Progress to next milestone */}
              <div className="max-w-sm mx-auto">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Progress to next milestone</span>
                  <span>1,500 credits</span>
                </div>
                <Progress 
                  value={((user?.credits || 0) % 500) / 5} 
                  className="h-2"
                />
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer"
                  onClick={() => navigate('/earn')}>
              <Activity className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Earn More</h3>
              <p className="text-sm text-muted-foreground mb-4">Watch ads, complete tasks, or share bandwidth</p>
              <Button className="w-full gradient-primary">Start Earning</Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer"
                  onClick={() => navigate('/rewards')}>
              <Gift className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Redeem Rewards</h3>
              <p className="text-sm text-muted-foreground mb-4">Browse available rewards</p>
              <Button className="w-full gradient-primary">Browse Rewards</Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer"
                  onClick={() => setActiveTab('leaderboard')}>
              <TrendingUp className="w-12 h-12 text-success mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Leaderboard</h3>
              <p className="text-sm text-muted-foreground mb-4">See your ranking</p>
              <Button className="w-full gradient-success">View Rankings</Button>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-accent" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div 
                  key={transaction.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-smooth"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full bg-background ${getTransactionColor(transaction.type, transaction.amount)}`}>
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(transaction.date)}
                      </p>
                    </div>
                  </div>
                  <div className={`font-semibold ${getTransactionColor(transaction.type, transaction.amount)}`}>
                    {transaction.amount > 0 ? '+' : ''}{transaction.amount} credits
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'activity' && <RealTimeActivity />}
      {activeTab === 'leaderboard' && <Leaderboard />}
      {activeTab === 'achievements' && <AchievementSystem />}

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
      </div>
    </div>
  );
};

export default UserDashboard;
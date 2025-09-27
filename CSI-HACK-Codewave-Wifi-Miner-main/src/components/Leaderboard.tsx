import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Trophy, Medal, Award, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface LeaderboardUser {
  id: string;
  name: string;
  credits: number;
  rank: number;
  streak: number;
  achievements: string[];
  avatar: string;
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    // Generate mock leaderboard data
    const generateLeaderboard = () => {
      const names = ['Alex Chen', 'Sarah Wilson', 'Mike Rodriguez', 'Emma Thompson', 'John Smith', 'Lisa Zhang', 'David Brown', 'Anna Martinez'];
      const achievements = ['🔥 Hot Streak', '🎯 Perfect Score', '⚡ Speed Demon', '🏆 Top Performer', '💎 VIP Member'];
      
      const mockUsers: LeaderboardUser[] = names.map((name, index) => ({
        id: (index + 1).toString(),
        name,
        credits: Math.floor(Math.random() * 5000) + 1000 - (index * 200),
        rank: index + 1,
        streak: Math.floor(Math.random() * 15) + 1,
        achievements: achievements.slice(0, Math.floor(Math.random() * 3) + 1),
        avatar: name.split(' ').map(n => n[0]).join('')
      }));

      // Add current user if not already in list
      if (user && !mockUsers.find(u => u.name === user.name)) {
        mockUsers.push({
          id: user.id,
          name: user.name,
          credits: user.credits,
          rank: mockUsers.length + 1,
          streak: 3,
          achievements: ['🆕 New Player'],
          avatar: user.name.split(' ').map(n => n[0]).join('')
        });
      }

      // Sort by credits and update ranks
      mockUsers.sort((a, b) => b.credits - a.credits);
      mockUsers.forEach((user, index) => {
        user.rank = index + 1;
      });

      setLeaderboard(mockUsers);
    };

    generateLeaderboard();
  }, [user, timeframe]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const currentUser = leaderboard.find(u => u.id === user?.id);

  return (
    <div className="space-y-6">
      {/* Timeframe Selection */}
      <div className="flex gap-2">
        {(['daily', 'weekly', 'monthly'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setTimeframe(period)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              timeframe === period 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </button>
        ))}
      </div>

      {/* Current User Highlight */}
      {currentUser && (
        <Card className="p-4 border-primary/20 bg-primary/5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {getRankIcon(currentUser.rank)}
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {currentUser.avatar}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <p className="font-semibold">{currentUser.name} (You)</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{currentUser.credits.toLocaleString()} credits</span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  {currentUser.streak} day streak
                </span>
              </div>
            </div>
            <Badge variant="outline">Rank #{currentUser.rank}</Badge>
          </div>
        </Card>
      )}

      {/* Leaderboard */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Top Performers
        </h3>
        
        <div className="space-y-4">
          {leaderboard.slice(0, 10).map((user, index) => (
            <div 
              key={user.id}
              className={`flex items-center gap-4 p-4 rounded-lg transition-all hover:bg-muted/50 ${
                user.id === currentUser?.id ? 'bg-primary/5 border border-primary/20' : 'bg-background'
              }`}
            >
              <div className="flex items-center gap-3 w-16">
                {getRankIcon(user.rank)}
                <Avatar className="w-8 h-8">
                  <AvatarFallback className={`text-xs ${
                    index === 0 ? 'bg-yellow-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-amber-600 text-white' : 
                    'bg-muted'
                  }`}>
                    {user.avatar}
                  </AvatarFallback>
                </Avatar>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{user.name}</p>
                  {user.id === currentUser?.id && (
                    <Badge variant="outline" className="text-xs">You</Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{user.credits.toLocaleString()} credits</span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    {user.streak} days
                  </span>
                </div>
                
                {/* Achievements */}
                <div className="flex gap-1 mt-2">
                  {user.achievements.slice(0, 2).map((achievement, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {achievement}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-lg font-bold text-primary">
                  {user.credits.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">credits</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Leaderboard;
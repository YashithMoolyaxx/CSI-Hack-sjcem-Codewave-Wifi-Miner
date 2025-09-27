import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Target, Zap, Users, Star, Award } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'react-toastify';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  rewardCredits: number;
  category: 'earning' | 'social' | 'streak' | 'special';
}

const AchievementSystem = () => {
  const { user, updateCredits } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    // Initialize achievements based on user progress
    const initAchievements = () => {
      const userCredits = user?.credits || 0;
      
      const allAchievements: Achievement[] = [
        {
          id: '1',
          title: 'First Steps',
          description: 'Earn your first 50 credits',
          icon: <Star className="w-5 h-5" />,
          progress: Math.min(userCredits, 50),
          maxProgress: 50,
          unlocked: userCredits >= 50,
          rewardCredits: 25,
          category: 'earning'
        },
        {
          id: '2', 
          title: 'Credit Collector',
          description: 'Accumulate 500 total credits',
          icon: <Trophy className="w-5 h-5" />,
          progress: Math.min(userCredits, 500),
          maxProgress: 500,
          unlocked: userCredits >= 500,
          rewardCredits: 100,
          category: 'earning'
        },
        {
          id: '3',
          title: 'Power User',
          description: 'Reach 1000 credits milestone',
          icon: <Zap className="w-5 h-5" />,
          progress: Math.min(userCredits, 1000),
          maxProgress: 1000,
          unlocked: userCredits >= 1000,
          rewardCredits: 200,
          category: 'earning'
        },
        {
          id: '4',
          title: 'CAPTCHA Master',
          description: 'Complete 10 image classification tasks',
          icon: <Target className="w-5 h-5" />,
          progress: Math.floor(Math.random() * 12),
          maxProgress: 10,
          unlocked: Math.random() > 0.5,
          rewardCredits: 150,
          category: 'special'
        },
        {
          id: '5',
          title: 'Ad Watcher',
          description: 'Watch 25 advertisements',
          icon: <Award className="w-5 h-5" />,
          progress: Math.floor(Math.random() * 30),
          maxProgress: 25,
          unlocked: Math.random() > 0.3,
          rewardCredits: 125,
          category: 'special'
        },
        {
          id: '6',
          title: 'Social Butterfly',
          description: 'Refer 3 friends to WiFi Miner',
          icon: <Users className="w-5 h-5" />,
          progress: Math.floor(Math.random() * 4),
          maxProgress: 3,
          unlocked: Math.random() > 0.7,
          rewardCredits: 300,
          category: 'social'
        }
      ];

      setAchievements(allAchievements);
    };

    initAchievements();
  }, [user]);

  const claimAchievement = (achievement: Achievement) => {
    if (!achievement.unlocked) return;

    // Update user credits
    updateCredits((user?.credits || 0) + achievement.rewardCredits);
    
    // Mark achievement as claimed
    setAchievements(prev => prev.map(a => 
      a.id === achievement.id 
        ? { ...a, unlocked: false, progress: a.maxProgress } 
        : a
    ));

    toast.success(`🎉 Achievement unlocked! +${achievement.rewardCredits} credits earned!`, {
      position: "top-right",
      autoClose: 4000,
    });
  };

  const getCategoryIcon = (category: Achievement['category']) => {
    switch (category) {
      case 'earning': return '💰';
      case 'social': return '👥';
      case 'streak': return '🔥';
      case 'special': return '⭐';
    }
  };

  const getCategoryColor = (category: Achievement['category']) => {
    switch (category) {
      case 'earning': return 'text-yellow-600 bg-yellow-100';
      case 'social': return 'text-blue-600 bg-blue-100';
      case 'streak': return 'text-red-600 bg-red-100';
      case 'special': return 'text-purple-600 bg-purple-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Achievements</h2>
        <p className="text-muted-foreground">
          Complete challenges to unlock rewards and boost your earnings
        </p>
      </div>

      <div className="grid gap-4">
        {achievements.map((achievement) => (
          <Card 
            key={achievement.id} 
            className={`p-6 transition-all hover:shadow-card ${
              achievement.unlocked ? 'border-primary/50 bg-primary/5' : ''
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${
                achievement.unlocked ? 'bg-primary text-primary-foreground' : 'bg-muted'
              }`}>
                {achievement.icon}
              </div>
              
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{achievement.title}</h3>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getCategoryColor(achievement.category)}`}
                      >
                        {getCategoryIcon(achievement.category)} {achievement.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {achievement.description}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-primary">
                      +{achievement.rewardCredits} credits
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{achievement.progress}/{achievement.maxProgress}</span>
                  </div>
                  <Progress 
                    value={(achievement.progress / achievement.maxProgress) * 100} 
                    className="h-2"
                  />
                </div>
                
                {achievement.unlocked && (
                  <button
                    onClick={() => claimAchievement(achievement)}
                    className="w-full py-2 px-4 bg-gradient-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
                  >
                    🎉 Claim Reward
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Achievement Summary */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-accent/10">
        <div className="text-center">
          <Trophy className="w-12 h-12 text-primary mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Achievement Progress</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <p className="text-2xl font-bold text-primary">
                {achievements.filter(a => a.progress >= a.maxProgress).length}
              </p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent">
                {achievements.reduce((sum, a) => sum + (a.progress >= a.maxProgress ? a.rewardCredits : 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Credits Earned</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AchievementSystem;
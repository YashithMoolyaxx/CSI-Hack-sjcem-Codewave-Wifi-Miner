import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Gift, 
  CreditCard, 
  Coffee, 
  ShoppingBag, 
  Gamepad2,
  Star,
  AlertCircle 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'react-toastify';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Reward {
  id: string;
  name: string;
  description: string;
  creditsRequired: number;
  stock: number;
  category: 'gift_card' | 'coffee' | 'shopping' | 'gaming' | 'premium';
  icon: any;
}

const RewardsRedemption = () => {
  const { user, updateCredits } = useAuth();
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Map backend icon string to actual Lucide icon components
  const iconMap: Record<string, any> = {
    Gift,
    CreditCard,
    Coffee,
    ShoppingBag,
    Gamepad2,
    Star,
  };

  useEffect(() => {
    const loadRewards = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetch('/api/rewards/list');
        if (!res.ok) throw new Error('Failed to load rewards');
        const data = await res.json();
        const normalized: Reward[] = (data || []).map((r: any) => ({
          ...r,
          icon: iconMap[r.icon] || Gift,
        }));
        setRewards(normalized);
      } catch (e: any) {
        console.error(e);
        setLoadError(e.message || 'Failed to load rewards');
        toast.error('Failed to load rewards');
      } finally {
        setIsLoading(false);
      }
    };
    loadRewards();
  }, []);

  const handleRedeemClick = (reward: Reward) => {
    if (!user) return;
    
    if (user.credits < reward.creditsRequired) {
      toast.error('Insufficient credits for this reward!', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (reward.stock === 0) {
      toast.error('This reward is currently out of stock!', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    setSelectedReward(reward);
  };

  const confirmRedemption = async () => {
    if (!selectedReward || !user) return;
    
    setIsRedeeming(true);
    
    try {
      const res = await fetch('/api/rewards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reward_id: selectedReward.id,
          user_id: user.id,
          current_credits: user.credits,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Redemption failed');
      }
      const data = await res.json();

      // Update user credits from backend response
      updateCredits(data.new_credits ?? (user.credits - selectedReward.creditsRequired));

      // Reflect stock change locally
      setRewards(prev => prev.map(r => r.id === selectedReward.id ? { ...r, stock: Math.max(0, (r.stock || 0) - 1) } : r));

      toast.success(`Successfully redeemed ${selectedReward.name}!`, {
        position: "top-right",
        autoClose: 4000,
      });
      setSelectedReward(null);
    } catch (error) {
      toast.error('Redemption failed. Please try again.', {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'gift_card':
        return 'bg-primary/10 text-primary';
      case 'coffee':
        return 'bg-amber-500/10 text-amber-600';
      case 'shopping':
        return 'bg-green-500/10 text-green-600';
      case 'gaming':
        return 'bg-purple-500/10 text-purple-600';
      case 'premium':
        return 'bg-pink-500/10 text-pink-600';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'gift_card':
        return 'Gift Card';
      case 'coffee':
        return 'Food & Drink';
      case 'shopping':
        return 'Shopping';
      case 'gaming':
        return 'Gaming';
      case 'premium':
        return 'Premium';
      default:
        return category;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gradient mb-2">Rewards Catalog</h1>
          <p className="text-muted-foreground mb-4">
            Redeem your credits for amazing rewards
          </p>
          <Card className="inline-block p-4 gradient-primary text-white shadow-glow">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              <span className="font-semibold">Your Credits: {user?.credits?.toLocaleString()}</span>
            </div>
          </Card>
        </div>

        {/* Rewards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && (
            <Card className="p-6">Loading rewards...</Card>
          )}
          {loadError && !isLoading && (
            <Card className="p-6 text-red-600">{loadError}</Card>
          )}
          {rewards.map((reward) => {
            const Icon = reward.icon;
            const canAfford = user ? user.credits >= reward.creditsRequired : false;
            const isOutOfStock = reward.stock === 0;
            
            return (
              <Card 
                key={reward.id} 
                className={`p-6 transition-smooth hover:shadow-card ${
                  !canAfford || isOutOfStock ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <Badge className={getCategoryColor(reward.category)}>
                    {getCategoryLabel(reward.category)}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-semibold mb-2">{reward.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="font-semibold text-primary">
                    {reward.creditsRequired.toLocaleString()} Credits
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Stock: {reward.stock}
                  </div>
                </div>

                {isOutOfStock ? (
                  <Button disabled className="w-full" variant="outline">
                    Out of Stock
                  </Button>
                ) : !canAfford ? (
                  <Button disabled className="w-full" variant="outline">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Insufficient Credits
                  </Button>
                ) : (
                  <Button 
                    onClick={() => handleRedeemClick(reward)}
                    className="w-full gradient-success"
                  >
                    Redeem Now
                  </Button>
                )}
              </Card>
            );
          })}
        </div>

        {/* Confirmation Dialog */}
        <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Redemption</DialogTitle>
              <DialogDescription>
                Are you sure you want to redeem this reward?
              </DialogDescription>
            </DialogHeader>
            
            {selectedReward && (
              <div className="py-4">
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  {(() => { const Icon = selectedReward.icon; return <Icon className="w-8 h-8 text-primary" />; })()}
                  <div>
                    <h4 className="font-semibold">{selectedReward.name}</h4>
                    <p className="text-sm text-muted-foreground">{selectedReward.description}</p>
                    <p className="text-primary font-semibold">
                      {selectedReward.creditsRequired.toLocaleString()} Credits
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-amber-500/10 text-amber-700 rounded-lg text-sm">
                  <strong>Note:</strong> This action cannot be undone. Credits will be deducted immediately.
                </div>
              </div>
            )}

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setSelectedReward(null)}
                disabled={isRedeeming}
              >
                Cancel
              </Button>
              <Button 
                onClick={confirmRedemption}
                className="gradient-success"
                disabled={isRedeeming}
              >
                {isRedeeming ? 'Redeeming...' : 'Confirm Redemption'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default RewardsRedemption;
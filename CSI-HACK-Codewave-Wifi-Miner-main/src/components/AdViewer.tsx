import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, X, ExternalLink } from 'lucide-react';

interface AdViewerProps {
  onComplete: (earned: number) => void;
  onCancel: () => void;
}

const AdViewer = ({ onComplete, onCancel }: AdViewerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showReward, setShowReward] = useState(false);
  
  const AD_DURATION = 15; // 15 seconds
  
  const dummyAds = [
    {
      title: "CoffeeShop Premium",
      description: "Get 20% off your next coffee order with our premium blend subscription",
      imageUrl: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&h=300&fit=crop",
      url: "https://example-coffee.com",
      brand: "CoffeeShop"
    },
    {
      title: "TechGear Sale", 
      description: "Upgrade your setup with 30% off all gaming peripherals this week",
      imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=300&fit=crop",
      url: "https://example-tech.com",
      brand: "TechGear"
    },
    {
      title: "FitLife Gym",
      description: "Join now and get your first month free plus personal training session",
      imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop", 
      url: "https://example-fitness.com",
      brand: "FitLife"
    }
  ];

  const [currentAd] = useState(dummyAds[Math.floor(Math.random() * dummyAds.length)]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / AD_DURATION);
          if (newProgress >= 100) {
            setIsPlaying(false);
            setShowReward(true);
            return 100;
          }
          return newProgress;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isPlaying, progress]);

  const startAd = () => {
    setIsPlaying(true);
    setProgress(0);
  };

  const completeAd = () => {
    onComplete(50); // 50 credits for watching ad
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl p-6 relative">
        <Button
          onClick={onCancel}
          variant="ghost"
          size="sm"
          className="absolute top-4 right-4 z-10"
        >
          <X className="w-4 h-4" />
        </Button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Watch Advertisement</h3>
          <p className="text-sm text-muted-foreground">
            Watch this short ad to earn 50 credits
          </p>
        </div>

        <div className="space-y-4">
          {/* Ad Content */}
          <div className="relative rounded-lg overflow-hidden bg-muted">
            <img 
              src={currentAd.imageUrl}
              alt={currentAd.title}
              className="w-full h-64 object-cover"
            />
            
            {!isPlaying && progress === 0 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Button onClick={startAd} size="lg" className="gradient-primary">
                  <Play className="w-6 h-6 mr-2" />
                  Start Ad
                </Button>
              </div>
            )}
            
            {isPlaying && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-black/70 rounded-lg p-3">
                  <div className="flex items-center justify-between text-white text-sm mb-2">
                    <span>Ad playing...</span>
                    <span>{Math.ceil(AD_DURATION - (progress / 100 * AD_DURATION))}s</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              </div>
            )}
          </div>

          {/* Ad Details */}
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-lg">{currentAd.title}</h4>
              <p className="text-muted-foreground text-sm">{currentAd.description}</p>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">
                Sponsored by {currentAd.brand}
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.open(currentAd.url, '_blank')}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Visit Site
              </Button>
            </div>
          </div>

          {/* Completion */}
          {showReward && (
            <div className="p-4 bg-success/10 border border-success/20 rounded-lg text-center">
              <p className="font-medium text-success mb-2">
                🎉 Advertisement Complete!
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                You've earned 50 credits for watching this ad
              </p>
              <Button onClick={completeAd} className="gradient-success">
                Claim Reward
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AdViewer;
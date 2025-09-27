import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wifi, Play, CheckSquare, Share2, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'react-toastify';
import ImageClassificationTask from '@/components/ImageClassificationTask';
import AdViewer from '@/components/AdViewer';
import AdminLoginModal from '@/components/AdminLoginModal';

const CaptivePortal = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showActivities, setShowActivities] = useState(false);
  const [activeTask, setActiveTask] = useState<'ads' | 'tasks' | 'bandwidth' | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const { login, signup, updateCredits, user } = useAuth();
  const { isAdminLoggedIn } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    } else if (isAdminLoggedIn) {
      navigate('/admin');
    }
  }, [user, isAdminLoggedIn, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
      setShowActivities(true);
      toast.success(`Welcome to WiFi Miner!`, {
        position: "top-right",
        autoClose: 3000,
      });
    } catch (error) {
      toast.error('Authentication failed. Please try again.', {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivity = (type: 'ads' | 'tasks' | 'bandwidth') => {
    if (type === 'ads' || type === 'tasks') {
      setActiveTask(type);
    } else {
      // Handle bandwidth sharing immediately
      handleBandwidthSharing();
    }
  };

  const handleBandwidthSharing = async () => {
    setIsLoading(true);
    
    // Simulate bandwidth sharing setup
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const earnedCredits = 25;
    updateCredits((user?.credits || 0) + earnedCredits);
    
    toast.success(`Bandwidth sharing enabled! +${earnedCredits} credits earned!`, {
      position: "top-right",
      autoClose: 3000,
    });

    setIsLoading(false);
    
    // Redirect to dashboard after activity
    setTimeout(() => navigate('/dashboard'), 1500);
  };

  const handleTaskComplete = (earnedCredits: number) => {
    // Update credits in context
    updateCredits((user?.credits || 0) + earnedCredits);
    
    toast.success(`Task completed! +${earnedCredits} credits earned!`, {
      position: "top-right",
      autoClose: 3000,
    });

    setActiveTask(null);
    
    // Redirect to dashboard after task
    setTimeout(() => navigate('/dashboard'), 1500);
  };

  const handleTaskCancel = () => {
    setActiveTask(null);
  };

  const unlockInternet = () => {
    toast.success('Internet access unlocked! Enjoy your browsing.', {
      position: "top-right",
      autoClose: 4000,
    });
    navigate('/dashboard');
  };

  if (showActivities) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="gradient-hero w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Wifi className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gradient mb-2">Choose Your Activity</h1>
            <p className="text-muted-foreground">Earn credits to unlock premium internet access</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer" 
                  onClick={() => handleActivity('ads')}>
              <Play className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Watch Ads</h3>
              <p className="text-sm text-muted-foreground mb-4">Watch a short video ad</p>
              <Button className="w-full gradient-primary" disabled={isLoading}>
                +50 Credits
              </Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer"
                  onClick={() => handleActivity('tasks')}>
              <CheckSquare className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Complete Tasks</h3>
              <p className="text-sm text-muted-foreground mb-4">Answer quick surveys</p>
              <Button className="w-full gradient-primary" disabled={isLoading}>
                +75 Credits
              </Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth cursor-pointer"
                  onClick={() => handleActivity('bandwidth')}>
              <Share2 className="w-12 h-12 text-success mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Share Bandwidth</h3>
              <p className="text-sm text-muted-foreground mb-4">Contribute unused bandwidth</p>
              <Button className="w-full gradient-success" disabled={isLoading}>
                +25 Credits
              </Button>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Button 
              onClick={unlockInternet}
              variant="outline"
              className="border-primary/20 hover:bg-primary/10"
            >
              Skip to Dashboard
            </Button>
          </div>
        </div>

        {/* Task Modals */}
        {activeTask === 'tasks' && (
          <ImageClassificationTask 
            onComplete={handleTaskComplete}
            onCancel={handleTaskCancel}
          />
        )}
        
        {activeTask === 'ads' && (
          <AdViewer
            onComplete={handleTaskComplete}
            onCancel={handleTaskCancel}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="gradient-hero w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
            <Wifi className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">WiFi Miner</h1>
          <p className="text-muted-foreground">Monetize Your WiFi Time</p>
        </div>

        <Card className="p-6 shadow-card">
          <form onSubmit={handleAuth} className="space-y-4">
            <div className="text-center mb-4">
              <h2 className="text-xl font-semibold">
                {isLogin ? 'Welcome Back' : 'Get Started'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isLogin ? 'Sign in to your account' : 'Create your account'}
              </p>
            </div>

            {!isLogin && (
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="transition-smooth"
                />
              </div>
            )}

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="transition-smooth"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="transition-smooth"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full gradient-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Sign Up')}
            </Button>

            <Button 
              type="button" 
              variant="outline" 
              className="w-full mt-2"
              onClick={() => setShowAdminLogin(true)}
            >
              <Shield className="mr-2 h-4 w-4" />
              Admin Login
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-primary hover:underline transition-smooth"
              >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          </form>
        </Card>
      </div>

      <AdminLoginModal 
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSuccess={() => navigate('/admin')}
      />
    </div>
  );
};

export default CaptivePortal;
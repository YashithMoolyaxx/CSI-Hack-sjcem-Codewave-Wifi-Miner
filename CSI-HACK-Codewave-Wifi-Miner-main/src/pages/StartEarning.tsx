import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-toastify';
import { useAuth } from '@/contexts/AuthContext';
import { Play, CheckCircle, Share2, Images, FileText, Video, ArrowLeft } from 'lucide-react';
import { shareBandwidth as apiShareBandwidth } from '@/api/earn';

interface AdItem {
  id: string;
  title: string;
  description?: string;
  image_url?: string | null;
  video_url?: string | null;
  credits_reward?: number;
  duration_seconds?: number;
  source?: 'api' | 'local';
}

interface TaskItem {
  id: string;
  title: string;
  description?: string;
  task_type: 'survey' | 'image_classify' | string;
  task_data?: any;
  credits_reward?: number;
  source?: 'api' | 'local';
}

const StartEarning: React.FC = () => {
  const { user, updateCredits } = useAuth();

  const [mode, setMode] = useState<'menu' | 'ad' | 'task' | 'bandwidth'>('menu');
  const [loading, setLoading] = useState(false);

  // Ad state
  const [ad, setAd] = useState<AdItem | null>(null);
  const [watched, setWatched] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const [timerStarted, setTimerStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Task state
  const [task, setTask] = useState<TaskItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});

  // Bandwidth state
  const [mbToShare, setMbToShare] = useState<number>(200);

  // Local mock fallbacks
  const MOCK_ADS: AdItem[] = [
    {
      id: 'local-ad-1',
      title: 'Big Buck Bunny (Preview)',
      description: 'Public domain sample video',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      credits_reward: 40,
      duration_seconds: 10,
      source: 'local',
    },
    {
      id: 'local-ad-2',
      title: 'Sintel (Trailer)',
      description: 'Open movie trailer',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      credits_reward: 50,
      duration_seconds: 10,
      source: 'local',
    },
    {
      id: 'local-ad-3',
      title: 'Sample Banner Ad',
      description: 'Sample banner from Unsplash',
      image_url: 'https://images.unsplash.com/photo-1529336953121-ad5a0d43d0d2?w=1200&auto=format&fit=crop',
      credits_reward: 20,
      duration_seconds: 10,
      source: 'local',
    },
  ];

  const MOCK_TASKS: TaskItem[] = [
    {
      id: 'local-task-1',
      title: 'Quick Survey',
      description: 'Answer 2 short questions',
      task_type: 'survey',
      task_data: {
        questions: [
          { prompt: 'How satisfied are you with your WiFi speed?' },
          { prompt: 'Would you recommend our service to a friend?' },
        ],
      },
      credits_reward: 60,
      source: 'local',
    },
    {
      id: 'local-task-2',
      title: 'Image Classification',
      description: 'Select the correct label for the image',
      task_type: 'image_classify',
      task_data: {
        image_url: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&auto=format&fit=crop',
        labels: ['Cat', 'Dog', 'Other'],
      },
      credits_reward: 70,
      source: 'local',
    },
    {
      id: 'local-task-3',
      title: 'Short Survey 2',
      description: 'Tell us about your experience',
      task_type: 'survey',
      task_data: {
        questions: [
          { prompt: 'Rate your network reliability (1-5).' },
          { prompt: 'What time of day do you use WiFi the most?' },
        ],
      },
      credits_reward: 55,
      source: 'local',
    },
    {
      id: 'local-task-4',
      title: 'Image Classification 2',
      description: 'Choose the best label',
      task_type: 'image_classify',
      task_data: {
        image_url: 'https://images.unsplash.com/photo-1525253086316-d0c936c814f8?w=1200&auto=format&fit=crop',
        labels: ['Car', 'Bike', 'Bus'],
      },
      credits_reward: 65,
      source: 'local',
    },
  ];

  const backToMenu = () => {
    setMode('menu');
    setAd(null);
    setTask(null);
    setWatched(false);
    setAnswers({});
    setTimerStarted(false);
    setSecondsLeft(10);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const fetchRandomAd = async () => {
    setLoading(true);
    try {
      // Use only local public ads (no backend)
      const local = MOCK_ADS[Math.floor(Math.random() * MOCK_ADS.length)];
      setAd(local);
      setMode('ad');
      // reset timer state
      setWatched(false);
      setTimerStarted(false);
      setSecondsLeft(local.duration_seconds || 10);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load ad');
    } finally {
      setLoading(false);
    }
  };

  const startAdTimer = () => {
    if (timerStarted || !ad) return;
    setTimerStarted(true);
    const total = ad.duration_seconds || 10;
    setSecondsLeft(total);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        const next = prev - 1;
        if (next <= 0) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setWatched(true);
          return 0;
        }
        return next;
      });
    }, 1000);
  };

  const submitAdView = async () => {
    if (!user || !ad) return;
    setLoading(true);
    try {
      // Always award locally for frontend-only ads
      const awarded = ad.credits_reward || 0;
      updateCredits((user.credits || 0) + awarded);
      toast.success(`+${awarded} credits awarded`);
      setWatched(true);
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit ad view');
    } finally {
      setLoading(false);
    }
  };

  const fetchRandomTask = async () => {
    setLoading(true);
    try {
      // Use only local public tasks (no backend)
      const local = MOCK_TASKS[Math.floor(Math.random() * MOCK_TASKS.length)];
      setTask(local);
      setMode('task');
    } catch (e: any) {
      toast.error(e.message || 'Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const submitTask = async () => {
    if (!user || !task) return;
    setLoading(true);
    try {
      // Always award locally for frontend-only tasks
      const awarded = task.credits_reward || 0;
      updateCredits((user.credits || 0) + awarded);
      toast.success(`+${awarded} credits awarded`);
      backToMenu();
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit task');
    } finally {
      setLoading(false);
    }
  };

  const submitBandwidth = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await apiShareBandwidth({ user_id: user.id, mb_shared: mbToShare });
      updateCredits(data.new_credits);
      toast.success(`+${data.awarded} credits awarded`);
      backToMenu();
    } catch (e: any) {
      toast.error(e.message || 'Failed to share bandwidth');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gradient">Start Earning</h1>
          {mode !== 'menu' && (
            <Button variant="outline" onClick={backToMenu} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          )}
        </div>

        {mode === 'menu' && (
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="p-6 text-center hover:shadow-card transition-smooth">
              <Video className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Watch Ads</h3>
              <p className="text-sm text-muted-foreground mb-4">View a random banner or video ad</p>
              <Button className="w-full gradient-primary" onClick={fetchRandomAd} disabled={loading}>
                <Play className="w-4 h-4 mr-2" /> Watch Ad
              </Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth">
              <Images className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Complete Task</h3>
              <p className="text-sm text-muted-foreground mb-4">Classify images or take a survey</p>
              <Button className="w-full gradient-primary" onClick={fetchRandomTask} disabled={loading}>
                <FileText className="w-4 h-4 mr-2" /> Get Task
              </Button>
            </Card>

            <Card className="p-6 text-center hover:shadow-card transition-smooth">
              <Share2 className="w-12 h-12 text-success mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Share Bandwidth</h3>
              <p className="text-sm text-muted-foreground mb-4">Share data to earn credits</p>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="mb">MB to share</Label>
                  <Input id="mb" type="number" value={mbToShare} onChange={e => setMbToShare(Number(e.target.value))} />
                </div>
                <Button className="w-full gradient-success" onClick={submitBandwidth} disabled={loading}>
                  Share {mbToShare} MB
                </Button>
              </div>
            </Card>
          </div>
        )}

        {mode === 'ad' && ad && (
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">{ad.title}</h2>
                {ad.description && <p className="text-muted-foreground">{ad.description}</p>}
              </div>
              {typeof ad.credits_reward === 'number' && (
                <Badge>+{ad.credits_reward} credits</Badge>
              )}
            </div>
            {ad.video_url ? (
              <video 
                className="w-full rounded-lg" 
                src={ad.video_url} 
                controls 
                onPlay={startAdTimer}
              />
            ) : ad.image_url ? (
              <img 
                className="w-full rounded-lg" 
                src={ad.image_url} 
                alt={ad.title} 
                onLoad={startAdTimer}
              />
            ) : (
              <div className="p-6 bg-muted rounded">No media available</div>
            )}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Watch time required: {ad.duration_seconds || 10}s</span>
              <span>{timerStarted && !watched ? `${secondsLeft}s left` : watched ? 'Ready to claim' : 'Press play to start'}</span>
            </div>
            <div className="flex gap-2">
              <Button onClick={submitAdView} disabled={loading || !watched} className="gradient-success">
                <CheckCircle className="w-4 h-4 mr-2" /> Claim Reward
              </Button>
              <Button variant="outline" onClick={backToMenu}>Back</Button>
            </div>
          </Card>
        )}

        {mode === 'task' && task && (
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">{task.title}</h2>
                {task.description && <p className="text-muted-foreground">{task.description}</p>}
              </div>
              {typeof task.credits_reward === 'number' && (
                <Badge>+{task.credits_reward} credits</Badge>
              )}
            </div>

            {/* Render task types */}
            {task.task_type === 'survey' && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Answer a short survey:</p>
                {(task.task_data?.questions || []).map((q: any, idx: number) => (
                  <div key={idx} className="space-y-2">
                    <Label>{q.prompt || `Question ${idx + 1}`}</Label>
                    <Input 
                      placeholder="Your answer"
                      value={answers[`q${idx}`] || ''}
                      onChange={e => setAnswers(a => ({ ...a, [`q${idx}`]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
            )}

            {task.task_type === 'image_classify' && (
              <div className="space-y-3">
                {task.task_data?.image_url && (
                  <img className="w-full rounded" src={task.task_data.image_url} alt="Classify" />
                )}
                <div className="flex flex-wrap gap-2">
                  {(task.task_data?.labels || ['Cat', 'Dog', 'Other']).map((label: string) => (
                    <Button key={label} variant={(answers.label === label) ? 'default' : 'outline'} onClick={() => setAnswers({ label })}>
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={submitTask} disabled={loading} className="gradient-success">
                <CheckCircle className="w-4 h-4 mr-2" /> Submit Task
              </Button>
              <Button variant="outline" onClick={backToMenu}>Back</Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StartEarning;

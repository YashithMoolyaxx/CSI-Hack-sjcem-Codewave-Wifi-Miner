-- Create the missing update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create user profiles table
CREATE TABLE public.profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE,
  username text NOT NULL UNIQUE,
  display_name text,
  avatar_url text,
  credits integer DEFAULT 100,
  total_earned integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create ads table
CREATE TABLE public.ads (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  video_url text,
  image_url text,
  duration_seconds integer DEFAULT 30,
  credits_reward integer DEFAULT 10,
  advertiser text,
  category text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS for ads
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;

-- Create policy for ads (public read access)
CREATE POLICY "Anyone can view active ads" 
ON public.ads 
FOR SELECT 
USING (is_active = true);

-- Create tasks table
CREATE TABLE public.tasks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  task_type text NOT NULL, -- 'image_classification', 'survey', 'data_entry'
  task_data jsonb,
  credits_reward integer DEFAULT 15,
  estimated_time_minutes integer DEFAULT 5,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS for tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Create policy for tasks (public read access)
CREATE POLICY "Anyone can view active tasks" 
ON public.tasks 
FOR SELECT 
USING (is_active = true);

-- Create update trigger for profiles
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert dummy user profiles
INSERT INTO public.profiles (user_id, username, display_name, credits, total_earned) VALUES
  ('11111111-1111-1111-1111-111111111111', 'prem', 'Prem Kumar', 150, 450),
  ('22222222-2222-2222-2222-222222222222', 'yashith', 'Yashith Reddy', 200, 680),
  ('33333333-3333-3333-3333-333333333333', 'jay', 'Jay Patel', 120, 320),
  ('44444444-4444-4444-4444-444444444444', 'mayur', 'Mayur Singh', 180, 590),
  ('55555555-5555-5555-5555-555555555555', 'stjohn', 'St John', 95, 280),
  ('66666666-6666-6666-6666-666666666666', 'hacks', 'Hacks Master', 250, 1200);

-- Insert dummy ads
INSERT INTO public.ads (title, description, video_url, image_url, duration_seconds, credits_reward, advertiser, category) VALUES
  ('Nike Air Max - Revolutionary Comfort', 'Experience the ultimate in athletic footwear with our latest Air Max technology', 'https://example.com/nike-ad.mp4', '/placeholder.svg', 30, 10, 'Nike', 'Sports'),
  ('Coca-Cola Refresh Your Day', 'Nothing beats the refreshing taste of ice-cold Coca-Cola', 'https://example.com/coke-ad.mp4', '/placeholder.svg', 25, 8, 'Coca-Cola', 'Beverages'),
  ('iPhone 15 Pro - Titanium Powered', 'Discover the power of titanium in our most advanced iPhone yet', 'https://example.com/iphone-ad.mp4', '/placeholder.svg', 45, 15, 'Apple', 'Technology'),
  ('McDonald''s McFlurry Delight', 'Treat yourself to our creamy McFlurry with your favorite toppings', 'https://example.com/mcdonalds-ad.mp4', '/placeholder.svg', 20, 6, 'McDonald''s', 'Food'),
  ('Tesla Model Y - Electric Future', 'Drive into the future with the most advanced electric SUV', 'https://example.com/tesla-ad.mp4', '/placeholder.svg', 60, 20, 'Tesla', 'Automotive'),
  ('Spotify Premium - Music Unlimited', 'Enjoy ad-free music streaming with millions of songs', 'https://example.com/spotify-ad.mp4', '/placeholder.svg', 30, 10, 'Spotify', 'Entertainment');

-- Insert dummy tasks
INSERT INTO public.tasks (title, description, task_type, task_data, credits_reward, estimated_time_minutes) VALUES
  ('Classify Animal Images', 'Help us classify images of different animals for our research project', 'image_classification', 
   '{"images": ["/placeholder.svg", "/placeholder.svg"], "options": ["Dog", "Cat", "Bird", "Fish"]}', 15, 3),
  ('Product Feedback Survey', 'Share your thoughts about our latest product features', 'survey', 
   '{"questions": [{"type": "rating", "question": "How satisfied are you with our service?"}, {"type": "text", "question": "What can we improve?"}]}', 12, 5),
  ('Transcribe Audio Clips', 'Listen to short audio clips and type what you hear', 'data_entry', 
   '{"audio_url": "https://example.com/audio.mp3", "duration": 30}', 18, 4),
  ('Identify Landmarks', 'Help us identify famous landmarks in these photos', 'image_classification', 
   '{"images": ["/placeholder.svg", "/placeholder.svg"], "options": ["Taj Mahal", "Eiffel Tower", "Big Ben", "Statue of Liberty"]}', 20, 6),
  ('Market Research Survey', 'Participate in our consumer behavior research study', 'survey', 
   '{"questions": [{"type": "multiple_choice", "question": "What is your preferred shopping method?"}, {"type": "rating", "question": "Rate your online shopping experience"}]}', 15, 7),
  ('Logo Recognition Task', 'Identify company logos in these images', 'image_classification', 
   '{"images": ["/placeholder.svg", "/placeholder.svg"], "options": ["Nike", "Adidas", "Puma", "Reebok"]}', 10, 2);
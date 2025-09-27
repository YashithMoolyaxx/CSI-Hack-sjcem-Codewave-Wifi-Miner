-- Create tables for admin dashboard functionality

-- Table to track user WiFi sessions
CREATE TABLE public.user_sessions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    device_name TEXT,
    mac_address TEXT,
    ip_address TEXT,
    connected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    disconnected_at TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER DEFAULT 0,
    data_used_mb DECIMAL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table to track user activities (ads, tasks, etc.)
CREATE TABLE public.user_activities (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    session_id UUID REFERENCES public.user_sessions(id),
    activity_type TEXT NOT NULL, -- 'ad_view', 'task_complete', 'survey', etc.
    activity_details JSONB,
    credits_earned INTEGER DEFAULT 0,
    revenue_generated DECIMAL DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table to track overall earnings and statistics
CREATE TABLE public.earnings_summary (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_users INTEGER DEFAULT 0,
    total_sessions INTEGER DEFAULT 0,
    total_ad_views INTEGER DEFAULT 0,
    total_tasks_completed INTEGER DEFAULT 0,
    total_credits_distributed INTEGER DEFAULT 0,
    total_revenue DECIMAL DEFAULT 0,
    bandwidth_used_gb DECIMAL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(date)
);

-- Table for admin settings (bandwidth limits, etc.)
CREATE TABLE public.admin_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    setting_key TEXT NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Create policies (admin-only access for now, will implement proper auth later)
CREATE POLICY "Admin full access to user_sessions" ON public.user_sessions FOR ALL USING (true);
CREATE POLICY "Admin full access to user_activities" ON public.user_activities FOR ALL USING (true);
CREATE POLICY "Admin full access to earnings_summary" ON public.earnings_summary FOR ALL USING (true);
CREATE POLICY "Admin full access to admin_settings" ON public.admin_settings FOR ALL USING (true);

-- Insert default admin settings
INSERT INTO public.admin_settings (setting_key, setting_value, description) VALUES
('max_bandwidth_per_user', '100', 'Maximum bandwidth per user in Mbps'),
('daily_bandwidth_limit', '1000', 'Daily bandwidth limit in GB'),
('ad_revenue_per_view', '0.01', 'Revenue generated per ad view in dollars'),
('task_revenue_multiplier', '0.05', 'Revenue multiplier for completed tasks');

-- Create function to update earnings summary
CREATE OR REPLACE FUNCTION public.update_earnings_summary()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.earnings_summary (
        date,
        total_users,
        total_sessions,
        total_ad_views,
        total_tasks_completed,
        total_credits_distributed,
        total_revenue
    )
    SELECT 
        CURRENT_DATE,
        COUNT(DISTINCT user_id),
        COUNT(DISTINCT session_id),
        SUM(CASE WHEN activity_type = 'ad_view' THEN 1 ELSE 0 END),
        SUM(CASE WHEN activity_type = 'task_complete' THEN 1 ELSE 0 END),
        SUM(credits_earned),
        SUM(revenue_generated)
    FROM public.user_activities
    WHERE DATE(completed_at) = CURRENT_DATE
    ON CONFLICT (date) DO UPDATE SET
        total_users = EXCLUDED.total_users,
        total_sessions = EXCLUDED.total_sessions,
        total_ad_views = EXCLUDED.total_ad_views,
        total_tasks_completed = EXCLUDED.total_tasks_completed,
        total_credits_distributed = EXCLUDED.total_credits_distributed,
        total_revenue = EXCLUDED.total_revenue,
        updated_at = now();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update earnings summary
CREATE TRIGGER update_earnings_summary_trigger
    AFTER INSERT OR UPDATE ON public.user_activities
    FOR EACH ROW
    EXECUTE FUNCTION public.update_earnings_summary();
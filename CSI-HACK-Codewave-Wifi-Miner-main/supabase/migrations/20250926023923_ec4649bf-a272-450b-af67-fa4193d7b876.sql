-- Fix the security warning by updating the function with proper search_path
CREATE OR REPLACE FUNCTION public.update_earnings_summary()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;
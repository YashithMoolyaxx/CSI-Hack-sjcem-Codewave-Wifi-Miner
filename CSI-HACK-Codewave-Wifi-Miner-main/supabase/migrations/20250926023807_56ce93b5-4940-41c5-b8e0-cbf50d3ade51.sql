-- Insert some sample data for testing the admin dashboard

-- Sample user sessions
INSERT INTO public.user_sessions (user_id, device_name, ip_address, connected_at, data_used_mb, duration_minutes) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'iPhone 14', '192.168.1.101', now() - interval '2 hours', 45.2, 120),
('550e8400-e29b-41d4-a716-446655440002', 'MacBook Pro', '192.168.1.102', now() - interval '1 hour', 128.7, 60),
('550e8400-e29b-41d4-a716-446655440003', 'Samsung Galaxy', '192.168.1.103', now() - interval '30 minutes', 23.4, 30),
('550e8400-e29b-41d4-a716-446655440004', 'iPad Air', '192.168.1.104', now() - interval '15 minutes', 67.8, 15);

-- Sample user activities
INSERT INTO public.user_activities (user_id, session_id, activity_type, credits_earned, revenue_generated, completed_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', (SELECT id FROM public.user_sessions LIMIT 1), 'ad_view', 50, 0.01, now() - interval '1 hour'),
('550e8400-e29b-41d4-a716-446655440001', (SELECT id FROM public.user_sessions LIMIT 1), 'task_complete', 75, 0.05, now() - interval '45 minutes'),
('550e8400-e29b-41d4-a716-446655440002', (SELECT id FROM public.user_sessions LIMIT 1 OFFSET 1), 'ad_view', 50, 0.01, now() - interval '30 minutes'),
('550e8400-e29b-41d4-a716-446655440003', (SELECT id FROM public.user_sessions LIMIT 1 OFFSET 2), 'bandwidth_share', 25, 0.02, now() - interval '20 minutes'),
('550e8400-e29b-41d4-a716-446655440002', (SELECT id FROM public.user_sessions LIMIT 1 OFFSET 1), 'task_complete', 75, 0.05, now() - interval '15 minutes'),
('550e8400-e29b-41d4-a716-446655440004', (SELECT id FROM public.user_sessions LIMIT 1 OFFSET 3), 'ad_view', 50, 0.01, now() - interval '10 minutes');

-- Update earnings summary for today
INSERT INTO public.earnings_summary (
    date,
    total_users,
    total_sessions,
    total_ad_views,
    total_tasks_completed,
    total_credits_distributed,
    total_revenue,
    bandwidth_used_gb
) VALUES (
    CURRENT_DATE,
    4,
    4,
    3,
    2,
    325,
    0.15,
    2.65
) ON CONFLICT (date) DO UPDATE SET
    total_users = 4,
    total_sessions = 4,
    total_ad_views = 3,
    total_tasks_completed = 2,
    total_credits_distributed = 325,
    total_revenue = 0.15,
    bandwidth_used_gb = 2.65,
    updated_at = now();
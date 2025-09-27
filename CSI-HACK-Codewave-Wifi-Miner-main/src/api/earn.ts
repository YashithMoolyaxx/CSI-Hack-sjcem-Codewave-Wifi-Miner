// Centralized API utilities for earning flows
// Uses Vite dev proxy so base URL is just "/api"

export interface AdItem {
  id: string
  title: string
  description?: string | null
  image_url?: string | null
  video_url?: string | null
  credits_reward?: number | null
  duration_seconds?: number | null
  is_active?: boolean | null
}

export interface TaskItem {
  id: string
  title: string
  description?: string | null
  task_type: string
  task_data?: any
  credits_reward?: number | null
  estimated_time_minutes?: number | null
  is_active?: boolean | null
}

export async function getRandomAd(): Promise<AdItem> {
  const res = await fetch('/api/earn/random-ad')
  if (!res.ok) {
    const err = await safeJson(res)
    throw new Error(err?.detail || 'Failed to load ad')
  }
  return res.json()
}

export async function submitAdView(params: { user_id: string; ad_id: string; watched_seconds?: number }): Promise<{ awarded: number; new_credits: number }> {
  const res = await fetch('/api/earn/ad-view', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const err = await safeJson(res)
    throw new Error(err?.detail || 'Failed to submit ad view')
  }
  return res.json()
}

export async function getRandomTask(): Promise<TaskItem> {
  const res = await fetch('/api/earn/random-task')
  if (!res.ok) {
    const err = await safeJson(res)
    throw new Error(err?.detail || 'Failed to load task')
  }
  return res.json()
}

export async function submitTaskComplete(params: { user_id: string; task_id: string; answers?: Record<string, any> }): Promise<{ awarded: number; new_credits: number }> {
  const res = await fetch('/api/earn/task-complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const err = await safeJson(res)
    throw new Error(err?.detail || 'Failed to submit task')
  }
  return res.json()
}

export async function shareBandwidth(params: { user_id: string; mb_shared: number }): Promise<{ awarded: number; new_credits: number }> {
  const res = await fetch('/api/earn/share-bandwidth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const err = await safeJson(res)
    throw new Error(err?.detail || 'Failed to share bandwidth')
  }
  return res.json()
}

async function safeJson(res: Response) {
  try { return await res.json() } catch { return undefined }
}

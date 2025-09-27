export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_settings: {
        Row: {
          description: string | null
          id: string
          setting_key: string
          setting_value: string
          updated_at: string
        }
        Insert: {
          description?: string | null
          id?: string
          setting_key: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      ads: {
        Row: {
          advertiser: string | null
          category: string | null
          created_at: string
          credits_reward: number | null
          description: string | null
          duration_seconds: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          title: string
          video_url: string | null
        }
        Insert: {
          advertiser?: string | null
          category?: string | null
          created_at?: string
          credits_reward?: number | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          title: string
          video_url?: string | null
        }
        Update: {
          advertiser?: string | null
          category?: string | null
          created_at?: string
          credits_reward?: number | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          title?: string
          video_url?: string | null
        }
        Relationships: []
      }
      earnings_summary: {
        Row: {
          bandwidth_used_gb: number | null
          created_at: string
          date: string
          id: string
          total_ad_views: number | null
          total_credits_distributed: number | null
          total_revenue: number | null
          total_sessions: number | null
          total_tasks_completed: number | null
          total_users: number | null
          updated_at: string
        }
        Insert: {
          bandwidth_used_gb?: number | null
          created_at?: string
          date?: string
          id?: string
          total_ad_views?: number | null
          total_credits_distributed?: number | null
          total_revenue?: number | null
          total_sessions?: number | null
          total_tasks_completed?: number | null
          total_users?: number | null
          updated_at?: string
        }
        Update: {
          bandwidth_used_gb?: number | null
          created_at?: string
          date?: string
          id?: string
          total_ad_views?: number | null
          total_credits_distributed?: number | null
          total_revenue?: number | null
          total_sessions?: number | null
          total_tasks_completed?: number | null
          total_users?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          credits: number | null
          display_name: string | null
          id: string
          total_earned: number | null
          updated_at: string
          user_id: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          credits?: number | null
          display_name?: string | null
          id?: string
          total_earned?: number | null
          updated_at?: string
          user_id: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          credits?: number | null
          display_name?: string | null
          id?: string
          total_earned?: number | null
          updated_at?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          created_at: string
          credits_reward: number | null
          description: string | null
          estimated_time_minutes: number | null
          id: string
          is_active: boolean | null
          task_data: Json | null
          task_type: string
          title: string
        }
        Insert: {
          created_at?: string
          credits_reward?: number | null
          description?: string | null
          estimated_time_minutes?: number | null
          id?: string
          is_active?: boolean | null
          task_data?: Json | null
          task_type: string
          title: string
        }
        Update: {
          created_at?: string
          credits_reward?: number | null
          description?: string | null
          estimated_time_minutes?: number | null
          id?: string
          is_active?: boolean | null
          task_data?: Json | null
          task_type?: string
          title?: string
        }
        Relationships: []
      }
      user_activities: {
        Row: {
          activity_details: Json | null
          activity_type: string
          completed_at: string
          credits_earned: number | null
          id: string
          revenue_generated: number | null
          session_id: string | null
          user_id: string
        }
        Insert: {
          activity_details?: Json | null
          activity_type: string
          completed_at?: string
          credits_earned?: number | null
          id?: string
          revenue_generated?: number | null
          session_id?: string | null
          user_id: string
        }
        Update: {
          activity_details?: Json | null
          activity_type?: string
          completed_at?: string
          credits_earned?: number | null
          id?: string
          revenue_generated?: number | null
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activities_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "user_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          connected_at: string
          created_at: string
          data_used_mb: number | null
          device_name: string | null
          disconnected_at: string | null
          duration_minutes: number | null
          id: string
          ip_address: string | null
          mac_address: string | null
          user_id: string
        }
        Insert: {
          connected_at?: string
          created_at?: string
          data_used_mb?: number | null
          device_name?: string | null
          disconnected_at?: string | null
          duration_minutes?: number | null
          id?: string
          ip_address?: string | null
          mac_address?: string | null
          user_id: string
        }
        Update: {
          connected_at?: string
          created_at?: string
          data_used_mb?: number | null
          device_name?: string | null
          disconnected_at?: string | null
          duration_minutes?: number | null
          id?: string
          ip_address?: string | null
          mac_address?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

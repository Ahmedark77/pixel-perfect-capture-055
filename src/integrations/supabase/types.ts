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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_state: {
        Row: {
          deleted: boolean
          key: string
          revision: number
          updated_at: string
          user_id: string
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          deleted?: boolean
          key: string
          revision?: number
          updated_at?: string
          user_id: string
          value?: Json | null
        }
        Update: {
          deleted?: boolean
          key?: string
          revision?: number
          updated_at?: string
          user_id?: string
          value?: Json | null
        }
        Relationships: []
      }
      books: {
        Row: {
          author: string | null
          created_at: string
          current_page: number
          id: string
          status: string
          title: string
          total_pages: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          current_page?: number
          id?: string
          status?: string
          title: string
          total_pages?: number | null
          user_id: string
        }
        Update: {
          author?: string | null
          created_at?: string
          current_page?: number
          id?: string
          status?: string
          title?: string
          total_pages?: number | null
          user_id?: string
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          completed: boolean
          created_at: string
          entry_date: string
          habit_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          entry_date: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          entry_date?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived: boolean
          category: string
          created_at: string
          icon: string | null
          id: string
          name: string
          sort_order: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          category?: string
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          sort_order?: number
          user_id: string
        }
        Update: {
          archived?: boolean
          category?: string
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          sort_order?: number
          user_id?: string
        }
        Relationships: []
      }
      islamic_daily: {
        Row: {
          asr: boolean
          book_pages: number
          created_at: string
          dhikr_count: number
          dhuhr: boolean
          dua_studied: boolean
          entry_date: string
          evening_adhkar: boolean
          fajr: boolean
          guard_gaze: boolean
          guard_tongue: boolean
          hadith_studied: boolean
          halal_only: boolean
          id: string
          isha: boolean
          maghrib: boolean
          morning_adhkar: boolean
          quran_pages: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asr?: boolean
          book_pages?: number
          created_at?: string
          dhikr_count?: number
          dhuhr?: boolean
          dua_studied?: boolean
          entry_date: string
          evening_adhkar?: boolean
          fajr?: boolean
          guard_gaze?: boolean
          guard_tongue?: boolean
          hadith_studied?: boolean
          halal_only?: boolean
          id?: string
          isha?: boolean
          maghrib?: boolean
          morning_adhkar?: boolean
          quran_pages?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          asr?: boolean
          book_pages?: number
          created_at?: string
          dhikr_count?: number
          dhuhr?: boolean
          dua_studied?: boolean
          entry_date?: string
          evening_adhkar?: boolean
          fajr?: boolean
          guard_gaze?: boolean
          guard_tongue?: boolean
          hadith_studied?: boolean
          halal_only?: boolean
          id?: string
          isha?: boolean
          maghrib?: boolean
          morning_adhkar?: boolean
          quran_pages?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      nutrition_daily: {
        Row: {
          calories: number
          created_at: string
          entry_date: string
          id: string
          meals: NonNullable<Json>
          protein_g: number
          updated_at: string
          user_id: string
          water_ml: number
        }
        ComputedFields: never
        Insert: {
          calories?: number
          created_at?: string
          entry_date: string
          id?: string
          meals?: NonNullable<Json>
          protein_g?: number
          updated_at?: string
          user_id: string
          water_ml?: number
        }
        Update: {
          calories?: number
          created_at?: string
          entry_date?: string
          id?: string
          meals?: NonNullable<Json>
          protein_g?: number
          updated_at?: string
          user_id?: string
          water_ml?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          dhikr_target: number
          display_name: string | null
          hard75_active: boolean
          hard75_current_day: number
          hard75_start_date: string | null
          onboarded: boolean
          protein_target_g: number
          quran_pages_target: number
          reading_pages_target: number
          sleep_target_min: number
          start_date: string
          study_target_min: number
          target_weight_kg: number | null
          timezone: string
          updated_at: string
          user_id: string
          water_target_ml: number
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dhikr_target?: number
          display_name?: string | null
          hard75_active?: boolean
          hard75_current_day?: number
          hard75_start_date?: string | null
          onboarded?: boolean
          protein_target_g?: number
          quran_pages_target?: number
          reading_pages_target?: number
          sleep_target_min?: number
          start_date?: string
          study_target_min?: number
          target_weight_kg?: number | null
          timezone?: string
          updated_at?: string
          user_id: string
          water_target_ml?: number
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          dhikr_target?: number
          display_name?: string | null
          hard75_active?: boolean
          hard75_current_day?: number
          hard75_start_date?: string | null
          onboarded?: boolean
          protein_target_g?: number
          quran_pages_target?: number
          reading_pages_target?: number
          sleep_target_min?: number
          start_date?: string
          study_target_min?: number
          target_weight_kg?: number | null
          timezone?: string
          updated_at?: string
          user_id?: string
          water_target_ml?: number
          weight_kg?: number | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          progress: number
          status: string
          tasks: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          progress?: number
          status?: string
          tasks?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          progress?: number
          status?: string
          tasks?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          author: string | null
          created_at: string
          id: string
          is_favorite: boolean
          text: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          id?: string
          is_favorite?: boolean
          text: string
          user_id: string
        }
        Update: {
          author?: string | null
          created_at?: string
          id?: string
          is_favorite?: boolean
          text?: string
          user_id?: string
        }
        Relationships: []
      }
      roadmap_milestones: {
        Row: {
          created_at: string
          id: string
          progress: number
          sort_order: number
          subjects: NonNullable<Json>
          title: string
          user_id: string
          week_range: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          progress?: number
          sort_order?: number
          subjects?: NonNullable<Json>
          title: string
          user_id: string
          week_range?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          progress?: number
          sort_order?: number
          subjects?: NonNullable<Json>
          title?: string
          user_id?: string
          week_range?: string | null
        }
        Relationships: []
      }
      schedule_blocks: {
        Row: {
          category: string
          created_at: string
          day_type: string
          end_minute: number
          id: string
          notes: string | null
          start_minute: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          day_type: string
          end_minute: number
          id?: string
          notes?: string | null
          start_minute: number
          title: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          day_type?: string
          end_minute?: number
          id?: string
          notes?: string | null
          start_minute?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      sleep_logs: {
        Row: {
          created_at: string
          entry_date: string
          id: string
          minutes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          id?: string
          minutes?: number
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          id?: string
          minutes?: number
          user_id?: string
        }
        Relationships: []
      }
      special_days: {
        Row: {
          color: string | null
          created_at: string
          event_date: string
          id: string
          recurring_yearly: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          event_date: string
          id?: string
          recurring_yearly?: boolean
          title: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          event_date?: string
          id?: string
          recurring_yearly?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          created_at: string
          entry_date: string
          focus_point: string | null
          id: string
          minutes: number
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          focus_point?: string | null
          id?: string
          minutes?: number
          notes?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          focus_point?: string | null
          id?: string
          minutes?: number
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      workouts: {
        Row: {
          created_at: string
          entry_date: string
          exercises: NonNullable<Json>
          id: string
          indoor_done: boolean
          notes: string | null
          outdoor_done: boolean
          split: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          exercises?: NonNullable<Json>
          id?: string
          indoor_done?: boolean
          notes?: string | null
          outdoor_done?: boolean
          split?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          exercises?: NonNullable<Json>
          id?: string
          indoor_done?: boolean
          notes?: string | null
          outdoor_done?: boolean
          split?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      save_app_state: {
        Args: {
          p_deleted: boolean
          p_key: string
          p_revision: number
          p_value: Json
        }
        Returns: {
          deleted: boolean
          key: string
          revision: number
          updated_at: string
          user_id: string
          value: Json | null
        }[]
        SetofOptions: {
          from: "*"
          to: "app_state"
          isOneToOne: false
          isSetofReturn: true
        }
      }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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

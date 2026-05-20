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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      aptitude_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      aptitude_topics: {
        Row: {
          category_id: string
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "aptitude_topics_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "aptitude_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_problem_attempts: {
        Row: {
          attempted_at: string
          code: string | null
          daily_problem_id: string
          id: string
          language: string | null
          solved_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          attempted_at?: string
          code?: string | null
          daily_problem_id: string
          id?: string
          language?: string | null
          solved_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          attempted_at?: string
          code?: string | null
          daily_problem_id?: string
          id?: string
          language?: string | null
          solved_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_problem_attempts_daily_problem_id_fkey"
            columns: ["daily_problem_id"]
            isOneToOne: false
            referencedRelation: "daily_problems"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_problems: {
        Row: {
          constraints: string | null
          created_at: string
          description: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          examples: Json
          for_date: string
          generated_by: string
          id: string
          slug: string
          starter_code: Json
          test_cases: Json
          title: string
          topic: string
        }
        Insert: {
          constraints?: string | null
          created_at?: string
          description: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          examples?: Json
          for_date: string
          generated_by?: string
          id?: string
          slug: string
          starter_code?: Json
          test_cases?: Json
          title: string
          topic: string
        }
        Update: {
          constraints?: string | null
          created_at?: string
          description?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          examples?: Json
          for_date?: string
          generated_by?: string
          id?: string
          slug?: string
          starter_code?: Json
          test_cases?: Json
          title?: string
          topic?: string
        }
        Relationships: []
      }
      dsa_topics: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      mcq_attempts: {
        Row: {
          category: string
          created_at: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          id: string
          is_correct: boolean
          mock_attempt_id: string | null
          question_id: string
          selected_index: number
          source: string
          time_spent_seconds: number
          topic: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          id?: string
          is_correct: boolean
          mock_attempt_id?: string | null
          question_id: string
          selected_index: number
          source?: string
          time_spent_seconds?: number
          topic?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          id?: string
          is_correct?: boolean
          mock_attempt_id?: string | null
          question_id?: string
          selected_index?: number
          source?: string
          time_spent_seconds?: number
          topic?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mcq_attempts_mock_attempt_id_fkey"
            columns: ["mock_attempt_id"]
            isOneToOne: false
            referencedRelation: "mock_test_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mcq_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "mcq_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      mcq_questions: {
        Row: {
          category: string
          correct_index: number
          created_at: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          explanation: string | null
          id: string
          options: Json
          question: string
          topic: string | null
        }
        Insert: {
          category: string
          correct_index: number
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          explanation?: string | null
          id?: string
          options: Json
          question: string
          topic?: string | null
        }
        Update: {
          category?: string
          correct_index?: number
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          explanation?: string | null
          id?: string
          options?: Json
          question?: string
          topic?: string | null
        }
        Relationships: []
      }
      mentor_conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      mentor_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "mentor_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      mock_test_attempts: {
        Row: {
          answers: Json
          attempt_state: Json
          completed: boolean
          completed_at: string | null
          duration_seconds: number
          id: string
          score: number
          section_scores: Json
          started_at: string
          test_id: string
          total: number
          user_id: string
        }
        Insert: {
          answers?: Json
          attempt_state?: Json
          completed?: boolean
          completed_at?: string | null
          duration_seconds?: number
          id?: string
          score?: number
          section_scores?: Json
          started_at?: string
          test_id: string
          total?: number
          user_id: string
        }
        Update: {
          answers?: Json
          attempt_state?: Json
          completed?: boolean
          completed_at?: string | null
          duration_seconds?: number
          id?: string
          score?: number
          section_scores?: Json
          started_at?: string
          test_id?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mock_test_attempts_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "mock_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      mock_test_questions: {
        Row: {
          id: string
          order_index: number
          question_id: string
          section: string
          test_id: string
        }
        Insert: {
          id?: string
          order_index?: number
          question_id: string
          section: string
          test_id: string
        }
        Update: {
          id?: string
          order_index?: number
          question_id?: string
          section?: string
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mock_test_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "mcq_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mock_test_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "mock_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      mock_tests: {
        Row: {
          badge: string | null
          company: string
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          is_premium: boolean
          name: string
          sections: Json
          slug: string
        }
        Insert: {
          badge?: string | null
          company: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          is_premium?: boolean
          name: string
          sections?: Json
          slug: string
        }
        Update: {
          badge?: string | null
          company?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          is_premium?: boolean
          name?: string
          sections?: Json
          slug?: string
        }
        Relationships: []
      }
      problems: {
        Row: {
          companies: string[]
          constraints: string | null
          created_at: string
          description: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          examples: Json
          id: string
          is_premium: boolean
          memory_limit_mb: number
          order_index: number
          slug: string
          solution_code: Json
          starter_code: Json
          tags: string[]
          time_limit_ms: number
          title: string
          topic: string
        }
        Insert: {
          companies?: string[]
          constraints?: string | null
          created_at?: string
          description: string
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          examples?: Json
          id?: string
          is_premium?: boolean
          memory_limit_mb?: number
          order_index?: number
          slug: string
          solution_code?: Json
          starter_code?: Json
          tags?: string[]
          time_limit_ms?: number
          title: string
          topic: string
        }
        Update: {
          companies?: string[]
          constraints?: string | null
          created_at?: string
          description?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          examples?: Json
          id?: string
          is_premium?: boolean
          memory_limit_mb?: number
          order_index?: number
          slug?: string
          solution_code?: Json
          starter_code?: Json
          tags?: string[]
          time_limit_ms?: number
          title?: string
          topic?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          branch: string | null
          college: string | null
          created_at: string
          full_name: string | null
          graduation_year: number | null
          id: string
          subscription_tier: string
          target_companies: string[]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          branch?: string | null
          college?: string | null
          created_at?: string
          full_name?: string | null
          graduation_year?: number | null
          id: string
          subscription_tier?: string
          target_companies?: string[]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          branch?: string | null
          college?: string | null
          created_at?: string
          full_name?: string | null
          graduation_year?: number | null
          id?: string
          subscription_tier?: string
          target_companies?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          code: string
          created_at: string
          error_message: string | null
          id: string
          language: string
          memory_kb: number | null
          passed_count: number
          problem_id: string
          runtime_ms: number | null
          status: Database["public"]["Enums"]["submission_status"]
          total_count: number
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          error_message?: string | null
          id?: string
          language: string
          memory_kb?: number | null
          passed_count?: number
          problem_id: string
          runtime_ms?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          total_count?: number
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          error_message?: string | null
          id?: string
          language?: string
          memory_kb?: number | null
          passed_count?: number
          problem_id?: string
          runtime_ms?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          total_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      test_cases: {
        Row: {
          created_at: string
          expected_output: string
          id: string
          is_sample: boolean
          order_index: number
          problem_id: string
          stdin: string
          weight: number
        }
        Insert: {
          created_at?: string
          expected_output: string
          id?: string
          is_sample?: boolean
          order_index?: number
          problem_id: string
          stdin: string
          weight?: number
        }
        Update: {
          created_at?: string
          expected_output?: string
          id?: string
          is_sample?: boolean
          order_index?: number
          problem_id?: string
          stdin?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "test_cases_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      user_problem_status: {
        Row: {
          bookmarked: boolean
          last_attempted_at: string
          problem_id: string
          solved_at: string | null
          status: Database["public"]["Enums"]["problem_user_status"]
          user_id: string
        }
        Insert: {
          bookmarked?: boolean
          last_attempted_at?: string
          problem_id: string
          solved_at?: string | null
          status: Database["public"]["Enums"]["problem_user_status"]
          user_id: string
        }
        Update: {
          bookmarked?: boolean
          last_attempted_at?: string
          problem_id?: string
          solved_at?: string | null
          status?: Database["public"]["Enums"]["problem_user_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_problem_status_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          current_streak: number
          last_active_date: string | null
          longest_streak: number
          updated_at: string
          user_id: string
        }
        Insert: {
          current_streak?: number
          last_active_date?: string | null
          longest_streak?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current_streak?: number
          last_active_date?: string | null
          longest_streak?: number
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
      compute_user_points: {
        Args: { _since?: string; _user_id: string }
        Returns: number
      }
      get_leaderboard: {
        Args: { _limit?: number; _period?: string }
        Returns: {
          avatar_url: string
          dsa_solved: number
          full_name: string
          mcq_correct: number
          points: number
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      difficulty_level: "Easy" | "Medium" | "Hard"
      problem_user_status: "attempted" | "solved" | "bookmarked"
      submission_status:
        | "pending"
        | "accepted"
        | "wrong_answer"
        | "time_limit_exceeded"
        | "runtime_error"
        | "compile_error"
        | "memory_limit_exceeded"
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
    Enums: {
      app_role: ["admin", "user"],
      difficulty_level: ["Easy", "Medium", "Hard"],
      problem_user_status: ["attempted", "solved", "bookmarked"],
      submission_status: [
        "pending",
        "accepted",
        "wrong_answer",
        "time_limit_exceeded",
        "runtime_error",
        "compile_error",
        "memory_limit_exceeded",
      ],
    },
  },
} as const

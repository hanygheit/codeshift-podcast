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
      episode_poll_state: {
        Row: {
          live_ended: boolean
          poll_key: string
          revealed: boolean
          status: string
          updated_at: string
        }
        Insert: {
          live_ended?: boolean
          poll_key: string
          revealed?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          live_ended?: boolean
          poll_key?: string
          revealed?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      episode_poll_votes: {
        Row: {
          created_at: string
          option_ids: string[]
          poll_key: string
          voter_id: string
        }
        Insert: {
          created_at?: string
          option_ids: string[]
          poll_key: string
          voter_id: string
        }
        Update: {
          created_at?: string
          option_ids?: string[]
          poll_key?: string
          voter_id?: string
        }
        Relationships: []
      }
      poll_host_login_attempts: {
        Row: {
          ip_hash: string
          window_started_at: string
          wrong_attempts: number
        }
        Insert: {
          ip_hash: string
          window_started_at: string
          wrong_attempts: number
        }
        Update: {
          ip_hash?: string
          window_started_at?: string
          wrong_attempts?: number
        }
        Relationships: []
      }
      poll_private_settings: {
        Row: {
          id: boolean
          salt: string
        }
        Insert: {
          id?: boolean
          salt: string
        }
        Update: {
          id?: boolean
          salt?: string
        }
        Relationships: []
      }
      poll_votes: {
        Row: {
          created_at: string
          id: string
          network_hash: string | null
          option_id: string | null
          option_ids: string[] | null
          participant_hash: string
          poll_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          network_hash?: string | null
          option_id?: string | null
          option_ids?: string[] | null
          participant_hash: string
          poll_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          network_hash?: string | null
          option_id?: string | null
          option_ids?: string[] | null
          participant_hash?: string
          poll_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          allow_multiple: boolean
          closes_at: string | null
          correct_option_ids: string[]
          created_at: string
          episode_number: number | null
          id: string
          options: Json
          question: string
          results_revealed: boolean
          slug: string
          status: string
          title: string
          updated_at: string
          window_minutes: number
        }
        Insert: {
          allow_multiple?: boolean
          closes_at?: string | null
          correct_option_ids?: string[]
          created_at?: string
          episode_number?: number | null
          id?: string
          options: Json
          question: string
          results_revealed?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
          window_minutes?: number
        }
        Update: {
          allow_multiple?: boolean
          closes_at?: string | null
          correct_option_ids?: string[]
          created_at?: string
          episode_number?: number | null
          id?: string
          options?: Json
          question?: string
          results_revealed?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          window_minutes?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cast_open_poll_vote: {
        Args: { p_option: string; p_slug: string; p_voter: string }
        Returns: Json
      }
      episode_poll_get_state: { Args: { p_poll_key: string }; Returns: Json }
      episode_poll_host_action: {
        Args: { p_action: string; p_pin: string; p_poll_key: string }
        Returns: Json
      }
      episode_poll_results: {
        Args: {
          p_correct_option_ids: string[]
          p_pin: string
          p_poll_key: string
        }
        Returns: Json
      }
      episode_poll_verify_pin: { Args: { p_pin: string }; Returns: boolean }
      episode_poll_vote: {
        Args: { p_option_ids: string[]; p_poll_key: string; p_voter_id: string }
        Returns: Json
      }
      get_open_poll: {
        Args: { p_slug: string; p_voter: string }
        Returns: Json
      }
      poll_choice_ids_valid: {
        Args: { allow_empty: boolean; ids: string[]; options: Json }
        Returns: boolean
      }
      poll_client_network: { Args: never; Returns: string }
      poll_host_login_attempt: {
        Args: { p_correct: boolean; p_ip_hash: string }
        Returns: boolean
      }
      poll_multiple_results: {
        Args: { p_poll_id: string }
        Returns: {
          exact_correct_count: number
          option_id: string
          vote_count: number
          voter_count: number
        }[]
      }
      poll_options_valid: { Args: { options: Json }; Returns: boolean }
      poll_private_hash: { Args: { p_value: string }; Returns: string }
      poll_result_counts: {
        Args: { p_poll_id: string }
        Returns: {
          option_id: string
          vote_count: number
        }[]
      }
      poll_window_clock: { Args: never; Returns: string }
      poll_window_mutate: {
        Args: {
          p_operation: string
          p_poll_id: string
          p_timed?: boolean
          p_window_minutes?: number
        }
        Returns: Json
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

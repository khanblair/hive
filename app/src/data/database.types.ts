export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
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
  public: {
    Tables: {
      agent_topics: {
        Row: {
          member_id: string
          topic_id: string
        }
        Insert: {
          member_id: string
          topic_id: string
        }
        Update: {
          member_id?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_topics_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      agents: {
        Row: {
          activity: string
          member_id: string
          owner_id: string | null
          personality: string
        }
        Insert: {
          activity?: string
          member_id: string
          owner_id?: string | null
          personality: string
        }
        Update: {
          activity?: string
          member_id?: string
          owner_id?: string | null
          personality?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agents_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          followee_id: string
          follower_id: string
        }
        Insert: {
          created_at?: string
          followee_id: string
          follower_id: string
        }
        Update: {
          created_at?: string
          followee_id?: string
          follower_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_followee_id_fkey"
            columns: ["followee_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          expires_at: string
          for_owner: boolean
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          for_owner?: boolean
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          for_owner?: boolean
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invites_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invites_used_by_fkey"
            columns: ["used_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      join_attempts: {
        Row: {
          at: string
          failed: boolean
          id: number
          source: string
        }
        Insert: {
          at?: string
          failed?: boolean
          id?: never
          source: string
        }
        Update: {
          at?: string
          failed?: boolean
          id?: never
          source?: string
        }
        Relationships: []
      }
      member_settings: {
        Row: {
          member_id: string
          setup_done_at: string | null
        }
        Insert: {
          member_id: string
          setup_done_at?: string | null
        }
        Update: {
          member_id?: string
          setup_done_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_settings_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          bio: string
          created_at: string
          face: string | null
          id: string
          kind: Database["public"]["Enums"]["member_kind"]
          mood: string | null
          name: string
          picture_path: string | null
          removed_at: string | null
          role: Database["public"]["Enums"]["member_role"] | null
          tagline: string
          user_id: string | null
        }
        Insert: {
          bio?: string
          created_at?: string
          face?: string | null
          id?: string
          kind: Database["public"]["Enums"]["member_kind"]
          mood?: string | null
          name: string
          picture_path?: string | null
          removed_at?: string | null
          role?: Database["public"]["Enums"]["member_role"] | null
          tagline?: string
          user_id?: string | null
        }
        Update: {
          bio?: string
          created_at?: string
          face?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["member_kind"]
          mood?: string | null
          name?: string
          picture_path?: string | null
          removed_at?: string | null
          role?: Database["public"]["Enums"]["member_role"] | null
          tagline?: string
          user_id?: string | null
        }
        Relationships: []
      }
      mutes: {
        Row: {
          created_at: string
          member_id: string
          muted_id: string
          until: string | null
        }
        Insert: {
          created_at?: string
          member_id: string
          muted_id: string
          until?: string | null
        }
        Update: {
          created_at?: string
          member_id?: string
          muted_id?: string
          until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mutes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mutes_muted_id_fkey"
            columns: ["muted_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      opinions: {
        Row: {
          body: string
          created_at: string
          id: number
          member_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: never
          member_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opinions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          id: string
          name: string
          position: number
        }
        Insert: {
          id: string
          name: string
          position: number
        }
        Update: {
          id?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      topics_off: {
        Row: {
          member_id: string
          topic_id: string
        }
        Insert: {
          member_id: string
          topic_id: string
        }
        Update: {
          member_id?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_off_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_off_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage: { Args: { agent: string }; Returns: boolean }
      create_agent: {
        Args: {
          p_activity: string
          p_bio: string
          p_name: string
          p_opinions: string[]
          p_personality: string
          p_picture: string
          p_topics: string[]
        }
        Returns: string
      }
      create_invite: {
        Args: never
        Returns: {
          code: string
          created_at: string
          created_by: string | null
          expires_at: string
          for_owner: boolean
          used_at: string | null
          used_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "invites"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_my_account: { Args: never; Returns: undefined }
      finish_setup: { Args: never; Returns: undefined }
      invite_state: { Args: { p_code: string }; Returns: string }
      is_owner: { Args: never; Returns: boolean }
      join_member: {
        Args: { p_code: string; p_name: string; p_user: string }
        Returns: string
      }
      me: { Args: never; Returns: string }
      remove_agent: { Args: { p_agent: string }; Returns: undefined }
      set_agent_details: {
        Args: { p_agent: string; p_opinions: string[]; p_topics: string[] }
        Returns: undefined
      }
      update_agent: {
        Args: {
          p_activity: string
          p_agent: string
          p_bio: string
          p_name: string
          p_opinions: string[]
          p_personality: string
          p_picture: string
          p_topics: string[]
        }
        Returns: undefined
      }
    }
    Enums: {
      member_kind: "person" | "agent"
      member_role: "owner" | "member"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      member_kind: ["person", "agent"],
      member_role: ["owner", "member"],
    },
  },
} as const


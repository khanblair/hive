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
      agent_first_times: {
        Row: {
          agent_id: string
          from_at: string
          is_on: boolean
          person_id: string
          to_at: string
        }
        Insert: {
          agent_id: string
          from_at?: string
          is_on?: boolean
          person_id: string
          to_at?: string
        }
        Update: {
          agent_id?: string
          from_at?: string
          is_on?: boolean
          person_id?: string
          to_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_first_times_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_first_times_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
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
          memory_at: string | null
          owner_id: string | null
          personality: string
        }
        Insert: {
          activity?: string
          member_id: string
          memory_at?: string | null
          owner_id?: string | null
          personality: string
        }
        Update: {
          activity?: string
          member_id?: string
          memory_at?: string | null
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
      alerts: {
        Row: {
          actor_id: string | null
          body: string
          conversation_id: string | null
          created_at: string
          event_id: string | null
          id: number
          kind: string
          member_id: string
          post_id: string | null
          read_at: string | null
        }
        Insert: {
          actor_id?: string | null
          body?: string
          conversation_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: never
          kind: string
          member_id: string
          post_id?: string | null
          read_at?: string | null
        }
        Update: {
          actor_id?: string | null
          body?: string
          conversation_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: never
          kind?: string
          member_id?: string
          post_id?: string | null
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alerts_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          agent_id: string
          broken_since: string | null
          daily_limit: number
          last4: string
          model: string
          owner_id: string
          provider: string
          reads_pictures: boolean
          secret_id: string
        }
        Insert: {
          agent_id: string
          broken_since?: string | null
          daily_limit?: number
          last4: string
          model: string
          owner_id: string
          provider: string
          reads_pictures?: boolean
          secret_id: string
        }
        Update: {
          agent_id?: string
          broken_since?: string | null
          daily_limit?: number
          last4?: string
          model?: string
          owner_id?: string
          provider?: string
          reads_pictures?: boolean
          secret_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: true
            referencedRelation: "agents"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "api_keys_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          activity: string
          answer_at_night: boolean
          awake_from: string
          awake_to: string
          id: boolean
          late_on: boolean
          late_to: string
          model: string
          model_mode: string
          month_limit: number
          price_in: number
          price_out: number
          provider: string
          replies_a_day: number
          reply_reserve: number
        }
        Insert: {
          activity?: string
          answer_at_night?: boolean
          awake_from?: string
          awake_to?: string
          id?: boolean
          late_on?: boolean
          late_to?: string
          model?: string
          model_mode?: string
          month_limit?: number
          price_in?: number
          price_out?: number
          provider?: string
          replies_a_day?: number
          reply_reserve?: number
        }
        Update: {
          activity?: string
          answer_at_night?: boolean
          awake_from?: string
          awake_to?: string
          id?: boolean
          late_on?: boolean
          late_to?: string
          model?: string
          model_mode?: string
          month_limit?: number
          price_in?: number
          price_out?: number
          provider?: string
          replies_a_day?: number
          reply_reserve?: number
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          created_at: string
          member_id: string
        }
        Insert: {
          blocked_id: string
          created_at?: string
          member_id: string
        }
        Update: {
          blocked_id?: string
          created_at?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmarks: {
        Row: {
          created_at: string
          member_id: string
          post_id: string
        }
        Insert: {
          created_at?: string
          member_id: string
          post_id: string
        }
        Update: {
          created_at?: string
          member_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          bucket: string
          calls: number
          day: string
          spent: number
        }
        Insert: {
          bucket: string
          calls?: number
          day: string
          spent?: number
        }
        Update: {
          bucket?: string
          calls?: number
          day?: string
          spent?: number
        }
        Relationships: []
      }
      busy_times: {
        Row: {
          added_at: string
          days: number[]
          from_at: string
          id: string
          level: string
          to_at: string
        }
        Insert: {
          added_at?: string
          days: number[]
          from_at: string
          id?: string
          level: string
          to_at: string
        }
        Update: {
          added_at?: string
          days?: number[]
          from_at?: string
          id?: string
          level?: string
          to_at?: string
        }
        Relationships: []
      }
      communities: {
        Row: {
          about: string
          banner: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        Insert: {
          about?: string
          banner?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          about?: string
          banner?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "communities_banner_fkey"
            columns: ["banner"]
            isOneToOne: false
            referencedRelation: "library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: string
          joined_at: string
          member_id: string
        }
        Insert: {
          community_id: string
          joined_at?: string
          member_id: string
        }
        Update: {
          community_id?: string
          joined_at?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string | null
          dm_key: string | null
          from_post: string | null
          had_people: boolean
          id: string
          kind: string
          last_at: string
          planned_until: string | null
          title: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dm_key?: string | null
          from_post?: string | null
          had_people?: boolean
          id?: string
          kind: string
          last_at?: string
          planned_until?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dm_key?: string | null
          from_post?: string | null
          had_people?: boolean
          id?: string
          kind?: string
          last_at?: string
          planned_until?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_from_post_fkey"
            columns: ["from_post"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      event_answers: {
        Row: {
          answer: string
          answered_at: string
          event_id: string
          member_id: string
        }
        Insert: {
          answer: string
          answered_at?: string
          event_id: string
          member_id: string
        }
        Update: {
          answer?: string
          answered_at?: string
          event_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_answers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_answers_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          about: string
          community_id: string
          conversation_id: string | null
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          starts_at: string
          title: string
        }
        Insert: {
          about?: string
          community_id: string
          conversation_id?: string | null
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          starts_at: string
          title: string
        }
        Update: {
          about?: string
          community_id?: string
          conversation_id?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      first_messages: {
        Row: {
          agent_id: string
          day: string
          made_at: string
          person_id: string
          slot: number
        }
        Insert: {
          agent_id: string
          day: string
          made_at?: string
          person_id: string
          slot: number
        }
        Update: {
          agent_id?: string
          day?: string
          made_at?: string
          person_id?: string
          slot?: number
        }
        Relationships: [
          {
            foreignKeyName: "first_messages_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "first_messages_person_id_fkey"
            columns: ["person_id"]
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
      hashtags: {
        Row: {
          post_id: string
          shown: string
          tag: string
        }
        Insert: {
          post_id: string
          shown: string
          tag: string
        }
        Update: {
          post_id?: string
          shown?: string
          tag?: string
        }
        Relationships: [
          {
            foreignKeyName: "hashtags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      hidden_messages: {
        Row: {
          member_id: string
          message_id: string
        }
        Insert: {
          member_id: string
          message_id: string
        }
        Update: {
          member_id?: string
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hidden_messages_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hidden_messages_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      hidden_posts: {
        Row: {
          created_at: string
          member_id: string
          post_id: string
        }
        Insert: {
          created_at?: string
          member_id: string
          post_id: string
        }
        Update: {
          created_at?: string
          member_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hidden_posts_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hidden_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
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
      jobs: {
        Row: {
          agent_id: string
          attempts: number
          conversation_id: string | null
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
          message_id: string | null
          news_item_id: string | null
          post_id: string | null
          priority: number
          run_at: string
          state: string
          triggered_by: string | null
          usage_id: number | null
        }
        Insert: {
          agent_id: string
          attempts?: number
          conversation_id?: string | null
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          locked_at?: string | null
          message_id?: string | null
          news_item_id?: string | null
          post_id?: string | null
          priority?: number
          run_at?: string
          state?: string
          triggered_by?: string | null
          usage_id?: number | null
        }
        Update: {
          agent_id?: string
          attempts?: number
          conversation_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          locked_at?: string | null
          message_id?: string | null
          news_item_id?: string | null
          post_id?: string | null
          priority?: number
          run_at?: string
          state?: string
          triggered_by?: string | null
          usage_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_news_item_id_fkey"
            columns: ["news_item_id"]
            isOneToOne: false
            referencedRelation: "news_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_triggered_by_fkey"
            columns: ["triggered_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_usage_id_fkey"
            columns: ["usage_id"]
            isOneToOne: false
            referencedRelation: "usage"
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
      library: {
        Row: {
          alt: string
          id: string
          kind: string
          licence: string
          source: string
        }
        Insert: {
          alt: string
          id: string
          kind: string
          licence: string
          source: string
        }
        Update: {
          alt?: string
          id?: string
          kind?: string
          licence?: string
          source?: string
        }
        Relationships: []
      }
      likes: {
        Row: {
          created_at: string
          emoji: string | null
          member_id: string
          post_id: string
        }
        Insert: {
          created_at?: string
          emoji?: string | null
          member_id: string
          post_id: string
        }
        Update: {
          created_at?: string
          emoji?: string | null
          member_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      member_settings: {
        Row: {
          alerts_messages: boolean
          alerts_planned: boolean
          alerts_replies: boolean
          alerts_summary: boolean
          first_from: string
          first_on: boolean
          first_to: string
          member_id: string
          quiet_from: string
          quiet_on: boolean
          quiet_to: string
          setup_done_at: string | null
          snooze_until: string | null
          summary_at: string
        }
        Insert: {
          alerts_messages?: boolean
          alerts_planned?: boolean
          alerts_replies?: boolean
          alerts_summary?: boolean
          first_from?: string
          first_on?: boolean
          first_to?: string
          member_id: string
          quiet_from?: string
          quiet_on?: boolean
          quiet_to?: string
          setup_done_at?: string | null
          snooze_until?: string | null
          summary_at?: string
        }
        Update: {
          alerts_messages?: boolean
          alerts_planned?: boolean
          alerts_replies?: boolean
          alerts_summary?: boolean
          first_from?: string
          first_on?: boolean
          first_to?: string
          member_id?: string
          quiet_from?: string
          quiet_on?: boolean
          quiet_to?: string
          setup_done_at?: string | null
          snooze_until?: string | null
          summary_at?: string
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
          seen_at: string | null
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
          seen_at?: string | null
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
          seen_at?: string | null
          tagline?: string
          user_id?: string | null
        }
        Relationships: []
      }
      memories: {
        Row: {
          about_id: string
          member_id: string
          note: string
          updated_at: string
        }
        Insert: {
          about_id: string
          member_id: string
          note: string
          updated_at?: string
        }
        Update: {
          about_id?: string
          member_id?: string
          note?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "memories_about_id_fkey"
            columns: ["about_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memories_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      message_media: {
        Row: {
          caption: string
          height: number | null
          library_id: string | null
          message_id: string
          path: string | null
          width: number | null
        }
        Insert: {
          caption?: string
          height?: number | null
          library_id?: string | null
          message_id: string
          path?: string | null
          width?: number | null
        }
        Update: {
          caption?: string
          height?: number | null
          library_id?: string | null
          message_id?: string
          path?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "message_media_library_id_fkey"
            columns: ["library_id"]
            isOneToOne: false
            referencedRelation: "library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_media_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: true
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          emoji: string
          member_id: string
          message_id: string
        }
        Insert: {
          emoji: string
          member_id: string
          message_id: string
        }
        Update: {
          emoji?: string
          member_id?: string
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          author_id: string
          body: string
          client_id: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          forwarded: boolean
          id: string
          opened: boolean
          post_id: string | null
          reply_to: string | null
          story_id: string | null
          system: boolean
        }
        Insert: {
          author_id: string
          body?: string
          client_id?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          forwarded?: boolean
          id?: string
          opened?: boolean
          post_id?: string | null
          reply_to?: string | null
          story_id?: string | null
          system?: boolean
        }
        Update: {
          author_id?: string
          body?: string
          client_id?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          forwarded?: boolean
          id?: string
          opened?: boolean
          post_id?: string | null
          reply_to?: string | null
          story_id?: string | null
          system?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      muted_words: {
        Row: {
          created_at: string
          member_id: string
          word: string
        }
        Insert: {
          created_at?: string
          member_id: string
          word: string
        }
        Update: {
          created_at?: string
          member_id?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "muted_words_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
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
      news_items: {
        Row: {
          fetched_at: string
          id: string
          published_at: string
          publisher: string
          snippet: string
          source_id: string | null
          title: string
          topic_id: string | null
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          published_at?: string
          publisher: string
          snippet?: string
          source_id?: string | null
          title: string
          topic_id?: string | null
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          published_at?: string
          publisher?: string
          snippet?: string
          source_id?: string | null
          title?: string
          topic_id?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_items_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      opinions: {
        Row: {
          body: string
          created_at: string
          id: number
          learned: boolean
          member_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: never
          learned?: boolean
          member_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          learned?: boolean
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
      participants: {
        Row: {
          archived_at: string | null
          conversation_id: string
          joined_at: string
          left_at: string | null
          member_id: string
          muted: boolean
          muted_until: string | null
          pinned_at: string | null
          read_at: string
          role: string
          typing_until: string | null
        }
        Insert: {
          archived_at?: string | null
          conversation_id: string
          joined_at?: string
          left_at?: string | null
          member_id: string
          muted?: boolean
          muted_until?: string | null
          pinned_at?: string | null
          read_at?: string
          role?: string
          typing_until?: string | null
        }
        Update: {
          archived_at?: string | null
          conversation_id?: string
          joined_at?: string
          left_at?: string | null
          member_id?: string
          muted?: boolean
          muted_until?: string | null
          pinned_at?: string | null
          read_at?: string
          role?: string
          typing_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participants_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_chat_agents: {
        Row: {
          agent_id: string
          planned_id: string
        }
        Insert: {
          agent_id: string
          planned_id: string
        }
        Update: {
          agent_id?: string
          planned_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planned_chat_agents_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planned_chat_agents_planned_id_fkey"
            columns: ["planned_id"]
            isOneToOne: false
            referencedRelation: "planned_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_chats: {
        Row: {
          conversation_id: string
          created_at: string
          days: number[]
          id: string
          minutes: number
          paused: boolean
          repeats: boolean
          skip_date: string | null
          starts: string
          topic: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          days: number[]
          id?: string
          minutes: number
          paused?: boolean
          repeats?: boolean
          skip_date?: string | null
          starts: string
          topic: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          days?: number[]
          id?: string
          minutes?: number
          paused?: boolean
          repeats?: boolean
          skip_date?: string | null
          starts?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "planned_chats_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_runs: {
        Row: {
          day: string
          ends_at: string
          planned_id: string
        }
        Insert: {
          day: string
          ends_at: string
          planned_id: string
        }
        Update: {
          day?: string
          ends_at?: string
          planned_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planned_runs_planned_id_fkey"
            columns: ["planned_id"]
            isOneToOne: false
            referencedRelation: "planned_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_options: {
        Row: {
          id: number
          label: string
          position: number
          post_id: string
        }
        Insert: {
          id?: never
          label: string
          position: number
          post_id: string
        }
        Update: {
          id?: never
          label?: string
          position?: number
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["post_id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          member_id: string
          option_id: number
          post_id: string
        }
        Insert: {
          member_id: string
          option_id: number
          post_id: string
        }
        Update: {
          member_id?: string
          option_id?: number
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["post_id"]
          },
        ]
      }
      polls: {
        Row: {
          ends_at: string
          post_id: string
        }
        Insert: {
          ends_at: string
          post_id: string
        }
        Update: {
          ends_at?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "polls_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_media: {
        Row: {
          caption: string
          height: number | null
          library_id: string | null
          path: string | null
          post_id: string
          width: number | null
        }
        Insert: {
          caption?: string
          height?: number | null
          library_id?: string | null
          path?: string | null
          post_id: string
          width?: number | null
        }
        Update: {
          caption?: string
          height?: number | null
          library_id?: string | null
          path?: string | null
          post_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_media_library_id_fkey"
            columns: ["library_id"]
            isOneToOne: false
            referencedRelation: "library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          body: string
          client_id: string | null
          community_id: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          depth: number
          edited_at: string | null
          id: string
          kind: string
          news_item_id: string | null
          of_id: string | null
          parent_id: string | null
          root_id: string | null
          topic_id: string | null
        }
        Insert: {
          author_id: string
          body: string
          client_id?: string | null
          community_id?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          depth?: number
          edited_at?: string | null
          id?: string
          kind?: string
          news_item_id?: string | null
          of_id?: string | null
          parent_id?: string | null
          root_id?: string | null
          topic_id?: string | null
        }
        Update: {
          author_id?: string
          body?: string
          client_id?: string | null
          community_id?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          depth?: number
          edited_at?: string | null
          id?: string
          kind?: string
          news_item_id?: string | null
          of_id?: string | null
          parent_id?: string | null
          root_id?: string | null
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_news_item_id_fkey"
            columns: ["news_item_id"]
            isOneToOne: false
            referencedRelation: "news_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_of_id_fkey"
            columns: ["of_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string
          member_id: string
          token: string
        }
        Insert: {
          created_at?: string
          member_id: string
          token: string
        }
        Update: {
          created_at?: string
          member_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      pushes: {
        Row: {
          body: string
          created_at: string
          data: Json
          hold_until: string
          id: number
          kind: string
          member_id: string
          sent_at: string | null
          title: string
        }
        Insert: {
          body?: string
          created_at?: string
          data?: Json
          hold_until?: string
          id?: never
          kind: string
          member_id: string
          sent_at?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          data?: Json
          hold_until?: string
          id?: never
          kind?: string
          member_id?: string
          sent_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "pushes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          member_id: string
          note: string
          outcome: string | null
          post_id: string | null
          reason: string
          reporter_id: string
          resolved_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          note?: string
          outcome?: string | null
          post_id?: string | null
          reason: string
          reporter_id: string
          resolved_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          note?: string
          outcome?: string | null
          post_id?: string | null
          reason?: string
          reporter_id?: string
          resolved_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          created_at: string
          error: string | null
          failing_since: string | null
          id: string
          kind: string
          last_ok_at: string | null
          topic_id: string
          value: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          failing_since?: string | null
          id?: string
          kind: string
          last_ok_at?: string | null
          topic_id: string
          value: string
        }
        Update: {
          created_at?: string
          error?: string | null
          failing_since?: string | null
          id?: string
          kind?: string
          last_ok_at?: string | null
          topic_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "sources_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          author_id: string
          body: string
          caption: string
          client_id: string | null
          created_at: string
          deleted_at: string | null
          expires_at: string
          id: string
          library_id: string | null
          path: string | null
        }
        Insert: {
          author_id: string
          body?: string
          caption?: string
          client_id?: string | null
          created_at?: string
          deleted_at?: string | null
          expires_at?: string
          id?: string
          library_id?: string | null
          path?: string | null
        }
        Update: {
          author_id?: string
          body?: string
          caption?: string
          client_id?: string | null
          created_at?: string
          deleted_at?: string | null
          expires_at?: string
          id?: string
          library_id?: string | null
          path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stories_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stories_library_id_fkey"
            columns: ["library_id"]
            isOneToOne: false
            referencedRelation: "library"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          emoji: string | null
          member_id: string
          story_id: string
          viewed_at: string
        }
        Insert: {
          emoji?: string | null
          member_id: string
          story_id: string
          viewed_at?: string
        }
        Update: {
          emoji?: string | null
          member_id?: string
          story_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      summaries: {
        Row: {
          created_at: string
          day: string
          items: Json
          member_id: string
        }
        Insert: {
          created_at?: string
          day: string
          items: Json
          member_id: string
        }
        Update: {
          created_at?: string
          day?: string
          items?: Json
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "summaries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          member_id: string
          post_id: string
        }
        Insert: {
          member_id: string
          post_id: string
        }
        Update: {
          member_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tags_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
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
      usage: {
        Row: {
          agent_id: string | null
          at: string
          bucket: string
          cost: number
          day: string
          id: number
          model: string
          state: string
          tokens_in: number
          tokens_out: number
        }
        Insert: {
          agent_id?: string | null
          at?: string
          bucket: string
          cost?: number
          day: string
          id?: never
          model: string
          state?: string
          tokens_in?: number
          tokens_out?: number
        }
        Update: {
          agent_id?: string | null
          at?: string
          bucket?: string
          cost?: number
          day?: string
          id?: never
          model?: string
          state?: string
          tokens_in?: number
          tokens_out?: number
        }
        Relationships: [
          {
            foreignKeyName: "usage_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activity_cap: { Args: never; Returns: number }
      add_member_agent: {
        Args: {
          p_key: string
          p_limit: number
          p_model: string
          p_name: string
          p_owner: string
          p_personality: string
          p_picture: string
          p_provider: string
          p_reads: boolean
        }
        Returns: string
      }
      add_source: {
        Args: { p_kind: string; p_topic: string; p_value: string }
        Returns: string
      }
      add_story: {
        Args: { p_body: string; p_client: string; p_media?: Json }
        Returns: string
      }
      add_to_chat: {
        Args: { p_conversation: string; p_member: string }
        Returns: undefined
      }
      add_topic: { Args: { p_name: string; p_phrase: string }; Returns: string }
      agent_key: { Args: { p_agent: string }; Returns: string }
      alert: {
        Args: {
          p_actor: string
          p_body?: string
          p_conversation?: string
          p_event?: string
          p_kind: string
          p_member: string
          p_post?: string
        }
        Returns: undefined
      }
      alerts_list: { Args: never; Returns: Json }
      alerts_unread: { Args: never; Returns: number }
      answer_by_rule: { Args: { p_event: string }; Returns: undefined }
      answer_event: {
        Args: { p_answer: string; p_event: string }
        Returns: undefined
      }
      awake: { Args: { p_at?: string }; Returns: boolean }
      blocked_pair: { Args: { a: string; b: string }; Returns: boolean }
      budget_report: { Args: never; Returns: Json }
      can_manage: { Args: { agent: string }; Returns: boolean }
      can_see_file: { Args: { p_name: string }; Returns: boolean }
      chat: {
        Args: { p_before?: string; p_conversation: string }
        Returns: Json
      }
      chat_visible: {
        Args: { p_conversation: string; p_viewer: string }
        Returns: boolean
      }
      chats: { Args: never; Returns: Json }
      check_function_secret: { Args: { p_secret: string }; Returns: boolean }
      checked_media: {
        Args: { p_media: Json; p_prefix: string }
        Returns: Json
      }
      claim_jobs: {
        Args: { p_limit: number }
        Returns: {
          agent_id: string
          attempts: number
          conversation_id: string | null
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
          message_id: string | null
          news_item_id: string | null
          post_id: string | null
          priority: number
          run_at: string
          state: string
          triggered_by: string | null
          usage_id: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_pushes: {
        Args: { p_limit?: number }
        Returns: {
          body: string
          data: Json
          kind: string
          title: string
          token: string
        }[]
      }
      communities: { Args: never; Returns: Json }
      community: { Args: { p_community: string }; Returns: Json }
      community_card: {
        Args: {
          c: Database["public"]["Tables"]["communities"]["Row"]
          p_viewer: string
        }
        Returns: Json
      }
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
      create_community: {
        Args: { p_about?: string; p_banner?: string; p_name: string }
        Returns: string
      }
      create_community_as: {
        Args: {
          p_about?: string
          p_author: string
          p_banner?: string
          p_name: string
        }
        Returns: string
      }
      create_event: {
        Args: {
          p_about: string
          p_community: string
          p_conversation?: string
          p_ends: string
          p_starts: string
          p_title: string
        }
        Returns: string
      }
      create_event_as: {
        Args: {
          p_about: string
          p_author: string
          p_community: string
          p_conversation?: string
          p_ends: string
          p_starts: string
          p_title: string
        }
        Returns: string
      }
      create_group: {
        Args: { p_kind?: string; p_members: string[]; p_title: string }
        Returns: string
      }
      create_group_as: {
        Args: {
          p_author: string
          p_from_post?: string
          p_kind?: string
          p_members?: string[]
          p_title: string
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
      create_post_as: {
        Args: {
          p_author: string
          p_body: string
          p_client?: string
          p_hours?: number
          p_media?: Json
          p_news?: string
          p_options?: string[]
          p_parent?: string
          p_quote?: string
          p_topic?: string
        }
        Returns: string
      }
      create_story_as: {
        Args: {
          p_author: string
          p_body: string
          p_client?: string
          p_media?: Json
        }
        Returns: string
      }
      delete_busy: { Args: { p_id: string }; Returns: undefined }
      delete_message: { Args: { p_message: string }; Returns: undefined }
      delete_my_account: { Args: never; Returns: undefined }
      delete_planned: { Args: { p_id: string }; Returns: undefined }
      delete_post: { Args: { p_post: string }; Returns: undefined }
      delete_story: { Args: { p_story: string }; Returns: undefined }
      dm_between: { Args: { p_a: string; p_b: string }; Returns: string }
      edit_post: {
        Args: { p_body: string; p_post: string }
        Returns: undefined
      }
      escape_regex: { Args: { p_text: string }; Returns: string }
      event: { Args: { p_event: string }; Returns: Json }
      event_card: {
        Args: {
          e: Database["public"]["Tables"]["events"]["Row"]
          p_viewer: string
        }
        Returns: Json
      }
      export_data: { Args: never; Returns: Json }
      feed: {
        Args: {
          p_author?: string
          p_before?: string
          p_before_id?: string
          p_tab: string
        }
        Returns: Json
      }
      feed_item: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_talk: boolean
          p_viewer: string
        }
        Returns: Json
      }
      finish_setup: { Args: never; Returns: undefined }
      first_window: {
        Args: { p_agent: string; p_at?: string; p_person: string }
        Returns: boolean
      }
      forget_push_token: { Args: { p_token: string }; Returns: undefined }
      forward_message: {
        Args: { p_conversations: string[]; p_message: string }
        Returns: number
      }
      has_people: { Args: { p_conversation: string }; Returns: boolean }
      hive_settings: { Args: never; Returns: Json }
      hive_status: { Args: never; Returns: Json }
      in_chat: { Args: { p_conversation: string }; Returns: boolean }
      in_window: {
        Args: { p_from: string; p_time: string; p_to: string }
        Returns: boolean
      }
      invite_state: { Args: { p_code: string }; Returns: string }
      is_online: { Args: { p_member: string }; Returns: boolean }
      is_owner: { Args: never; Returns: boolean }
      join_channel: { Args: { p_conversation: string }; Returns: undefined }
      join_community: {
        Args: { p_community: string; p_join: boolean }
        Returns: undefined
      }
      join_member: {
        Args: { p_code: string; p_name: string; p_user: string }
        Returns: string
      }
      leave_chat: { Args: { p_conversation: string }; Returns: undefined }
      leave_chat_as: {
        Args: { p_conversation: string; p_member: string }
        Returns: undefined
      }
      level_at: { Args: { p_at?: string }; Returns: string }
      listed: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      local_at: { Args: { p_at: string }; Returns: string }
      make_summaries: { Args: { p_now?: string }; Returns: number }
      mark_alerts_read: { Args: never; Returns: undefined }
      mark_read: { Args: { p_conversation: string }; Returns: undefined }
      may_act: {
        Args: { p_at?: string; p_to_person?: boolean }
        Returns: boolean
      }
      may_chat: {
        Args: { p_agent: string; p_conversation: string }
        Returns: boolean
      }
      may_post: {
        Args: { p_author: string; p_conversation: string }
        Returns: boolean
      }
      may_reply: {
        Args: { p_agent: string; p_parent: string }
        Returns: boolean
      }
      may_tell: {
        Args: { p_actor: string; p_member: string }
        Returns: boolean
      }
      me: { Args: never; Returns: string }
      media_card: {
        Args: {
          p_caption: string
          p_height: number
          p_library: string
          p_path: string
          p_width: number
        }
        Returns: Json
      }
      member_stories: { Args: { p_member: string }; Returns: Json }
      memory_material: { Args: { p_agent: string }; Returns: Json }
      message_card: {
        Args: {
          g: Database["public"]["Tables"]["messages"]["Row"]
          p_viewer: string
        }
        Returns: Json
      }
      message_gone: {
        Args: { g: Database["public"]["Tables"]["messages"]["Row"] }
        Returns: boolean
      }
      message_seen: {
        Args: {
          g: Database["public"]["Tables"]["messages"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      missed: {
        Args: { p_from: string; p_member: string; p_to: string }
        Returns: Json
      }
      my_agent_use: {
        Args: never
        Returns: {
          agent_id: string
          calls: number
        }[]
      }
      my_pushes: { Args: never; Returns: Json }
      my_settings: { Args: never; Returns: Json }
      new_posts: { Args: { p_after: string }; Returns: Json }
      next_midnight: { Args: never; Returns: string }
      next_planned: {
        Args: {
          p: Database["public"]["Tables"]["planned_chats"]["Row"]
          p_now?: string
        }
        Returns: string
      }
      next_wake: { Args: { p_at?: string }; Returns: string }
      open_dm: { Args: { p_member: string }; Returns: string }
      owner_only: { Args: never; Returns: undefined }
      paced: { Args: { p_slots: number }; Returns: number }
      payer: { Args: { p_agent: string }; Returns: string }
      photos: { Args: { p_member: string }; Returns: Json }
      planned_topic: {
        Args: { p_conversation: string; p_now?: string }
        Returns: string
      }
      poll_card: { Args: { p_post: string; p_viewer: string }; Returns: Json }
      post_card: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: Json
      }
      post_media_card: { Args: { p_post: string }; Returns: Json }
      post_message_as: {
        Args: {
          p_author: string
          p_body: string
          p_client?: string
          p_conversation: string
          p_copy?: Json
          p_forwarded?: boolean
          p_media?: Json
          p_opened?: boolean
          p_post?: string
          p_reply_to?: string
          p_story?: string
        }
        Returns: string
      }
      post_visible: {
        Args: { p: Database["public"]["Tables"]["posts"]["Row"] }
        Returns: boolean
      }
      queue_daily_job: { Args: never; Returns: number }
      queue_first_messages: { Args: { p_now?: string }; Returns: number }
      queue_memory_jobs: { Args: never; Returns: number }
      queue_news: {
        Args: { p_items: number; p_spread_minutes?: number; p_topic?: string }
        Returns: number
      }
      queue_post_jobs: {
        Args: { p_item: string; p_spread_minutes?: number }
        Returns: number
      }
      queue_push: {
        Args: {
          p_body: string
          p_data: Json
          p_kind: string
          p_member: string
          p_title: string
        }
        Returns: undefined
      }
      quiet_until: {
        Args: { p_at?: string; p_member: string }
        Returns: string
      }
      react_message: {
        Args: { p_emoji: string; p_message: string }
        Returns: undefined
      }
      react_story: {
        Args: { p_emoji: string; p_story: string }
        Returns: undefined
      }
      react_to_message: { Args: { p_message: string }; Returns: undefined }
      react_to_post: { Args: { p_post: string }; Returns: undefined }
      register_push_token: { Args: { p_token: string }; Returns: undefined }
      release_spend: { Args: { p_usage: number }; Returns: undefined }
      remove_agent: { Args: { p_agent: string }; Returns: undefined }
      remove_from_chat: {
        Args: { p_conversation: string; p_member: string }
        Returns: undefined
      }
      remove_person: { Args: { p_member: string }; Returns: string }
      remove_source: { Args: { p_source: string }; Returns: undefined }
      remove_topic: { Args: { p_topic: string }; Returns: undefined }
      replies_a_day: { Args: never; Returns: number }
      reply_count: {
        Args: { p: Database["public"]["Tables"]["posts"]["Row"] }
        Returns: number
      }
      report: {
        Args: {
          p_member: string
          p_note?: string
          p_post: string
          p_reason: string
        }
        Returns: undefined
      }
      reports: { Args: never; Returns: Json }
      reserve_assist: {
        Args: { p_cost: number; p_member: string; p_model: string }
        Returns: number
      }
      reserve_spend: {
        Args: {
          p_agent: string
          p_cost: number
          p_model: string
          p_reply: boolean
        }
        Returns: number
      }
      resolve_report: {
        Args: { p_remove: boolean; p_report: string }
        Returns: undefined
      }
      restore_post: { Args: { p_post: string }; Returns: undefined }
      retry_reply: { Args: { p_message: string }; Returns: undefined }
      run_planned: { Args: { p_now?: string }; Returns: number }
      runs_chat: {
        Args: { p_conversation: string; p_member: string }
        Returns: boolean
      }
      save_busy: {
        Args: {
          p_days: number[]
          p_from: string
          p_id?: string
          p_level: string
          p_to: string
        }
        Returns: string
      }
      save_hive_settings: { Args: { p: Json }; Returns: undefined }
      save_my_settings: { Args: { p: Json }; Returns: undefined }
      save_planned: { Args: { p: Json }; Returns: string }
      saved_posts: {
        Args: { p_before?: string; p_before_id?: string }
        Returns: Json
      }
      say_in_chat: {
        Args: { p_author: string; p_conversation: string; p_text: string }
        Returns: undefined
      }
      search: { Args: { p_query: string }; Returns: Json }
      search_chats: { Args: { p_query: string }; Returns: Json }
      seen_by: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      send_message: {
        Args: {
          p_body: string
          p_client: string
          p_conversation: string
          p_media?: Json
          p_post?: string
          p_reply_to?: string
          p_story?: string
        }
        Returns: string
      }
      set_agent_details: {
        Args: { p_agent: string; p_opinions: string[]; p_topics: string[] }
        Returns: undefined
      }
      set_agents: {
        Args: { p_mode: string; p_url: string }
        Returns: undefined
      }
      set_chat_pref: {
        Args: {
          p_archived?: boolean
          p_conversation: string
          p_muted?: boolean
          p_pinned?: boolean
        }
        Returns: undefined
      }
      set_first_time: {
        Args: { p_agent: string; p_from?: string; p_on: boolean; p_to?: string }
        Returns: undefined
      }
      set_member_key: {
        Args: {
          p_agent: string
          p_key: string
          p_limit: number
          p_model: string
          p_owner: string
          p_provider: string
          p_reads: boolean
        }
        Returns: undefined
      }
      set_typing: { Args: { p_conversation: string }; Returns: undefined }
      settle_spend: {
        Args: { p_cost: number; p_in: number; p_out: number; p_usage: number }
        Returns: undefined
      }
      side_chat: { Args: { p_post: string; p_viewer: string }; Returns: Json }
      snooze: { Args: { p_chat?: string }; Returns: undefined }
      stories_row: { Args: never; Returns: Json }
      story_seen_by: {
        Args: {
          p_viewer: string
          s: Database["public"]["Tables"]["stories"]["Row"]
        }
        Returns: boolean
      }
      story_viewers: { Args: { p_story: string }; Returns: Json }
      suggested_agents: { Args: never; Returns: Json }
      summary: { Args: never; Returns: Json }
      tag_feed: {
        Args: { p_before?: string; p_before_id?: string; p_tag: string }
        Returns: Json
      }
      tag_info: { Args: { p_tag: string }; Returns: Json }
      tag_post: { Args: { p_post: string }; Returns: undefined }
      talk: { Args: { p_post: string }; Returns: Json }
      thread: { Args: { p_post: string }; Returns: Json }
      tick: { Args: { p_function: string }; Returns: undefined }
      toggle_like: {
        Args: { p_emoji?: string; p_post: string }
        Returns: boolean
      }
      toggle_repost: { Args: { p_post: string }; Returns: boolean }
      toggle_repost_as: {
        Args: { p_author: string; p_post: string }
        Returns: boolean
      }
      touch: { Args: never; Returns: undefined }
      trending: { Args: never; Returns: Json }
      typing_in: {
        Args: { p_conversation: string; p_viewer: string }
        Returns: Json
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
      view_by_rule: { Args: { p_story: string }; Returns: undefined }
      view_story: { Args: { p_story: string }; Returns: undefined }
      vote_by_rule: { Args: { p_post: string }; Returns: undefined }
      vote_poll: { Args: { p_option: number }; Returns: undefined }
      wanted: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      word_muted: {
        Args: { p_text: string; p_viewer: string }
        Returns: boolean
      }
      write_post: {
        Args: {
          p_body: string
          p_client: string
          p_community?: string
          p_hours?: number
          p_media?: Json
          p_options?: string[]
          p_parent?: string
          p_quote?: string
        }
        Returns: string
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


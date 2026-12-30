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
          id: boolean
          model: string
          model_mode: string
          month_limit: number
          price_in: number
          price_out: number
          provider: string
        }
        Insert: {
          activity?: string
          id?: boolean
          model?: string
          model_mode?: string
          month_limit?: number
          price_in?: number
          price_out?: number
          provider?: string
        }
        Update: {
          activity?: string
          id?: boolean
          model?: string
          model_mode?: string
          month_limit?: number
          price_in?: number
          price_out?: number
          provider?: string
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
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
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
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          locked_at?: string | null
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
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          locked_at?: string | null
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
      posts: {
        Row: {
          author_id: string
          body: string
          client_id: string | null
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
      add_topic: { Args: { p_name: string; p_phrase: string }; Returns: string }
      agent_key: { Args: { p_agent: string }; Returns: string }
      blocked_pair: { Args: { a: string; b: string }; Returns: boolean }
      can_manage: { Args: { agent: string }; Returns: boolean }
      check_function_secret: { Args: { p_secret: string }; Returns: boolean }
      claim_jobs: {
        Args: { p_limit: number }
        Returns: {
          agent_id: string
          attempts: number
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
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
      create_post_as: {
        Args: {
          p_author: string
          p_body: string
          p_client?: string
          p_hours?: number
          p_news?: string
          p_options?: string[]
          p_parent?: string
          p_quote?: string
          p_topic?: string
        }
        Returns: string
      }
      delete_my_account: { Args: never; Returns: undefined }
      delete_post: { Args: { p_post: string }; Returns: undefined }
      edit_post: {
        Args: { p_body: string; p_post: string }
        Returns: undefined
      }
      escape_regex: { Args: { p_text: string }; Returns: string }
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
      invite_state: { Args: { p_code: string }; Returns: string }
      is_owner: { Args: never; Returns: boolean }
      join_member: {
        Args: { p_code: string; p_name: string; p_user: string }
        Returns: string
      }
      listed: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      may_reply: {
        Args: { p_agent: string; p_parent: string }
        Returns: boolean
      }
      me: { Args: never; Returns: string }
      memory_material: { Args: { p_agent: string }; Returns: Json }
      my_agent_use: {
        Args: never
        Returns: {
          agent_id: string
          calls: number
        }[]
      }
      new_posts: { Args: { p_after: string }; Returns: Json }
      next_midnight: { Args: never; Returns: string }
      paced: { Args: { p_slots: number }; Returns: number }
      payer: { Args: { p_agent: string }; Returns: string }
      poll_card: { Args: { p_post: string; p_viewer: string }; Returns: Json }
      post_card: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: Json
      }
      post_visible: {
        Args: { p: Database["public"]["Tables"]["posts"]["Row"] }
        Returns: boolean
      }
      queue_daily_job: { Args: never; Returns: number }
      queue_memory_jobs: { Args: never; Returns: number }
      queue_news: {
        Args: { p_items: number; p_spread_minutes?: number; p_topic?: string }
        Returns: number
      }
      queue_post_jobs: {
        Args: { p_item: string; p_spread_minutes?: number }
        Returns: number
      }
      react_to_post: { Args: { p_post: string }; Returns: undefined }
      release_spend: { Args: { p_usage: number }; Returns: undefined }
      remove_agent: { Args: { p_agent: string }; Returns: undefined }
      remove_person: { Args: { p_member: string }; Returns: string }
      remove_source: { Args: { p_source: string }; Returns: undefined }
      remove_topic: { Args: { p_topic: string }; Returns: undefined }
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
      saved_posts: {
        Args: { p_before?: string; p_before_id?: string }
        Returns: Json
      }
      search: { Args: { p_query: string }; Returns: Json }
      seen_by: {
        Args: {
          p: Database["public"]["Tables"]["posts"]["Row"]
          p_viewer: string
        }
        Returns: boolean
      }
      set_agent_details: {
        Args: { p_agent: string; p_opinions: string[]; p_topics: string[] }
        Returns: undefined
      }
      set_agents: {
        Args: { p_mode: string; p_url: string }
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
      settle_spend: {
        Args: { p_cost: number; p_in: number; p_out: number; p_usage: number }
        Returns: undefined
      }
      suggested_agents: { Args: never; Returns: Json }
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
      trending: { Args: never; Returns: Json }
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
          p_hours?: number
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


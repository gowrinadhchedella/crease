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
    PostgrestVersion: "14.17"
  }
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
      batting_entries: {
        Row: {
          balls: number
          batting_order: number
          created_at: string
          dismissal: string
          fours: number
          guest_name: string | null
          id: string
          innings_id: string
          runs: number
          sixes: number
          user_id: string | null
        }
        Insert: {
          balls?: number
          batting_order?: number
          created_at?: string
          dismissal?: string
          fours?: number
          guest_name?: string | null
          id?: string
          innings_id: string
          runs?: number
          sixes?: number
          user_id?: string | null
        }
        Update: {
          balls?: number
          batting_order?: number
          created_at?: string
          dismissal?: string
          fours?: number
          guest_name?: string | null
          id?: string
          innings_id?: string
          runs?: number
          sixes?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batting_entries_innings_id_fkey"
            columns: ["innings_id"]
            isOneToOne: false
            referencedRelation: "match_innings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batting_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bowling_entries: {
        Row: {
          created_at: string
          guest_name: string | null
          id: string
          innings_id: string
          maidens: number
          overs: number
          runs: number
          user_id: string | null
          wickets: number
        }
        Insert: {
          created_at?: string
          guest_name?: string | null
          id?: string
          innings_id: string
          maidens?: number
          overs?: number
          runs?: number
          user_id?: string | null
          wickets?: number
        }
        Update: {
          created_at?: string
          guest_name?: string | null
          id?: string
          innings_id?: string
          maidens?: number
          overs?: number
          runs?: number
          user_id?: string | null
          wickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "bowling_entries_innings_id_fkey"
            columns: ["innings_id"]
            isOneToOne: false
            referencedRelation: "match_innings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bowling_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          addressee_id: string
          created_at: string
          decided_at: string | null
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["connection_status"]
        }
        Insert: {
          addressee_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          requester_id: string
          status?: Database["public"]["Enums"]["connection_status"]
        }
        Update: {
          addressee_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["connection_status"]
        }
        Relationships: [
          {
            foreignKeyName: "connections_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cricket_details: {
        Row: {
          availability_status: Database["public"]["Enums"]["availability_status"]
          ball_preference: Database["public"]["Enums"]["ball_preference"]
          batting_style: Database["public"]["Enums"]["batting_style"]
          bowling_style: Database["public"]["Enums"]["bowling_style"]
          created_at: string
          max_travel_km: number
          preferred_days: string[]
          preferred_time: Database["public"]["Enums"]["preferred_time"] | null
          role: Database["public"]["Enums"]["player_role"]
          skill_level: Database["public"]["Enums"]["skill_level"]
          updated_at: string
          user_id: string
        }
        Insert: {
          availability_status?: Database["public"]["Enums"]["availability_status"]
          ball_preference?: Database["public"]["Enums"]["ball_preference"]
          batting_style: Database["public"]["Enums"]["batting_style"]
          bowling_style?: Database["public"]["Enums"]["bowling_style"]
          created_at?: string
          max_travel_km?: number
          preferred_days?: string[]
          preferred_time?: Database["public"]["Enums"]["preferred_time"] | null
          role: Database["public"]["Enums"]["player_role"]
          skill_level: Database["public"]["Enums"]["skill_level"]
          updated_at?: string
          user_id: string
        }
        Update: {
          availability_status?: Database["public"]["Enums"]["availability_status"]
          ball_preference?: Database["public"]["Enums"]["ball_preference"]
          batting_style?: Database["public"]["Enums"]["batting_style"]
          bowling_style?: Database["public"]["Enums"]["bowling_style"]
          created_at?: string
          max_travel_km?: number
          preferred_days?: string[]
          preferred_time?: Database["public"]["Enums"]["preferred_time"] | null
          role?: Database["public"]["Enums"]["player_role"]
          skill_level?: Database["public"]["Enums"]["skill_level"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cricket_details_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      join_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          fee_status: string
          fee_txn_id: string | null
          id: string
          is_pro: boolean
          match_id: string
          message: string | null
          requester_id: string
          status: Database["public"]["Enums"]["join_request_status"]
          team_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          fee_status?: string
          fee_txn_id?: string | null
          id?: string
          is_pro?: boolean
          match_id: string
          message?: string | null
          requester_id: string
          status?: Database["public"]["Enums"]["join_request_status"]
          team_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          fee_status?: string
          fee_txn_id?: string | null
          id?: string
          is_pro?: boolean
          match_id?: string
          message?: string | null
          requester_id?: string
          status?: Database["public"]["Enums"]["join_request_status"]
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "join_requests_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "join_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "join_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "match_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      match_delivery_event_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          event_id: string
          event_snapshot: Json
          id: string
          match_id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          event_id: string
          event_snapshot: Json
          id?: string
          match_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          event_id?: string
          event_snapshot?: Json
          id?: string
          match_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_delivery_event_audit_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_delivery_event_audit_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_delivery_events: {
        Row: {
          bowler_id: string | null
          bowler_name: string | null
          created_at: string
          created_by: string
          delivery_number: number
          dismissal_type: string | null
          dismissed_player: string | null
          event_type: Database["public"]["Enums"]["delivery_event_type"]
          extras: number
          id: string
          innings_number: number
          match_id: string
          non_striker_id: string | null
          non_striker_name: string | null
          runs: number
          striker_id: string | null
          striker_name: string | null
        }
        Insert: {
          bowler_id?: string | null
          bowler_name?: string | null
          created_at?: string
          created_by: string
          delivery_number: number
          dismissal_type?: string | null
          dismissed_player?: string | null
          event_type: Database["public"]["Enums"]["delivery_event_type"]
          extras?: number
          id?: string
          innings_number: number
          match_id: string
          non_striker_id?: string | null
          non_striker_name?: string | null
          runs: number
          striker_id?: string | null
          striker_name?: string | null
        }
        Update: {
          bowler_id?: string | null
          bowler_name?: string | null
          created_at?: string
          created_by?: string
          delivery_number?: number
          dismissal_type?: string | null
          dismissed_player?: string | null
          event_type?: Database["public"]["Enums"]["delivery_event_type"]
          extras?: number
          id?: string
          innings_number?: number
          match_id?: string
          non_striker_id?: string | null
          non_striker_name?: string | null
          runs?: number
          striker_id?: string | null
          striker_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_delivery_events_bowler_id_fkey"
            columns: ["bowler_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_delivery_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_delivery_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_delivery_events_non_striker_id_fkey"
            columns: ["non_striker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_delivery_events_striker_id_fkey"
            columns: ["striker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_innings: {
        Row: {
          batting_team: Database["public"]["Enums"]["team_label"]
          created_at: string
          extras: number
          id: string
          innings_number: number
          match_id: string
          overs: number
          runs: number
          updated_at: string
          wickets: number
        }
        Insert: {
          batting_team: Database["public"]["Enums"]["team_label"]
          created_at?: string
          extras?: number
          id?: string
          innings_number: number
          match_id: string
          overs?: number
          runs?: number
          updated_at?: string
          wickets?: number
        }
        Update: {
          batting_team?: Database["public"]["Enums"]["team_label"]
          created_at?: string
          extras?: number
          id?: string
          innings_number?: number
          match_id?: string
          overs?: number
          runs?: number
          updated_at?: string
          wickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "match_innings_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_invitations: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          invitee_id: string
          inviter_id: string
          match_id: string
          message: string | null
          status: Database["public"]["Enums"]["invitation_status"]
          team_id: string | null
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          invitee_id: string
          inviter_id: string
          match_id: string
          message?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          team_id?: string | null
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          invitee_id?: string
          inviter_id?: string
          match_id?: string
          message?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_invitations_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_invitations_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_invitations_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_invitations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "match_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      match_participants: {
        Row: {
          id: string
          joined_at: string
          match_id: string
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          match_id: string
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          match_id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_participants_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_participants_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "match_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_teams: {
        Row: {
          id: string
          label: Database["public"]["Enums"]["team_label"]
          match_id: string
          name: string | null
          slots_filled: number
          slots_total: number
        }
        Insert: {
          id?: string
          label: Database["public"]["Enums"]["team_label"]
          match_id: string
          name?: string | null
          slots_filled?: number
          slots_total: number
        }
        Update: {
          id?: string
          label?: Database["public"]["Enums"]["team_label"]
          match_id?: string
          name?: string | null
          slots_filled?: number
          slots_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "match_teams_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          address: string | null
          ball_type: Database["public"]["Enums"]["ball_type"]
          cancellation_reason: string | null
          city: string | null
          contact_phone: string | null
          created_at: string
          creator_id: string
          description: string | null
          end_time: string | null
          entry_fee: number
          format: Database["public"]["Enums"]["match_format"]
          ground_image_url: string | null
          ground_name: string
          id: string
          lat: number | null
          lng: number | null
          match_date: string
          overs: number | null
          players_per_team: number
          skill_requirement: Database["public"]["Enums"]["skill_level"] | null
          start_time: string
          status: Database["public"]["Enums"]["match_status"]
          timezone: string
          title: string
          updated_at: string
          upi_id: string | null
        }
        Insert: {
          address?: string | null
          ball_type?: Database["public"]["Enums"]["ball_type"]
          cancellation_reason?: string | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          end_time?: string | null
          entry_fee?: number
          format?: Database["public"]["Enums"]["match_format"]
          ground_image_url?: string | null
          ground_name: string
          id?: string
          lat?: number | null
          lng?: number | null
          match_date: string
          overs?: number | null
          players_per_team: number
          skill_requirement?: Database["public"]["Enums"]["skill_level"] | null
          start_time: string
          status?: Database["public"]["Enums"]["match_status"]
          timezone?: string
          title: string
          updated_at?: string
          upi_id?: string | null
        }
        Update: {
          address?: string | null
          ball_type?: Database["public"]["Enums"]["ball_type"]
          cancellation_reason?: string | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          end_time?: string | null
          entry_fee?: number
          format?: Database["public"]["Enums"]["match_format"]
          ground_image_url?: string | null
          ground_name?: string
          id?: string
          lat?: number | null
          lng?: number | null
          match_date?: string
          overs?: number | null
          players_per_team?: number
          skill_requirement?: Database["public"]["Enums"]["skill_level"] | null
          start_time?: string
          status?: Database["public"]["Enums"]["match_status"]
          timezone?: string
          title?: string
          updated_at?: string
          upi_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link_url: string | null
          related_match_id: string | null
          related_user_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          related_match_id?: string | null
          related_user_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          related_match_id?: string | null
          related_user_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_match_id_fkey"
            columns: ["related_match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_user_id_fkey"
            columns: ["related_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          razorpay_order_id: string
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          status: Database["public"]["Enums"]["payment_status"]
          subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          razorpay_order_id: string
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          razorpay_order_id?: string
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          match_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          image_url?: string | null
          match_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          match_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age: number | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string
          full_name: string
          id: string
          is_pro: boolean
          lat: number | null
          lng: number | null
          onboarding_completed: boolean
          updated_at: string
          username: string
        }
        Insert: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          full_name: string
          id: string
          is_pro?: boolean
          lat?: number | null
          lng?: number | null
          onboarding_completed?: boolean
          updated_at?: string
          username: string
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_pro?: boolean
          lat?: number | null
          lng?: number | null
          onboarding_completed?: boolean
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      removal_records: {
        Row: {
          created_at: string
          id: string
          match_id: string
          reason: string | null
          removed_by_id: string
          removed_user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          match_id: string
          reason?: string | null
          removed_by_id: string
          removed_user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          match_id?: string
          reason?: string | null
          removed_by_id?: string
          removed_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "removal_records_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "removal_records_removed_by_id_fkey"
            columns: ["removed_by_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "removal_records_removed_user_id_fkey"
            columns: ["removed_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancelled_at: string | null
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          razorpay_subscription_id: string | null
          status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end: string
          current_period_start?: string
          id?: string
          razorpay_subscription_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          razorpay_subscription_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist_entries: {
        Row: {
          created_at: string
          id: string
          is_pro: boolean
          match_id: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_pro?: boolean
          match_id: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_pro?: boolean
          match_id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_entries_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_entries_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "match_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invitation: { Args: { p_invitation_id: string }; Returns: string }
      accept_join_request: { Args: { p_request_id: string }; Returns: string }
      cancel_join_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      cancel_match: {
        Args: { p_match_id: string; p_reason?: string }
        Returns: undefined
      }
      decline_invitation: {
        Args: { p_invitation_id: string }
        Returns: undefined
      }
      initialize_match_teams: {
        Args: {
          p_existing_team_a_count?: number
          p_existing_team_b_count?: number
          p_match_id: string
        }
        Returns: undefined
      }
      mark_join_fee_paid: {
        Args: { p_request_id: string; p_txn_id: string }
        Returns: undefined
      }
      nearby_matches: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          address: string
          ball_type: Database["public"]["Enums"]["ball_type"]
          city: string
          contact_phone: string
          created_at: string
          creator_id: string
          description: string
          distance_km: number
          end_time: string
          entry_fee: number
          format: Database["public"]["Enums"]["match_format"]
          ground_image_url: string
          ground_name: string
          id: string
          lat: number
          lng: number
          match_date: string
          overs: number
          players_per_team: number
          skill_requirement: Database["public"]["Enums"]["skill_level"]
          start_time: string
          status: Database["public"]["Enums"]["match_status"]
          title: string
        }[]
      }
      nearby_players: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: {
          availability_status: Database["public"]["Enums"]["availability_status"]
          avatar_url: string
          ball_preference: Database["public"]["Enums"]["ball_preference"]
          bio: string
          city: string
          distance_km: number
          full_name: string
          id: string
          is_pro: boolean
          role: Database["public"]["Enums"]["player_role"]
          skill_level: Database["public"]["Enums"]["skill_level"]
          username: string
        }[]
      }
      notify: {
        Args: {
          p_body?: string
          p_link_url?: string
          p_match_id?: string
          p_related_user_id?: string
          p_title: string
          p_type: Database["public"]["Enums"]["notification_type"]
          p_user_id: string
        }
        Returns: undefined
      }
      project_delivery_events: {
        Args: { p_match_id: string }
        Returns: undefined
      }
      record_delivery_event:
        | {
            Args: {
              p_dismissal_type?: string
              p_dismissed_player?: string
              p_event_type: Database["public"]["Enums"]["delivery_event_type"]
              p_extras?: number
              p_match_id: string
              p_runs: number
            }
            Returns: {
              bowler_id: string | null
              bowler_name: string | null
              created_at: string
              created_by: string
              delivery_number: number
              dismissal_type: string | null
              dismissed_player: string | null
              event_type: Database["public"]["Enums"]["delivery_event_type"]
              extras: number
              id: string
              innings_number: number
              match_id: string
              non_striker_id: string | null
              non_striker_name: string | null
              runs: number
              striker_id: string | null
              striker_name: string | null
            }
            SetofOptions: {
              from: "*"
              to: "match_delivery_events"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: {
              p_bowler_id?: string
              p_dismissal_type?: string
              p_dismissed_player?: string
              p_event_type: Database["public"]["Enums"]["delivery_event_type"]
              p_extras?: number
              p_match_id: string
              p_non_striker_id?: string
              p_runs: number
              p_striker_id?: string
            }
            Returns: {
              bowler_id: string | null
              bowler_name: string | null
              created_at: string
              created_by: string
              delivery_number: number
              dismissal_type: string | null
              dismissed_player: string | null
              event_type: Database["public"]["Enums"]["delivery_event_type"]
              extras: number
              id: string
              innings_number: number
              match_id: string
              non_striker_id: string | null
              non_striker_name: string | null
              runs: number
              striker_id: string | null
              striker_name: string | null
            }
            SetofOptions: {
              from: "*"
              to: "match_delivery_events"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: {
              p_bowler_id?: string
              p_bowler_name?: string
              p_dismissal_type?: string
              p_dismissed_player?: string
              p_event_type: Database["public"]["Enums"]["delivery_event_type"]
              p_extras?: number
              p_match_id: string
              p_non_striker_id?: string
              p_non_striker_name?: string
              p_runs: number
              p_striker_id?: string
              p_striker_name?: string
            }
            Returns: {
              bowler_id: string | null
              bowler_name: string | null
              created_at: string
              created_by: string
              delivery_number: number
              dismissal_type: string | null
              dismissed_player: string | null
              event_type: Database["public"]["Enums"]["delivery_event_type"]
              extras: number
              id: string
              innings_number: number
              match_id: string
              non_striker_id: string | null
              non_striker_name: string | null
              runs: number
              striker_id: string | null
              striker_name: string | null
            }
            SetofOptions: {
              from: "*"
              to: "match_delivery_events"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      reject_join_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      remove_participant: {
        Args: { p_participant_id: string; p_reason?: string }
        Returns: undefined
      }
      sync_match_status: {
        Args: { p_match_id: string }
        Returns: Database["public"]["Enums"]["match_status"]
      }
      top_batsmen: {
        Args: { p_limit?: number }
        Returns: {
          avatar_url: string
          average: number
          balls: number
          fours: number
          full_name: string
          is_pro: boolean
          matches: number
          runs: number
          sixes: number
          strike_rate: number
          user_id: string
          username: string
        }[]
      }
      top_bowlers: {
        Args: { p_limit?: number }
        Returns: {
          avatar_url: string
          average: number
          economy: number
          full_name: string
          is_pro: boolean
          maidens: number
          matches: number
          overs: number
          runs: number
          user_id: string
          username: string
          wickets: number
        }[]
      }
      try_fill_slot: { Args: { p_team_id: string }; Returns: number }
      undo_last_delivery_event: {
        Args: { p_match_id: string }
        Returns: {
          bowler_id: string | null
          bowler_name: string | null
          created_at: string
          created_by: string
          delivery_number: number
          dismissal_type: string | null
          dismissed_player: string | null
          event_type: Database["public"]["Enums"]["delivery_event_type"]
          extras: number
          id: string
          innings_number: number
          match_id: string
          non_striker_id: string | null
          non_striker_name: string | null
          runs: number
          striker_id: string | null
          striker_name: string | null
        }
        SetofOptions: {
          from: "*"
          to: "match_delivery_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      availability_status: "available" | "unavailable"
      ball_preference: "tennis" | "leather" | "both"
      ball_type: "tennis" | "leather"
      batting_style: "right_handed" | "left_handed"
      bowling_style: "fast" | "medium" | "spin" | "other" | "none"
      connection_status: "pending" | "accepted" | "rejected"
      delivery_event_type:
        | "dot_ball"
        | "single"
        | "double"
        | "triple"
        | "four"
        | "six"
        | "wide"
        | "no_ball"
        | "bye"
        | "leg_bye"
        | "wicket"
        | "penalty_runs"
      invitation_status:
        | "pending"
        | "accepted"
        | "declined"
        | "expired"
        | "cancelled"
      join_request_status: "pending" | "accepted" | "rejected" | "cancelled"
      match_format: "t20" | "t10" | "odi" | "custom"
      match_status: "upcoming" | "live" | "completed" | "cancelled"
      notification_type:
        | "join_request_received"
        | "join_request_accepted"
        | "join_request_rejected"
        | "invitation_received"
        | "invitation_accepted"
        | "invitation_declined"
        | "connection_request_received"
        | "connection_request_accepted"
        | "waitlist_slot_opened"
        | "team_full"
        | "match_reminder"
        | "match_cancelled"
        | "removed_from_match"
        | "subscription_activated"
        | "subscription_expiring"
        | "generic"
        | "join_request_sent"
        | "match_fee_claimed"
      payment_status:
        | "created"
        | "authorized"
        | "captured"
        | "failed"
        | "refunded"
      player_role: "batsman" | "bowler" | "all_rounder" | "wicket_keeper"
      preferred_time: "morning" | "afternoon" | "evening" | "night"
      skill_level: "beginner" | "intermediate" | "advanced" | "professional"
      subscription_status: "active" | "cancelled" | "expired" | "past_due"
      team_label: "team_a" | "team_b"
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
      availability_status: ["available", "unavailable"],
      ball_preference: ["tennis", "leather", "both"],
      ball_type: ["tennis", "leather"],
      batting_style: ["right_handed", "left_handed"],
      bowling_style: ["fast", "medium", "spin", "other", "none"],
      connection_status: ["pending", "accepted", "rejected"],
      delivery_event_type: [
        "dot_ball",
        "single",
        "double",
        "triple",
        "four",
        "six",
        "wide",
        "no_ball",
        "bye",
        "leg_bye",
        "wicket",
        "penalty_runs",
      ],
      invitation_status: [
        "pending",
        "accepted",
        "declined",
        "expired",
        "cancelled",
      ],
      join_request_status: ["pending", "accepted", "rejected", "cancelled"],
      match_format: ["t20", "t10", "odi", "custom"],
      match_status: ["upcoming", "live", "completed", "cancelled"],
      notification_type: [
        "join_request_received",
        "join_request_accepted",
        "join_request_rejected",
        "invitation_received",
        "invitation_accepted",
        "invitation_declined",
        "connection_request_received",
        "connection_request_accepted",
        "waitlist_slot_opened",
        "team_full",
        "match_reminder",
        "match_cancelled",
        "removed_from_match",
        "subscription_activated",
        "subscription_expiring",
        "generic",
        "join_request_sent",
        "match_fee_claimed",
      ],
      payment_status: [
        "created",
        "authorized",
        "captured",
        "failed",
        "refunded",
      ],
      player_role: ["batsman", "bowler", "all_rounder", "wicket_keeper"],
      preferred_time: ["morning", "afternoon", "evening", "night"],
      skill_level: ["beginner", "intermediate", "advanced", "professional"],
      subscription_status: ["active", "cancelled", "expired", "past_due"],
      team_label: ["team_a", "team_b"],
    },
  },
} as const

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
      api_keys: {
        Row: {
          key_enc: string
          key_hint: string | null
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          key_enc: string
          key_hint?: string | null
          provider: string
          updated_at?: string
        }
        Update: {
          key_enc?: string
          key_hint?: string | null
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          client_id: string | null
          created_at: string
          file_path: string | null
          file_size: number | null
          file_type: string | null
          id: string
          name: string
          project_id: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          name: string
          project_id?: string | null
          uploaded_by?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          name?: string
          project_id?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      google_app: {
        Row: {
          client_id: string
          client_secret_enc: string
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          client_secret_enc: string
          id?: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          client_secret_enc?: string
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      google_connection: {
        Row: {
          connected_at: string
          ga4_property: string | null
          ga4_property_name: string | null
          google_email: string | null
          gsc_site: string | null
          id: number
          last_sync_at: string | null
          last_sync_error: string | null
          last_sync_status: string | null
          refresh_token_enc: string
          scopes: string | null
        }
        ComputedFields: never
        Insert: {
          connected_at?: string
          ga4_property?: string | null
          ga4_property_name?: string | null
          google_email?: string | null
          gsc_site?: string | null
          id?: number
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          refresh_token_enc: string
          scopes?: string | null
        }
        Update: {
          connected_at?: string
          ga4_property?: string | null
          ga4_property_name?: string | null
          google_email?: string | null
          gsc_site?: string | null
          id?: number
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          refresh_token_enc?: string
          scopes?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          best_time: string | null
          budget: string | null
          client_id: string | null
          company: string | null
          contacted_at: string | null
          created_at: string
          email: string
          expedited: boolean
          form_name: string | null
          id: string
          landing_page: string | null
          message: string | null
          name: string
          needs: string | null
          notes: string | null
          phone: string | null
          plan: string | null
          preferred_contact: string | null
          quote_estimate: number | null
          quote_items: Json | null
          referrer: string | null
          service: string | null
          source_page: string | null
          status: string
          timeline: string | null
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          value: number | null
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          best_time?: string | null
          budget?: string | null
          client_id?: string | null
          company?: string | null
          contacted_at?: string | null
          created_at?: string
          email: string
          expedited?: boolean
          form_name?: string | null
          id?: string
          landing_page?: string | null
          message?: string | null
          name: string
          needs?: string | null
          notes?: string | null
          phone?: string | null
          plan?: string | null
          preferred_contact?: string | null
          quote_estimate?: number | null
          quote_items?: Json | null
          referrer?: string | null
          service?: string | null
          source_page?: string | null
          status?: string
          timeline?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          value?: number | null
          visitor_id?: string | null
        }
        Update: {
          best_time?: string | null
          budget?: string | null
          client_id?: string | null
          company?: string | null
          contacted_at?: string | null
          created_at?: string
          email?: string
          expedited?: boolean
          form_name?: string | null
          id?: string
          landing_page?: string | null
          message?: string | null
          name?: string
          needs?: string | null
          notes?: string | null
          phone?: string | null
          plan?: string | null
          preferred_contact?: string | null
          quote_estimate?: number | null
          quote_items?: Json | null
          referrer?: string | null
          service?: string | null
          source_page?: string | null
          status?: string
          timeline?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          value?: number | null
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          completed: boolean | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          name: string
          project_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          name: string
          project_id?: string | null
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          name?: string
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          created_at: string
          id: number
          path: string
          referrer: string | null
          session_id: string
          title: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          path: string
          referrer?: string | null
          session_id: string
          title?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: number
          path?: string
          referrer?: string | null
          session_id?: string
          title?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_views_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "visitors"
            referencedColumns: ["id"]
          },
        ]
      }
      print_orders: {
        Row: {
          access_token: string
          admin_notes: string | null
          company: string | null
          cost_items: number | null
          cost_shipping: number | null
          created_at: string
          currency: string
          customer_notes: string | null
          delivery_estimate: Json | null
          email: string
          events: NonNullable<Json>
          gelato_order_id: string | null
          gelato_status: string | null
          id: string
          items: NonNullable<Json>
          name: string
          number: number
          paid_at: string | null
          phone: string | null
          shipping: number
          shipping_address: NonNullable<Json>
          shipping_label: string | null
          shipping_method: string
          status: string
          stripe_payment_intent: string | null
          stripe_session_id: string | null
          submitted_at: string | null
          subtotal: number
          tax: number
          total: number
          tracking: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          admin_notes?: string | null
          company?: string | null
          cost_items?: number | null
          cost_shipping?: number | null
          created_at?: string
          currency?: string
          customer_notes?: string | null
          delivery_estimate?: Json | null
          email: string
          events?: NonNullable<Json>
          gelato_order_id?: string | null
          gelato_status?: string | null
          id?: string
          items: NonNullable<Json>
          name: string
          number?: number
          paid_at?: string | null
          phone?: string | null
          shipping: number
          shipping_address: NonNullable<Json>
          shipping_label?: string | null
          shipping_method?: string
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id?: string | null
          submitted_at?: string | null
          subtotal: number
          tax?: number
          total: number
          tracking?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          access_token?: string
          admin_notes?: string | null
          company?: string | null
          cost_items?: number | null
          cost_shipping?: number | null
          created_at?: string
          currency?: string
          customer_notes?: string | null
          delivery_estimate?: Json | null
          email?: string
          events?: NonNullable<Json>
          gelato_order_id?: string | null
          gelato_status?: string | null
          id?: string
          items?: NonNullable<Json>
          name?: string
          number?: number
          paid_at?: string | null
          phone?: string | null
          shipping?: number
          shipping_address?: NonNullable<Json>
          shipping_label?: string | null
          shipping_method?: string
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id?: string | null
          submitted_at?: string | null
          subtotal?: number
          tax?: number
          total?: number
          tracking?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      print_price_cache: {
        Row: {
          country: string
          fetched_at: string
          product_uid: string
          tiers: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          country: string
          fetched_at?: string
          product_uid: string
          tiers: NonNullable<Json>
        }
        Update: {
          country?: string
          fetched_at?: string
          product_uid?: string
          tiers?: NonNullable<Json>
        }
        Relationships: []
      }
      print_secrets: {
        Row: {
          id: number
          stripe_account: string | null
          stripe_mode: string | null
          stripe_secret_enc: string | null
          stripe_webhook_id: string | null
          stripe_webhook_secret_enc: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          stripe_account?: string | null
          stripe_mode?: string | null
          stripe_secret_enc?: string | null
          stripe_webhook_id?: string | null
          stripe_webhook_secret_enc?: string | null
          updated_at?: string
        }
        Update: {
          id?: number
          stripe_account?: string | null
          stripe_mode?: string | null
          stripe_secret_enc?: string | null
          stripe_webhook_id?: string | null
          stripe_webhook_secret_enc?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      print_settings: {
        Row: {
          auto_submit: boolean
          disabled_products: string[]
          id: number
          markup_pct: number
          product_markup: NonNullable<Json>
          shipping_markup_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_submit?: boolean
          disabled_products?: string[]
          id?: number
          markup_pct?: number
          product_markup?: NonNullable<Json>
          shipping_markup_pct?: number
          updated_at?: string
        }
        Update: {
          auto_submit?: boolean
          disabled_products?: string[]
          id?: number
          markup_pct?: number
          product_markup?: NonNullable<Json>
          shipping_markup_pct?: number
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          budget: number | null
          client_id: string | null
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          service: string | null
          start_date: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          client_id?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          service?: string | null
          start_date?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          budget?: number | null
          client_id?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          service?: string | null
          start_date?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audits: {
        Row: {
          created_at: string
          domain: string
          id: string
          ip_hash: string | null
          issues: number
          job_id: string | null
          keyword: string | null
          lead_company: string | null
          lead_email: string | null
          lead_name: string | null
          lead_phone: string | null
          pages: number
          report: Json | null
          requests: Json
          score: number
          serp: Json | null
          source: string
          status: string
          unlocked_at: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
          ip_hash?: string | null
          issues?: number
          job_id?: string | null
          keyword?: string | null
          lead_company?: string | null
          lead_email?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          pages?: number
          report?: Json | null
          requests?: Json
          score?: number
          serp?: Json | null
          source?: string
          status?: string
          unlocked_at?: string | null
          url: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          ip_hash?: string | null
          issues?: number
          job_id?: string | null
          keyword?: string | null
          lead_company?: string | null
          lead_email?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          pages?: number
          report?: Json | null
          requests?: Json
          score?: number
          serp?: Json | null
          source?: string
          status?: string
          unlocked_at?: string | null
          url?: string
        }
        Relationships: []
      }
      seo_insights: {
        Row: {
          active: boolean
          category: string
          detail: string | null
          first_seen_at: string
          fix: NonNullable<Json>
          id: string
          impact: number | null
          key: string
          kind: string
          last_seen_at: string
          metrics: NonNullable<Json>
          notes: string | null
          page: string | null
          query: string | null
          resolved_at: string | null
          severity: string
          source: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          detail?: string | null
          first_seen_at?: string
          fix?: NonNullable<Json>
          id?: string
          impact?: number | null
          key: string
          kind: string
          last_seen_at?: string
          metrics?: NonNullable<Json>
          notes?: string | null
          page?: string | null
          query?: string | null
          resolved_at?: string | null
          severity: string
          source: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          detail?: string | null
          first_seen_at?: string
          fix?: NonNullable<Json>
          id?: string
          impact?: number | null
          key?: string
          kind?: string
          last_seen_at?: string
          metrics?: NonNullable<Json>
          notes?: string | null
          page?: string | null
          query?: string | null
          resolved_at?: string | null
          severity?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          created_at: string
          keyword: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          keyword: string
        }
        Update: {
          created_at?: string
          keyword?: string
        }
        Relationships: []
      }
      seo_metrics_daily: {
        Row: {
          date: string
          metrics: NonNullable<Json>
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          date: string
          metrics: NonNullable<Json>
          source: string
          updated_at?: string
        }
        Update: {
          date?: string
          metrics?: NonNullable<Json>
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_snapshots: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          period_end: string | null
          period_start: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          id?: string
          period_end?: string | null
          period_start?: string | null
          source: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          period_end?: string | null
          period_start?: string | null
          source?: string
        }
        Relationships: []
      }
      seo_tool_settings: {
        Row: {
          allow_keyword: boolean
          daily_limit: number
          id: number
          max_pages: number
          per_visitor_limit: number
          public_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_keyword?: boolean
          daily_limit?: number
          id?: number
          max_pages?: number
          per_visitor_limit?: number
          public_enabled?: boolean
          updated_at?: string
        }
        Update: {
          allow_keyword?: boolean
          daily_limit?: number
          id?: number
          max_pages?: number
          per_visitor_limit?: number
          public_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      visitors: {
        Row: {
          browser: string | null
          city: string | null
          company: string | null
          company_domain: string | null
          country: string | null
          created_at: string
          device: string | null
          email: string | null
          first_page: string | null
          first_referrer: string | null
          id: string
          identified_at: string | null
          identity_source: string | null
          job_title: string | null
          language: string | null
          last_page: string | null
          last_seen: string
          last_session_id: string | null
          lead_id: string | null
          linkedin_url: string | null
          name: string | null
          network_type: string | null
          notes: string | null
          organization: string | null
          organization_domain: string | null
          os: string | null
          pageview_count: number
          phone: string | null
          provider_name: string | null
          provider_payload: Json | null
          region: string | null
          status: string
          timezone: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visit_count: number
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          city?: string | null
          company?: string | null
          company_domain?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          email?: string | null
          first_page?: string | null
          first_referrer?: string | null
          id: string
          identified_at?: string | null
          identity_source?: string | null
          job_title?: string | null
          language?: string | null
          last_page?: string | null
          last_seen?: string
          last_session_id?: string | null
          lead_id?: string | null
          linkedin_url?: string | null
          name?: string | null
          network_type?: string | null
          notes?: string | null
          organization?: string | null
          organization_domain?: string | null
          os?: string | null
          pageview_count?: number
          phone?: string | null
          provider_name?: string | null
          provider_payload?: Json | null
          region?: string | null
          status?: string
          timezone?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visit_count?: number
        }
        Update: {
          browser?: string | null
          city?: string | null
          company?: string | null
          company_domain?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          email?: string | null
          first_page?: string | null
          first_referrer?: string | null
          id?: string
          identified_at?: string | null
          identity_source?: string | null
          job_title?: string | null
          language?: string | null
          last_page?: string | null
          last_seen?: string
          last_session_id?: string | null
          lead_id?: string | null
          linkedin_url?: string | null
          name?: string | null
          network_type?: string | null
          notes?: string | null
          organization?: string | null
          organization_domain?: string | null
          os?: string | null
          pageview_count?: number
          phone?: string | null
          provider_name?: string | null
          provider_payload?: Json | null
          region?: string | null
          status?: string
          timezone?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visit_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "visitors_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_seo_insights: {
        Args: { p_items: Json; p_source: string }
        Returns: number
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      prune_page_views: { Args: Record<PropertyKey, never>; Returns: undefined }
      track_pageview: {
        Args: {
          p_browser: string
          p_city: string
          p_country: string
          p_device: string
          p_language: string
          p_network_type?: string
          p_organization: string
          p_organization_domain?: string
          p_os: string
          p_path: string
          p_referrer: string
          p_region: string
          p_session_id: string
          p_timezone: string
          p_title: string
          p_utm_campaign: string
          p_utm_medium: string
          p_utm_source: string
          p_visitor_id: string
        }
        Returns: undefined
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      analytics_downloads: {
        Row: {
          created_at: string
          id: string
          occurred_at: string
          payload: Json
          session_id: string
          source: string | null
          version: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          occurred_at?: string
          payload?: Json
          session_id?: string
          source?: string | null
          version?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          occurred_at?: string
          payload?: Json
          session_id?: string
          source?: string | null
          version?: string | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          event_data: Json
          event_type: string
          id: string
          occurred_at: string
          page_url: string | null
          platform: string
          session_id: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json
          event_type: string
          id?: string
          occurred_at?: string
          page_url?: string | null
          platform?: string
          session_id?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json
          event_type?: string
          id?: string
          occurred_at?: string
          page_url?: string | null
          platform?: string
          session_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      analytics_sessions: {
        Row: {
          created_at: string
          id: string
          occurred_at: string
          payload: Json
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          occurred_at?: string
          payload?: Json
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          occurred_at?: string
          payload?: Json
          session_id?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          config: Json
          created_at: string
          key: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          config?: Json
          created_at?: string
          key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config?: Json
          created_at?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      contributions: {
        Row: {
          created_at: string
          field: string
          id: string
          product_id: string | null
          proposed_value: Json
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          field: string
          id?: string
          product_id?: string | null
          proposed_value: Json
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          field?: string
          id?: string
          product_id?: string | null
          proposed_value?: Json
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mail_queue: {
        Row: {
          attempts: number
          contribution_id: string | null
          created_at: string
          error_message: string | null
          expo_push_token: string | null
          id: string
          notification: Json
          processed_at: string | null
          product_id: string | null
          recipient: string | null
          recipient_uid: string | null
          segment: string | null
          source: string | null
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          contribution_id?: string | null
          created_at?: string
          error_message?: string | null
          expo_push_token?: string | null
          id?: string
          notification?: Json
          processed_at?: string | null
          product_id?: string | null
          recipient?: string | null
          recipient_uid?: string | null
          segment?: string | null
          source?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          contribution_id?: string | null
          created_at?: string
          error_message?: string | null
          expo_push_token?: string | null
          id?: string
          notification?: Json
          processed_at?: string | null
          product_id?: string | null
          recipient?: string | null
          recipient_uid?: string | null
          segment?: string | null
          source?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      missing_ingredients: {
        Row: {
          count: number
          created_at: string
          id: string
          name: string | null
          normalized_name: string | null
          payload: Json
          source: string | null
          updated_at: string
        }
        Insert: {
          count?: number
          created_at?: string
          id?: string
          name?: string | null
          normalized_name?: string | null
          payload?: Json
          source?: string | null
          updated_at?: string
        }
        Update: {
          count?: number
          created_at?: string
          id?: string
          name?: string | null
          normalized_name?: string | null
          payload?: Json
          source?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          contribution_id: string | null
          created_at: string
          id: string
          message: string
          metadata: Json
          read: boolean
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          contribution_id?: string | null
          created_at?: string
          id?: string
          message: string
          metadata?: Json
          read?: boolean
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          contribution_id?: string | null
          created_at?: string
          id?: string
          message?: string
          metadata?: Json
          read?: boolean
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          fcm_token: string | null
          id: string
          last_seen_at: string | null
          last_updated_at: string | null
          notifications_enabled: boolean
          onboarding_complete: boolean
          platform: string | null
          routines: Json
          settings: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          fcm_token?: string | null
          id: string
          last_seen_at?: string | null
          last_updated_at?: string | null
          notifications_enabled?: boolean
          onboarding_complete?: boolean
          platform?: string | null
          routines?: Json
          settings?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          fcm_token?: string | null
          id?: string
          last_seen_at?: string | null
          last_updated_at?: string | null
          notifications_enabled?: boolean
          onboarding_complete?: boolean
          platform?: string | null
          routines?: Json
          settings?: Json
          updated_at?: string
        }
        Relationships: []
      }
      releases: {
        Row: {
          admin_email: string | null
          created_at: string
          file_url: string
          id: string
          version: string
        }
        Insert: {
          admin_email?: string | null
          created_at?: string
          file_url: string
          id?: string
          version: string
        }
        Update: {
          admin_email?: string | null
          created_at?: string
          file_url?: string
          id?: string
          version?: string
        }
        Relationships: []
      }
      saved_products: {
        Row: {
          added_at: string
          analysis_data: Json
          created_at: string
          id: string
          product_name: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        Insert: {
          added_at?: string
          analysis_data?: Json
          created_at?: string
          id?: string
          product_name: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          added_at?: string
          analysis_data?: Json
          created_at?: string
          id?: string
          product_name?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_products_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_order_items: {
        Row: {
          brand: string
          created_at: string
          id: string
          image_url: string | null
          line_total: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          sku: string | null
          unit_price: number
        }
        Insert: {
          brand?: string
          created_at?: string
          id?: string
          image_url?: string | null
          line_total: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          sku?: string | null
          unit_price: number
        }
        Update: {
          brand?: string
          created_at?: string
          id?: string
          image_url?: string | null
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          sku?: string | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "shop_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "shop_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "shop_products"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_order_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_status: string
          note: string | null
          old_status: string | null
          order_id: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status: string
          note?: string | null
          old_status?: string | null
          order_id: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status?: string
          note?: string | null
          old_status?: string | null
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "shop_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_orders: {
        Row: {
          address: string
          admin_note: string | null
          commune: string
          created_at: string
          currency: string
          customer: Json
          customer_name: string
          customer_notes: string
          customer_phone: string
          delivery_cost_status: string
          delivery_fee_dzd: number | null
          delivery_method: string
          id: string
          item_count: number
          order_number: string
          source: string
          status: string
          status_updated_at: string | null
          status_updated_by: string | null
          subtotal_dzd: number
          total_dzd: number | null
          updated_at: string
          wilaya: string
        }
        Insert: {
          address?: string
          admin_note?: string | null
          commune: string
          created_at?: string
          currency?: string
          customer?: Json
          customer_name: string
          customer_notes?: string
          customer_phone: string
          delivery_cost_status?: string
          delivery_fee_dzd?: number | null
          delivery_method?: string
          id?: string
          item_count?: number
          order_number: string
          source?: string
          status?: string
          status_updated_at?: string | null
          status_updated_by?: string | null
          subtotal_dzd: number
          total_dzd?: number | null
          updated_at?: string
          wilaya: string
        }
        Update: {
          address?: string
          admin_note?: string | null
          commune?: string
          created_at?: string
          currency?: string
          customer?: Json
          customer_name?: string
          customer_notes?: string
          customer_phone?: string
          delivery_cost_status?: string
          delivery_fee_dzd?: number | null
          delivery_method?: string
          id?: string
          item_count?: number
          order_number?: string
          source?: string
          status?: string
          status_updated_at?: string | null
          status_updated_by?: string | null
          subtotal_dzd?: number
          total_dzd?: number | null
          updated_at?: string
          wilaya?: string
        }
        Relationships: []
      }
      shop_products: {
        Row: {
          brand: string
          category: string
          category_label: Json
          compare_at_price: number | null
          created_at: string
          currency: string
          description: Json
          featured: boolean
          id: string
          image_provider: string | null
          image_public_id: string | null
          image_url: string | null
          in_stock: boolean
          is_active: boolean
          name: Json
          price: number
          sku: string | null
          sort_order: number
          stock: number | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          brand?: string
          category?: string
          category_label?: Json
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: Json
          featured?: boolean
          id?: string
          image_provider?: string | null
          image_public_id?: string | null
          image_url?: string | null
          in_stock?: boolean
          is_active?: boolean
          name?: Json
          price?: number
          sku?: string | null
          sort_order?: number
          stock?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          brand?: string
          category?: string
          category_label?: Json
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: Json
          featured?: boolean
          id?: string
          image_provider?: string | null
          image_public_id?: string | null
          image_url?: string | null
          in_stock?: boolean
          is_active?: boolean
          name?: Json
          price?: number
          sku?: string | null
          sort_order?: number
          stock?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      place_shop_order: {
        Args: { p_customer: Json; p_items: Json }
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

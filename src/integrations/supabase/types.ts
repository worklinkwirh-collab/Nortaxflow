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
      chat_messages: {
        Row: {
          created_at: string
          from_role: Database["public"]["Enums"]["chat_from"]
          id: string
          text: string
          thread_id: string
        }
        Insert: {
          created_at?: string
          from_role: Database["public"]["Enums"]["chat_from"]
          id?: string
          text: string
          thread_id: string
        }
        Update: {
          created_at?: string
          from_role?: Database["public"]["Enums"]["chat_from"]
          id?: string
          text?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          source: Database["public"]["Enums"]["brand_source"]
          unread: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          source: Database["public"]["Enums"]["brand_source"]
          unread?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          source?: Database["public"]["Enums"]["brand_source"]
          unread?: number
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          created_at: string
          email: string
          id: string
          kind: Database["public"]["Enums"]["message_kind"]
          name: string
          read: boolean
          source: Database["public"]["Enums"]["brand_source"]
          vehicle_id: string | null
        }
        Insert: {
          body: string
          created_at?: string
          email: string
          id?: string
          kind: Database["public"]["Enums"]["message_kind"]
          name: string
          read?: boolean
          source: Database["public"]["Enums"]["brand_source"]
          vehicle_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          email?: string
          id?: string
          kind?: Database["public"]["Enums"]["message_kind"]
          name?: string
          read?: boolean
          source?: Database["public"]["Enums"]["brand_source"]
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      shipment_updates: {
        Row: {
          created_at: string
          id: string
          note: string | null
          shipment_id: string
          stage: Database["public"]["Enums"]["shipment_stage"]
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          shipment_id: string
          stage: Database["public"]["Enums"]["shipment_stage"]
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          shipment_id?: string
          stage?: Database["public"]["Enums"]["shipment_stage"]
        }
        Relationships: [
          {
            foreignKeyName: "shipment_updates_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          created_at: string
          customer_email: string
          customer_name: string
          destination: string
          id: string
          origin: string
          stage: Database["public"]["Enums"]["shipment_stage"]
          tracking_number: string
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string
          customer_email: string
          customer_name: string
          destination: string
          id?: string
          origin: string
          stage?: Database["public"]["Enums"]["shipment_stage"]
          tracking_number: string
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          customer_email?: string
          customer_name?: string
          destination?: string
          id?: string
          origin?: string
          stage?: Database["public"]["Enums"]["shipment_stage"]
          tracking_number?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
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
          role: Database["public"]["Enums"]["app_role"]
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
      vehicles: {
        Row: {
          acceleration: string | null
          body_style: string | null
          brand: string
          created_at: string
          description: string | null
          dimensions: Json
          drivetrain: string | null
          engine: string | null
          exterior_color: string | null
          features: string[]
          fuel: string | null
          fuel_economy: Json
          horsepower: number | null
          id: string
          image: string | null
          interior_color: string | null
          location: string | null
          mileage: number
          model: string
          price: number
          price_max: number | null
          price_min: number | null
          stock: string
          top_speed: string | null
          torque: string | null
          transmission: string | null
          trim: string | null
          vin: string
          year: number
        }
        Insert: {
          acceleration?: string | null
          body_style?: string | null
          brand: string
          created_at?: string
          description?: string | null
          dimensions?: Json
          drivetrain?: string | null
          engine?: string | null
          exterior_color?: string | null
          features?: string[]
          fuel?: string | null
          fuel_economy?: Json
          horsepower?: number | null
          id?: string
          image?: string | null
          interior_color?: string | null
          location?: string | null
          mileage?: number
          model: string
          price?: number
          price_max?: number | null
          price_min?: number | null
          stock: string
          top_speed?: string | null
          torque?: string | null
          transmission?: string | null
          trim?: string | null
          vin: string
          year: number
        }
        Update: {
          acceleration?: string | null
          body_style?: string | null
          brand?: string
          created_at?: string
          description?: string | null
          dimensions?: Json
          drivetrain?: string | null
          engine?: string | null
          exterior_color?: string | null
          features?: string[]
          fuel?: string | null
          fuel_economy?: Json
          horsepower?: number | null
          id?: string
          image?: string | null
          interior_color?: string | null
          location?: string | null
          mileage?: number
          model?: string
          price?: number
          price_max?: number | null
          price_min?: number | null
          stock?: string
          top_speed?: string | null
          torque?: string | null
          transmission?: string | null
          trim?: string | null
          vin?: string
          year?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      append_user_chat_message: {
        Args: { _text: string; _thread_id: string }
        Returns: undefined
      }
      get_chat_thread: { Args: { _id: string }; Returns: Json }
      get_shipment_by_tracking: { Args: { _tn: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "agent" | "user"
      brand_source: "bestdealsautos" | "safertrips" | "portal" | "maersk"
      chat_from: "user" | "agent"
      message_kind: "contact" | "inquiry" | "lead"
      shipment_stage:
        | "requested"
        | "approved"
        | "processing"
        | "in_transit"
        | "customs"
        | "delivered"
        | "rejected"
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
      app_role: ["admin", "agent", "user"],
      brand_source: ["bestdealsautos", "safertrips", "portal", "maersk"],
      chat_from: ["user", "agent"],
      message_kind: ["contact", "inquiry", "lead"],
      shipment_stage: [
        "requested",
        "approved",
        "processing",
        "in_transit",
        "customs",
        "delivered",
        "rejected",
      ],
    },
  },
} as const

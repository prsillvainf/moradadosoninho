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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: number
          name: string
          description: string | null
          parent_id: number | null
          created_at: string | null
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
          parent_id?: number | null
          created_at?: string | null
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
          parent_id?: number | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      gemini_analyses: {
        Row: {
          id: number
          product_id: number
          analysis_data: Json
          best_offer_id: number | null
          summary: string | null
          pros_cons: Json | null
          price_analysis: Json | null
          quality_score: number | null
          value_score: number | null
          delivery_score: number | null
          overall_score: number | null
          created_at: string | null
        }
        Insert: {
          id?: number
          product_id: number
          analysis_data: Json
          best_offer_id?: number | null
          summary?: string | null
          pros_cons?: Json | null
          price_analysis?: Json | null
          quality_score?: number | null
          value_score?: number | null
          delivery_score?: number | null
          overall_score?: number | null
          created_at?: string | null
        }
        Update: {
          id?: number
          product_id?: number
          analysis_data?: Json
          best_offer_id?: number | null
          summary?: string | null
          pros_cons?: Json | null
          price_analysis?: Json | null
          quality_score?: number | null
          value_score?: number | null
          delivery_score?: number | null
          overall_score?: number | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gemini_analyses_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gemini_analyses_best_offer_id_fkey"
            columns: ["best_offer_id"]
            isOneToOne: false
            referencedRelation: "product_offers"
            referencedColumns: ["id"]
          }
        ]
      }
      product_offers: {
        Row: {
          id: number
          product_id: number
          store_id: number
          store_product_url: string
          price: number | null
          original_price: number | null
          discount_percentage: number | null
          rating: number | null
          review_count: number | null
          shipping_cost: number | null
          shipping_time: string | null
          payment_methods: string[] | null
          installments: number | null
          installment_value: number | null
          coupon_code: string | null
          coupon_discount: number | null
          stock_available: boolean | null
          seller_name: string | null
          seller_rating: number | null
          last_updated: string | null
          created_at: string | null
        }
        Insert: {
          id?: number
          product_id: number
          store_id: number
          store_product_url: string
          price?: number | null
          original_price?: number | null
          discount_percentage?: number | null
          rating?: number | null
          review_count?: number | null
          shipping_cost?: number | null
          shipping_time?: string | null
          payment_methods?: string[] | null
          installments?: number | null
          installment_value?: number | null
          coupon_code?: string | null
          coupon_discount?: number | null
          stock_available?: boolean | null
          seller_name?: string | null
          seller_rating?: number | null
          last_updated?: string | null
          created_at?: string | null
        }
        Update: {
          id?: number
          product_id?: number
          store_id?: number
          store_product_url?: string
          price?: number | null
          original_price?: number | null
          discount_percentage?: number | null
          rating?: number | null
          review_count?: number | null
          shipping_cost?: number | null
          shipping_time?: string | null
          payment_methods?: string[] | null
          installments?: number | null
          installment_value?: number | null
          coupon_code?: string | null
          coupon_discount?: number | null
          stock_available?: boolean | null
          seller_name?: string | null
          seller_rating?: number | null
          last_updated?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_offers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          }
        ]
      }
      products: {
        Row: {
          affiliate_link: string | null
          created_at: string | null
          description: string | null
          id: number
          image_url: string | null
          name: string
          price: number | null
          category_id: number | null
          brand: string | null
          model: string | null
          specifications: Json | null
          has_analysis: boolean | null
        }
        Insert: {
          affiliate_link?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name: string
          price?: number | null
          category_id?: number | null
          brand?: string | null
          model?: string | null
          specifications?: Json | null
          has_analysis?: boolean | null
        }
        Update: {
          affiliate_link?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name?: string
          price?: number | null
          category_id?: number | null
          brand?: string | null
          model?: string | null
          specifications?: Json | null
          has_analysis?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_products_category"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      stores: {
        Row: {
          id: number
          name: string
          domain: string
          logo_url: string | null
          created_at: string | null
        }
        Insert: {
          id?: number
          name: string
          domain: string
          logo_url?: string | null
          created_at?: string | null
        }
        Update: {
          id?: number
          name?: string
          domain?: string
          logo_url?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

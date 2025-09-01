export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          admin_notes: Json | null
          completed_at: string | null
          coupon_code: string | null
          created_at: string
          discount_amount: number | null
          final_price: number | null
          id: number
          original_price: number | null
          payment_id: string | null
          payment_method: string | null
          proof_of_completion_files: Json | null
          review_submitted: boolean
          service_id: number | null
          status: string
          uploaded_files: Json | null
          user_details: Json | null
          user_id: string
          user_messages: Json | null
        }
        Insert: {
          admin_notes?: Json | null
          completed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          discount_amount?: number | null
          final_price?: number | null
          id?: number
          original_price?: number | null
          payment_id?: string | null
          payment_method?: string | null
          proof_of_completion_files?: Json | null
          review_submitted?: boolean
          service_id?: number | null
          status?: string
          uploaded_files?: Json | null
          user_details?: Json | null
          user_id: string
          user_messages?: Json | null
        }
        Update: {
          admin_notes?: Json | null
          completed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          discount_amount?: number | null
          final_price?: number | null
          id?: number
          original_price?: number | null
          payment_id?: string | null
          payment_method?: string | null
          proof_of_completion_files?: Json | null
          review_submitted?: boolean
          service_id?: number | null
          status?: string
          uploaded_files?: Json | null
          user_details?: Json | null
          user_id?: string
          user_messages?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: number
          is_read: boolean
          message: string
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: number
          is_read?: boolean
          message: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: number
          is_read?: boolean
          message?: string
          subject?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          applicable_services: number[] | null
          code: string
          created_at: string
          discount_type: "percentage" | "fixed_amount"
          discount_value: number
          id: number
          is_active: boolean
          max_discount: number | null
          min_purchase_amount: number
          usage_count: number
          usage_limit: number | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          applicable_services?: number[] | null
          code: string
          created_at?: string
          discount_type: "percentage" | "fixed_amount"
          discount_value: number
          id?: number
          is_active?: boolean
          max_discount?: number | null
          min_purchase_amount?: number
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applicable_services?: number[] | null
          code?: string
          created_at?: string
          discount_type?: "percentage" | "fixed_amount"
          discount_value?: number
          id?: number
          is_active?: boolean
          max_discount?: number | null
          min_purchase_amount?: number
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: number
          is_read: boolean
          link: string | null
          message: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: number
          is_read?: boolean
          link?: string | null
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: number
          is_read?: boolean
          link?: string | null
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      payment_gateways: {
        Row: {
          config: Json | null
          created_at: string | null
          display_order: number
          icon_name: string
          id: number
          is_active: boolean
          key: string
          name: string
        }
        Insert: {
          config?: Json | null
          created_at?: string | null
          display_order?: number
          icon_name: string
          id?: number
          is_active?: boolean
          key: string
          name: string
        }
        Update: {
          config?: Json | null
          created_at?: string | null
          display_order?: number
          icon_name?: string
          id?: number
          is_active?: boolean
          key?: string
          name?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          category: string
          created_at: string
          description: string | null
          details: Json | null
          exam_name: string | null
          id: number
          instagram_url: string | null
          jurisdiction: string
          link_url: string
          post_date: string
          related_service_id: number | null
          state: string | null
          title: string
          tutorial_video_url: string | null
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          details?: Json | null
          exam_name?: string | null
          id?: number
          instagram_url?: string | null
          jurisdiction: string
          link_url: string
          post_date: string
          related_service_id?: number | null
          state?: string | null
          title: string
          tutorial_video_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          details?: Json | null
          exam_name?: string | null
          id?: number
          instagram_url?: string | null
          jurisdiction?: string
          link_url?: string
          post_date?: string
          related_service_id?: number | null
          state?: string | null
          title?: string
          tutorial_video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_related_service_id_fkey"
            columns: ["related_service_id"]
            referencedRelation: "services"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cod_enabled: boolean
          dob: string | null
          email: string | null
          full_name: string | null
          id: string
          mobile_number: string | null
          role: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          cod_enabled?: boolean
          dob?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          mobile_number?: string | null
          role?: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          cod_enabled?: boolean
          dob?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          mobile_number?: string | null
          role?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      promo_banners: {
        Row: {
          coupon_id: number | null
          created_at: string
          display_order: number
          id: number
          image_url: string | null
          is_active: boolean
          link_url: string | null
          mobile_image_url: string | null
        }
        Insert: {
          coupon_id?: number | null
          created_at?: string
          display_order?: number
          id?: number
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          mobile_image_url?: string | null
        }
        Update: {
          coupon_id?: number | null
          created_at?: string
          display_order?: number
          id?: number
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          mobile_image_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promo_banners_coupon_id_fkey"
            columns: ["coupon_id"]
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          }
        ]
      }
      reviews: {
        Row: {
          booking_id: number
          comment: string | null
          created_at: string
          id: number
          is_approved: boolean
          rating: number
          service_id: number
          user_id: string
        }
        Insert: {
          booking_id: number
          comment?: string | null
          created_at?: string
          id?: number
          is_approved?: boolean
          rating: number
          service_id: number
          user_id: string
        }
        Update: {
          booking_id?: number
          comment?: string | null
          created_at?: string
          id?: number
          is_approved?: boolean
          rating?: number
          service_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_service_id_fkey"
            columns: ["service_id"]
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      services: {
        Row: {
          booking_config: Json | null
          description: string | null
          display_order: number
          icon_url: string | null
          id: number
          is_bookable: boolean
          is_featured: boolean
          name: string
          parent_id: number | null
          price: number | null
        }
        Insert: {
          booking_config?: Json | null
          description?: string | null
          display_order?: number
          icon_url?: string | null
          id?: number
          is_bookable?: boolean
          is_featured?: boolean
          name: string
          parent_id?: number | null
          price?: number | null
        }
        Update: {
          booking_config?: Json | null
          description?: string | null
          display_order?: number
          icon_url?: string | null
          id?: number
          is_bookable?: boolean
          is_featured?: boolean
          name?: string
          parent_id?: number | null
          price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_parent_id_fkey"
            columns: ["parent_id"]
            referencedRelation: "services"
            referencedColumns: ["id"]
          }
        ]
      }
      settings: {
        Row: {
          key: string
          updated_at: string | null
          value: Json | null
        }
        Insert: {
          key: string
          updated_at?: string | null
          value?: Json | null
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: Json | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_my_role: {
        Args: Record<PropertyKey, never>
        Returns: string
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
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
      activity_log: {
        Row: {
          action: string
          actor: string | null
          actor_email: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor?: string | null
          actor_email?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor?: string | null
          actor_email?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          active: boolean
          created_at: string
          ends_at: string | null
          id: string
          image_desktop: string | null
          image_mobile: string | null
          link: string | null
          starts_at: string | null
          text: string | null
          title: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          ends_at?: string | null
          id?: string
          image_desktop?: string | null
          image_mobile?: string | null
          link?: string | null
          starts_at?: string | null
          text?: string | null
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          ends_at?: string | null
          id?: string
          image_desktop?: string | null
          image_mobile?: string | null
          link?: string | null
          starts_at?: string | null
          text?: string | null
          title?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          channel: string
          created_at: string
          ends_at: string | null
          id: string
          name: string
          spend: number
          starts_at: string | null
          utm_campaign: string | null
        }
        Insert: {
          channel: string
          created_at?: string
          ends_at?: string | null
          id?: string
          name: string
          spend?: number
          starts_at?: string | null
          utm_campaign?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          name?: string
          spend?: number
          starts_at?: string | null
          utm_campaign?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          image: string | null
          image_alt: string | null
          name: string
          position: number
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_alt?: string | null
          name: string
          position?: number
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          image_alt?: string | null
          name?: string
          position?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          contact: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          contact?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          contact?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      custom_requests: {
        Row: {
          assignee: string | null
          attachments: string[]
          budget: string | null
          category: string | null
          city: string | null
          client_id: string | null
          created_at: string
          deadline: string | null
          description: string
          email: string | null
          final_price: number | null
          id: string
          name: string
          notes: string | null
          order_id: string | null
          phone: string | null
          protocol: number
          qty: number
          quote: Json
          quote_deadline: string | null
          quote_status: string
          size: string | null
          status: string
          updated_at: string
        }
        Insert: {
          assignee?: string | null
          attachments?: string[]
          budget?: string | null
          category?: string | null
          city?: string | null
          client_id?: string | null
          created_at?: string
          deadline?: string | null
          description: string
          email?: string | null
          final_price?: number | null
          id?: string
          name: string
          notes?: string | null
          order_id?: string | null
          phone?: string | null
          protocol?: number
          qty?: number
          quote?: Json
          quote_deadline?: string | null
          quote_status?: string
          size?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          assignee?: string | null
          attachments?: string[]
          budget?: string | null
          category?: string | null
          city?: string | null
          client_id?: string | null
          created_at?: string
          deadline?: string | null
          description?: string
          email?: string | null
          final_price?: number | null
          id?: string
          name?: string
          notes?: string | null
          order_id?: string | null
          phone?: string | null
          protocol?: number
          qty?: number
          quote?: Json
          quote_deadline?: string | null
          quote_status?: string
          size?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custom_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_profiles: {
        Row: {
          email: string
          notes: string | null
          tags: string[]
          updated_at: string
        }
        Insert: {
          email: string
          notes?: string | null
          tags?: string[]
          updated_at?: string
        }
        Update: {
          email?: string
          notes?: string | null
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      discounts: {
        Row: {
          active: boolean
          automatic: boolean
          buy_qty: number | null
          categories: string[]
          code: string | null
          created_at: string
          ends_at: string | null
          get_qty: number | null
          id: string
          max_uses: number | null
          min_order: number
          name: string
          per_customer: number | null
          product_slugs: string[]
          starts_at: string | null
          type: string
          updated_at: string
          uses: number
          value: number
        }
        Insert: {
          active?: boolean
          automatic?: boolean
          buy_qty?: number | null
          categories?: string[]
          code?: string | null
          created_at?: string
          ends_at?: string | null
          get_qty?: number | null
          id?: string
          max_uses?: number | null
          min_order?: number
          name: string
          per_customer?: number | null
          product_slugs?: string[]
          starts_at?: string | null
          type: string
          updated_at?: string
          uses?: number
          value?: number
        }
        Update: {
          active?: boolean
          automatic?: boolean
          buy_qty?: number | null
          categories?: string[]
          code?: string | null
          created_at?: string
          ends_at?: string | null
          get_qty?: number | null
          id?: string
          max_uses?: number | null
          min_order?: number
          name?: string
          per_customer?: number | null
          product_slugs?: string[]
          starts_at?: string | null
          type?: string
          updated_at?: string
          uses?: number
          value?: number
        }
        Relationships: []
      }
      dynamic_qrs: {
        Row: {
          active: boolean
          bg: string
          client_id: string | null
          created_at: string
          destination: string
          ecc: string
          fg: string
          id: string
          kind: string
          label: string
          last_scanned_at: string | null
          margin: number
          order_id: string | null
          project: string | null
          scan_count: number
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          bg?: string
          client_id?: string | null
          created_at?: string
          destination: string
          ecc?: string
          fg?: string
          id?: string
          kind: string
          label: string
          last_scanned_at?: string | null
          margin?: number
          order_id?: string | null
          project?: string | null
          scan_count?: number
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          bg?: string
          client_id?: string | null
          created_at?: string
          destination?: string
          ecc?: string
          fg?: string
          id?: string
          kind?: string
          label?: string
          last_scanned_at?: string | null
          margin?: number
          order_id?: string | null
          project?: string | null
          scan_count?: number
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dynamic_qrs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dynamic_qrs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          active: boolean
          answer: string
          created_at: string
          id: string
          position: number
          question: string
        }
        Insert: {
          active?: boolean
          answer: string
          created_at?: string
          id?: string
          position?: number
          question: string
        }
        Update: {
          active?: boolean
          answer?: string
          created_at?: string
          id?: string
          position?: number
          question?: string
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          actor: string | null
          created_at: string
          id: string
          material_id: string | null
          note: string | null
          order_id: string | null
          product_id: string | null
          qty: number
          type: string
        }
        Insert: {
          actor?: string | null
          created_at?: string
          id?: string
          material_id?: string | null
          note?: string | null
          order_id?: string | null
          product_id?: string | null
          qty: number
          type: string
        }
        Update: {
          actor?: string | null
          created_at?: string
          id?: string
          material_id?: string | null
          note?: string | null
          order_id?: string | null
          product_id?: string | null
          qty?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          available_g: number
          brand: string | null
          color: string | null
          created_at: string
          id: string
          min_g: number
          name: string
          purchased_at: string | null
          roll_price: number
          supplier: string | null
          type: string
          updated_at: string
          weight_g: number
        }
        Insert: {
          available_g?: number
          brand?: string | null
          color?: string | null
          created_at?: string
          id?: string
          min_g?: number
          name: string
          purchased_at?: string | null
          roll_price?: number
          supplier?: string | null
          type?: string
          updated_at?: string
          weight_g?: number
        }
        Update: {
          available_g?: number
          brand?: string | null
          color?: string | null
          created_at?: string
          id?: string
          min_g?: number
          name?: string
          purchased_at?: string | null
          roll_price?: number
          supplier?: string | null
          type?: string
          updated_at?: string
          weight_g?: number
        }
        Relationships: []
      }
      media: {
        Row: {
          alt: string | null
          created_at: string
          height: number | null
          id: string
          mime: string | null
          path: string
          size: number | null
          url: string
          width: number | null
        }
        Insert: {
          alt?: string | null
          created_at?: string
          height?: number | null
          id?: string
          mime?: string | null
          path: string
          size?: number | null
          url: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          created_at?: string
          height?: number | null
          id?: string
          mime?: string | null
          path?: string
          size?: number | null
          url?: string
          width?: number | null
        }
        Relationships: []
      }
      order_events: {
        Row: {
          actor: string | null
          created_at: string
          id: string
          message: string
          order_id: string
          type: string
        }
        Insert: {
          actor?: string | null
          created_at?: string
          id?: string
          message: string
          order_id: string
          type: string
        }
        Update: {
          actor?: string | null
          created_at?: string
          id?: string
          message?: string
          order_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          image: string | null
          order_id: string
          product_id: string | null
          product_name: string
          qty: number
          unit_cost: number | null
          unit_price: number
          variant: string | null
          variant_id: string | null
        }
        Insert: {
          id?: string
          image?: string | null
          order_id: string
          product_id?: string | null
          product_name: string
          qty: number
          unit_cost?: number | null
          unit_price: number
          variant?: string | null
          variant_id?: string | null
        }
        Update: {
          id?: string
          image?: string | null
          order_id?: string
          product_id?: string | null
          product_name?: string
          qty?: number
          unit_cost?: number | null
          unit_price?: number
          variant?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: Json
          channel: string
          coupon: string | null
          created_at: string
          customer_name: string
          discount: number
          email: string | null
          id: string
          material_applied: boolean
          notes: string | null
          number: number
          payment_method: string
          payment_status: string
          phone: string | null
          production: Json
          production_status: string
          shipping: number
          status: string
          stock_applied: boolean
          subtotal: number
          total: number
          tracking_code: string | null
          updated_at: string
          utm: Json
        }
        Insert: {
          address?: Json
          channel?: string
          coupon?: string | null
          created_at?: string
          customer_name: string
          discount?: number
          email?: string | null
          id?: string
          material_applied?: boolean
          notes?: string | null
          number?: never
          payment_method?: string
          payment_status?: string
          phone?: string | null
          production?: Json
          production_status?: string
          shipping?: number
          status?: string
          stock_applied?: boolean
          subtotal?: number
          total?: number
          tracking_code?: string | null
          updated_at?: string
          utm?: Json
        }
        Update: {
          address?: Json
          channel?: string
          coupon?: string | null
          created_at?: string
          customer_name?: string
          discount?: number
          email?: string | null
          id?: string
          material_applied?: boolean
          notes?: string | null
          number?: never
          payment_method?: string
          payment_status?: string
          phone?: string | null
          production?: Json
          production_status?: string
          shipping?: number
          status?: string
          stock_applied?: boolean
          subtotal?: number
          total?: number
          tracking_code?: string | null
          updated_at?: string
          utm?: Json
        }
        Relationships: []
      }
      product_materials: {
        Row: {
          grams: number
          id: string
          material_id: string
          product_id: string
        }
        Insert: {
          grams: number
          id?: string
          material_id: string
          product_id: string
        }
        Update: {
          grams?: number
          id?: string
          material_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_materials_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_materials_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          active: boolean
          created_at: string
          id: string
          image: string | null
          name: string
          options: Json
          position: number
          price: number | null
          product_id: string
          sku: string | null
          stock: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          image?: string | null
          name: string
          options?: Json
          position?: number
          price?: number | null
          product_id: string
          sku?: string | null
          stock?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          image?: string | null
          name?: string
          options?: Json
          position?: number
          price?: number | null
          product_id?: string
          sku?: string | null
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          category: string | null
          collection: string | null
          color: string | null
          compare_at: number | null
          cost: number | null
          created_at: string
          deleted_at: string | null
          description: string | null
          dimensions: string | null
          extra_days: number
          featured: boolean
          id: string
          image_alts: string[]
          images: string[]
          is_custom: boolean
          is_physical: boolean
          made_to_order: boolean
          material: string | null
          min_stock: number
          name: string
          other_cost: number
          packaging_cost: number
          position: number
          price: number
          production_hours: number | null
          seo_description: string | null
          seo_title: string | null
          sku: string | null
          slug: string
          status: string
          stock: number
          tags: string[]
          updated_at: string
          videos: string[]
          weight_g: number | null
        }
        Insert: {
          barcode?: string | null
          category?: string | null
          collection?: string | null
          color?: string | null
          compare_at?: number | null
          cost?: number | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          dimensions?: string | null
          extra_days?: number
          featured?: boolean
          id?: string
          image_alts?: string[]
          images?: string[]
          is_custom?: boolean
          is_physical?: boolean
          made_to_order?: boolean
          material?: string | null
          min_stock?: number
          name: string
          other_cost?: number
          packaging_cost?: number
          position?: number
          price?: number
          production_hours?: number | null
          seo_description?: string | null
          seo_title?: string | null
          sku?: string | null
          slug: string
          status?: string
          stock?: number
          tags?: string[]
          updated_at?: string
          videos?: string[]
          weight_g?: number | null
        }
        Update: {
          barcode?: string | null
          category?: string | null
          collection?: string | null
          color?: string | null
          compare_at?: number | null
          cost?: number | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          dimensions?: string | null
          extra_days?: number
          featured?: boolean
          id?: string
          image_alts?: string[]
          images?: string[]
          is_custom?: boolean
          is_physical?: boolean
          made_to_order?: boolean
          material?: string | null
          min_stock?: number
          name?: string
          other_cost?: number
          packaging_cost?: number
          position?: number
          price?: number
          production_hours?: number | null
          seo_description?: string | null
          seo_title?: string | null
          sku?: string | null
          slug?: string
          status?: string
          stock?: number
          tags?: string[]
          updated_at?: string
          videos?: string[]
          weight_g?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      qr_history: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          id: string
          imported_at: string
          kind: string
          label: string | null
          settings: Json
          source_key: string
        }
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string
          id?: string
          imported_at?: string
          kind: string
          label?: string | null
          settings?: Json
          source_key: string
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          id?: string
          imported_at?: string
          kind?: string
          label?: string | null
          settings?: Json
          source_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_history_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_templates: {
        Row: {
          bg: string
          created_at: string
          fg: string
          id: string
          kind: string
          layout: string
          name: string
        }
        Insert: {
          bg?: string
          created_at?: string
          fg?: string
          id?: string
          kind: string
          layout?: string
          name: string
        }
        Update: {
          bg?: string
          created_at?: string
          fg?: string
          id?: string
          kind?: string
          layout?: string
          name?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string
          customer: string
          id: string
          image: string | null
          product: string | null
          rating: number
          status: string
          text: string | null
        }
        Insert: {
          created_at?: string
          customer: string
          id?: string
          image?: string | null
          product?: string | null
          rating: number
          status?: string
          text?: string | null
        }
        Update: {
          created_at?: string
          customer?: string
          id?: string
          image?: string | null
          product?: string | null
          rating?: number
          status?: string
          text?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_coupon: {
        Args: { _code: string; _subtotal: number }
        Returns: Json
      }
      convert_request_to_order: { Args: { _id: string }; Returns: string }
      create_order: {
        Args: { _customer: Json; _items: Json; _payment_method: string }
        Returns: number
      }
      create_order_v2: {
        Args: {
          _coupon: string
          _customer: Json
          _items: Json
          _payment_method: string
          _utm: Json
        }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_activity: {
        Args: { _action: string; _entity: string; _entity_id: string }
        Returns: undefined
      }
      order_action: {
        Args: { _action: string; _order_id: string; _payload?: Json }
        Returns: undefined
      }
      resolve_qr: { Args: { _slug: string }; Returns: string }
      set_admin: {
        Args: { _make_admin: boolean; _user_id: string }
        Returns: undefined
      }
      stock_move: {
        Args: {
          _material_id: string
          _note: string
          _product_id: string
          _qty: number
          _type: string
        }
        Returns: undefined
      }
      storefront: { Args: { _preview?: boolean }; Returns: Json }
      submit_custom_request: { Args: { _data: Json }; Returns: string }
      submit_custom_request_v2: {
        Args: { _attachments: string[]; _data: Json }
        Returns: Json
      }
      track_order: { Args: { _email: string; _number: number }; Returns: Json }
    }
    Enums: {
      app_role: "admin"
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
    Enums: {
      app_role: ["admin"],
    },
  },
} as const

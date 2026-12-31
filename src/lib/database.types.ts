/**
 * Tipos do banco (schema "public").
 *
 * Escrito no mesmo formato gerado pela CLI do Supabase. Sempre que mudar
 * uma migration, regenere com:
 *   npx supabase gen types typescript --project-id <id> --schema public > src/lib/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type PartnerColor = Database['public']['Enums']['partner_color']
/** Colunas de texto com CHECK no banco (a CLI geraria só `string`). */
type ChallengeMode = 'couple' | 'teams'
type TeamColor = 'coral' | 'teal' | 'blue'
type TeamMascot =
  | 'capivara'
  | 'arara-caninde'
  | 'tucano'
  | 'veado-campeiro'
  // Aposentados: só em casais antigos.
  | 'onca-pintada'
  | 'ariranha'
  | 'lobo-guara'

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '13.0.5'
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string
          avatar_url: string | null
          notify_partner_checkin: boolean
          allow_nudges: boolean
          weekly_weight_reminder: boolean
          notify_reactions: boolean
          created_at: string
        }
        Insert: {
          id: string
          display_name: string
          avatar_url?: string | null
          notify_partner_checkin?: boolean
          allow_nudges?: boolean
          weekly_weight_reminder?: boolean
          notify_reactions?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          avatar_url?: string | null
          notify_partner_checkin?: boolean
          allow_nudges?: boolean
          weekly_weight_reminder?: boolean
          notify_reactions?: boolean
          created_at?: string
        }
        Relationships: []
      }
      challenges: {
        Row: {
          id: string
          name: string
          start_date: string
          duration_days: number
          end_date: string
          /** couple = Duelo no Casal · teams = Duelo entre Casais. */
          mode: ChallengeMode
          max_teams: number
          /** null no Duelo entre Casais (não tem Meta Cooperativa). */
          coop_goal_pts: number | null
          together_bonus_pts: number
          immunity_cards_per_person: number
          weekly_weight_enabled: boolean
          timezone: string
          invite_code: string
          status: Database['public']['Enums']['challenge_status']
          created_by: string
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          start_date: string
          duration_days: number
          mode?: ChallengeMode
          max_teams?: number
          coop_goal_pts?: number | null
          together_bonus_pts?: number
          immunity_cards_per_person?: number
          weekly_weight_enabled?: boolean
          timezone?: string
          invite_code: string
          status?: Database['public']['Enums']['challenge_status']
          created_by: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          start_date?: string
          duration_days?: number
          mode?: ChallengeMode
          max_teams?: number
          coop_goal_pts?: number | null
          together_bonus_pts?: number
          immunity_cards_per_person?: number
          weekly_weight_enabled?: boolean
          timezone?: string
          invite_code?: string
          status?: Database['public']['Enums']['challenge_status']
          created_by?: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'challenges_created_by_fkey'
            columns: ['created_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      challenge_members: {
        Row: {
          challenge_id: string
          user_id: string
          /** Cor da pessoa dentro do casal (única por casal). */
          color: PartnerColor
          /** Casal no Duelo entre Casais; null no Duelo no Casal. */
          team_id: string | null
          joined_at: string
          result_seen_at: string | null
        }
        Insert: {
          challenge_id: string
          user_id: string
          color: PartnerColor
          team_id?: string | null
          joined_at?: string
          result_seen_at?: string | null
        }
        Update: {
          challenge_id?: string
          user_id?: string
          color?: PartnerColor
          team_id?: string | null
          joined_at?: string
          result_seen_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'challenge_members_team_fkey'
            columns: ['team_id', 'challenge_id']
            isOneToOne: false
            referencedRelation: 'challenge_teams'
            referencedColumns: ['id', 'challenge_id']
          },
          {
            foreignKeyName: 'challenge_members_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'challenge_members_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      /** Os casais de um Duelo entre Casais. Só as RPCs gravam. */
      challenge_teams: {
        Row: {
          id: string
          challenge_id: string
          name: string
          color: TeamColor
          mascot: TeamMascot
          /** "Sim" deste casal para cancelar o desafio em andamento. */
          cancel_requested_at: string | null
          cancel_requested_by: string | null
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'challenge_teams_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
        ]
      }
      /** Código para completar cada casal (a RLS só mostra o do próprio casal). */
      team_invites: {
        Row: { team_id: string; code: string }
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'team_invites_team_id_fkey'
            columns: ['team_id']
            isOneToOne: true
            referencedRelation: 'challenge_teams'
            referencedColumns: ['id']
          },
        ]
      }
      challenge_rewards: {
        Row: {
          id: string
          challenge_id: string
          kind: Database['public']['Enums']['reward_kind']
          emoji: string
          title: string
          is_custom: boolean
        }
        Insert: {
          id?: string
          challenge_id: string
          kind: Database['public']['Enums']['reward_kind']
          emoji: string
          title: string
          is_custom?: boolean
        }
        Update: {
          id?: string
          challenge_id?: string
          kind?: Database['public']['Enums']['reward_kind']
          emoji?: string
          title?: string
          is_custom?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'challenge_rewards_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
        ]
      }
      activities: {
        Row: {
          id: string
          challenge_id: string
          name: string
          icon: string
          points: number
          proof: Database['public']['Enums']['proof_type']
          counts_as_workout: boolean
          position: number
          /** Coluna gerada: icon = 'droplet'. */
          is_water: boolean
          /** forca | cardio | esportes | corpo-mente | agua | dieta; null = atividade antiga. */
          category_key: string | null
        }
        Insert: {
          id?: string
          challenge_id: string
          name: string
          icon?: string
          points: number
          proof?: Database['public']['Enums']['proof_type']
          counts_as_workout?: boolean
          position?: number
          category_key?: string | null
        }
        Update: {
          id?: string
          challenge_id?: string
          name?: string
          icon?: string
          points?: number
          proof?: Database['public']['Enums']['proof_type']
          counts_as_workout?: boolean
          position?: number
          category_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'activities_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
        ]
      }
      check_ins: {
        Row: {
          id: string
          challenge_id: string
          user_id: string
          kind: Database['public']['Enums']['checkin_kind']
          local_date: string
          activity_id: string | null
          points: number
          is_workout: boolean
          trained_together: boolean
          effort: number | null
          caption: string | null
          photo_path: string | null
          /** Só para gravar; para ler, use check_in_details. */
          water_ml: number | null
          /** Modalidade feita (ex.: "Funcional"); null no Day Off. */
          modality_name: string | null
          source_check_in_id: string | null
          /** Pontos no placar (0 se a categoria já pontuou no dia). `points` = Meta Cooperativa. */
          competitive_points: number
          /** Só para gravar; para ler, use check_in_details. */
          day_off_reason: string | null
          refunded_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          challenge_id: string
          user_id: string
          kind: Database['public']['Enums']['checkin_kind']
          /** Preenchido pelo trigger: não envie. */
          local_date?: string
          activity_id?: string | null
          points?: number
          is_workout?: boolean
          trained_together?: boolean
          effort?: number | null
          caption?: string | null
          photo_path?: string | null
          water_ml?: number | null
          modality_name?: string | null
          source_check_in_id?: string | null
          /** Calculado pelo trigger: não envie. */
          competitive_points?: number
          day_off_reason?: string | null
          refunded_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          challenge_id?: string
          user_id?: string
          kind?: Database['public']['Enums']['checkin_kind']
          local_date?: string
          activity_id?: string | null
          points?: number
          is_workout?: boolean
          trained_together?: boolean
          effort?: number | null
          caption?: string | null
          photo_path?: string | null
          water_ml?: number | null
          modality_name?: string | null
          source_check_in_id?: string | null
          /** Calculado pelo trigger: não envie. */
          competitive_points?: number
          day_off_reason?: string | null
          refunded_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'check_ins_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'check_ins_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'check_ins_activity_id_fkey'
            columns: ['activity_id']
            isOneToOne: false
            referencedRelation: 'activities'
            referencedColumns: ['id']
          },
        ]
      }
      /** Litros de água e motivo do Day Off: a RLS só mostra os do próprio casal. */
      check_in_details: {
        Row: {
          check_in_id: string
          water_ml: number | null
          day_off_reason: string | null
          /** O mesmo check-in no outro desafio, se foi publicado nos dois (migration 20261231030000). */
          twin_check_in_id: string | null
          twin_challenge_id: string | null
        }
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'check_in_details_check_in_id_fkey'
            columns: ['check_in_id']
            isOneToOne: true
            referencedRelation: 'check_ins'
            referencedColumns: ['id']
          },
        ]
      }
      reactions: {
        Row: {
          check_in_id: string
          user_id: string
          emoji: string
          created_at: string
        }
        Insert: {
          check_in_id: string
          user_id: string
          emoji: string
          created_at?: string
        }
        Update: {
          check_in_id?: string
          user_id?: string
          emoji?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reactions_check_in_id_fkey'
            columns: ['check_in_id']
            isOneToOne: false
            referencedRelation: 'check_ins'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'reactions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      user_settings: {
        Row: {
          user_id: string
          onboarding_completed: boolean
          updated_at: string
        }
        Insert: {
          user_id?: string
          onboarding_completed?: boolean
          updated_at?: string
        }
        Update: {
          user_id?: string
          onboarding_completed?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      weight_logs: {
        Row: {
          id: string
          challenge_id: string
          user_id: string
          week_number: number
          weight_kg: number
          created_at: string
        }
        Insert: {
          id?: string
          challenge_id: string
          user_id: string
          /** Preenchido pelo trigger: não envie. */
          week_number?: number
          weight_kg: number
          created_at?: string
        }
        Update: {
          id?: string
          challenge_id?: string
          user_id?: string
          week_number?: number
          weight_kg?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'weight_logs_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'weight_logs_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      nudges: {
        Row: {
          id: string
          challenge_id: string
          from_user: string
          to_user: string
          local_date: string
          seen_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          challenge_id: string
          from_user: string
          to_user: string
          /** Preenchido pelo trigger: não envie. */
          local_date?: string
          seen_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          challenge_id?: string
          from_user?: string
          to_user?: string
          local_date?: string
          seen_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'nudges_challenge_id_fkey'
            columns: ['challenge_id']
            isOneToOne: false
            referencedRelation: 'challenges'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'nudges_from_user_fkey'
            columns: ['from_user']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'nudges_to_user_fkey'
            columns: ['to_user']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent: string | null
          created_at: string
          last_seen_at: string
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent?: string | null
          created_at?: string
          last_seen_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          user_agent?: string | null
          created_at?: string
          last_seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'push_subscriptions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_challenge: {
        Args: {
          p_name: string
          p_start_date: string
          p_duration_days: number
          p_coop_goal_pts: number
          p_together_bonus_pts: number
          p_immunity_cards: number
          p_weekly_weight: boolean
          p_x1_reward: Json
          p_coop_reward: Json
          p_activities: Json
        }
        Returns: Database['public']['Tables']['challenges']['Row']
      }
      create_teams_challenge: {
        Args: {
          p_name: string
          p_start_date: string
          p_duration_days: number
          p_together_bonus_pts: number
          p_immunity_cards: number
          p_weekly_weight: boolean
          p_reward: Json
          p_activities: Json
          p_team: Json
        }
        Returns: Database['public']['Tables']['challenges']['Row']
      }
      get_invite_preview: {
        Args: { p_code: string }
        Returns: {
          challenge_name: string
          creator_name: string
          start_date: string
          duration_days: number
          coop_goal_pts: number | null
          x1_reward_emoji: string | null
          x1_reward_title: string | null
          coop_reward_emoji: string | null
          coop_reward_title: string | null
          is_open: boolean
          mode: ChallengeMode
          /** partner = completa um casal · rival = casal adversário. */
          invite_kind: 'partner' | 'rival'
          teams: { name: string; color: TeamColor; mascot: TeamMascot; is_yours: boolean; members: string[] }[]
        }[]
      }
      get_invite_status: {
        Args: { p_code: string }
        Returns: string
      }
      join_challenge: {
        Args: { p_code: string }
        Returns: string
      }
      join_as_rival_team: {
        Args: { p_code: string; p_team: Json }
        Returns: string
      }
      /** Sai da sala de espera (quem criou usa cancel_challenge). */
      leave_challenge: {
        Args: { p_challenge_id: string }
        Returns: undefined
      }
      cancel_challenge: {
        Args: { p_challenge_id: string }
        Returns: undefined
      }
      cancel_active_challenge: {
        Args: { p_challenge_id: string; p_confirmation: string }
        Returns: undefined
      }
      /** Retira o "sim" do meu casal para cancelar (Duelo entre Casais). */
      withdraw_cancel_request: {
        Args: { p_challenge_id: string }
        Returns: undefined
      }
      register_push_subscription: {
        Args: { p_endpoint: string; p_p256dh: string; p_auth: string; p_user_agent?: string | null }
        Returns: undefined
      }
      unregister_push_subscription: {
        Args: { p_endpoint: string }
        Returns: undefined
      }
      send_test_push: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_challenge_result_seen: {
        Args: { p_challenge_id: string }
        Returns: undefined
      }
      /** Remove o próprio check-in (migration 20261230). Devolve o caminho da foto a apagar, ou null. */
      delete_check_in: {
        Args: { p_check_in_id: string }
        Returns: string | null
      }
      /** Remove dos dois desafios. Devolve os caminhos das fotos a apagar. */
      delete_check_in_twice: {
        Args: { p_check_in_id: string }
        Returns: string[]
      }
      /** O mesmo check-in (ou Day Off) em dois desafios: tudo ou nada. */
      publish_check_in_twice: {
        Args: { p_main: Json; p_twin: Json }
        Returns: Database['public']['Tables']['check_ins']['Row'][]
      }
      get_scoreboard: {
        Args: { p_challenge_id: string }
        Returns: {
          user_id: string
          display_name: string
          avatar_url: string | null
          color: PartnerColor
          /** Placar (soma de competitive_points). */
          points: number
          /** Tudo que a pessoa somou para a Meta do Casal. */
          coop_points: number
          current_streak: number
          best_streak: number
          cards_left: number
          trained_today: boolean
          day_off_today: boolean
          last_check_in_at: string | null
        }[]
      }
      /** Placar por casal (Duelo entre Casais). */
      get_team_scoreboard: {
        Args: { p_challenge_id: string }
        Returns: {
          team_id: string
          members_points: number
          together_days: number
          bonus_points: number
          total_points: number
          /** Dias em que os dois do casal treinaram (desempate). */
          sync_days: number
        }[]
      }
      get_coop_progress: {
        Args: { p_challenge_id: string }
        Returns: {
          members_points: number
          together_days: number
          bonus_points: number
          total_points: number
          goal_points: number
        }[]
      }
      get_challenge_stats: {
        Args: { p_challenge_id: string }
        Returns: {
          together_workouts: number
          best_streak: number
          favorite_activity: string | null
          total_check_ins: number
        }[]
      }
      get_weekly_consistency: {
        Args: { p_challenge_id: string }
        Returns: {
          week_number: number
          user_id: string
          active_days: number
        }[]
      }
      get_couple_duels: {
        Args: { p_challenge_id: string }
        Returns: {
          challenge_id: string
          ended_at: string
          won: boolean
          margin: number
          was_behind: boolean
          always_synced: boolean
        }[]
      }
      get_achievement_book: {
        Args: { p_challenge_id: string }
        Returns: {
          achievement_key: string
          user_id: string | null
          progress: number
          target: number | null
          times: number
          first_unlocked_at: string | null
          last_unlocked_at: string | null
          is_new: boolean
          in_challenge: string[]
        }[]
      }
      mark_achievement_seen: { Args: { p_key: string }; Returns: undefined }
      local_moment: { Args: { p_at: string; p_timezone: string }; Returns: string }
      get_achievements: {
        Args: { p_challenge_id: string }
        Returns: {
          achievement_key: string
          user_id: string | null
          progress: number
          target: number
          unlocked_at: string | null
        }[]
      }
    }
    Enums: {
      challenge_status: 'waiting' | 'active' | 'cancelled'
      partner_color: 'coral' | 'teal'
      proof_type: 'live_photo' | 'photo_or_print' | 'none'
      reward_kind: 'x1' | 'coop'
      checkin_kind: 'activity' | 'day_off'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database['public']

/** Linha de uma tabela: Tables<'profiles'> */
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row']
/** Payload de insert: TablesInsert<'check_ins'> */
export type TablesInsert<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Insert']
/** Payload de update: TablesUpdate<'profiles'> */
export type TablesUpdate<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Update']
/** Valores de um enum: Enums<'proof_type'> */
export type Enums<T extends keyof PublicSchema['Enums']> = PublicSchema['Enums'][T]

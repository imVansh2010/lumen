/** Shows "Forgot password?" on the sign-in form. It needs the email service in
    supabase/config.toml. Build with VITE_EMAIL_ON=0 to hide it. */
export const EMAIL_ON = import.meta.env.VITE_EMAIL_ON !== '0'

/* Where accounts live. Both values are meant to be public: what a player can read or change is
   decided by the database's own rules (supabase/migrations).
   The variables are for tests, which point the game somewhere else. */

export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || 'https://admrivzbecaiehlnhetb.supabase.co'
export const SUPABASE_KEY: string =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_bcKH85QPpBCz0wTIg_g4YQ_fnn3w-sP'

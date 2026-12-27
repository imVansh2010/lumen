/** Turn on once the project can send email (see supabase/config.toml). It shows
    "Forgot password?" on the sign-in form. */
export const EMAIL_ON = import.meta.env.VITE_EMAIL_ON === '1'

/* Where accounts live. Both values are meant to be public: what a player can read or change is
   decided by the database's own rules (supabase/migrations).
   The variables are for tests, which point the game somewhere else. */

export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || 'https://admrivzbecaiehlnhetb.supabase.co'
export const SUPABASE_KEY: string =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_bcKH85QPpBCz0wTIg_g4YQ_fnn3w-sP'

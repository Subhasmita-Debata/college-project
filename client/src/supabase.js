import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://klgngidhtayfchdxjodc.supabase.co'
const supabaseKey = 'sb_publishable_pFdaR6yC8r2U5RPYxbJ8Rg_s6AwVkKn'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)
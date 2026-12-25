const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** null selama .env.local belum diisi, supaya situs tetap bisa dibuka. */
export const supabaseEnv = url && key ? { url, key } : null;

// =====================================
// CONEXIÓN A SUPABASE - EDUCSEX
// =====================================

const SUPABASE_URL = "https://opuaxiglumdlmshnbqcu.supabase.co";
const SUPABASE_KEY = "sb_publishable_lH-G9wu6A8lQlMu4-tYzGQ_PhK6eYbP";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
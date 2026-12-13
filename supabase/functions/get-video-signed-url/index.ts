import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const getStoragePath = (videoUrl: string): string | null => {
  if (!videoUrl.startsWith("http")) return videoUrl.replace(/^\/+/, "");

  const url = new URL(videoUrl);
  const marker = "/storage/v1/object/public/videos/";
  if (!url.pathname.includes(marker)) return null;
  return decodeURIComponent(url.pathname.split(marker)[1]);
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return jsonResponse({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return jsonResponse({ error: "Unauthorized" }, 401);

    const body = await req.json();
    const videoUrl = typeof body?.videoUrl === "string" ? body.videoUrl : "";
    if (!videoUrl || videoUrl.length > 2048) return jsonResponse({ error: "Invalid video" }, 400);

    const storagePath = getStoragePath(videoUrl);
    if (!storagePath || storagePath.length > 1024 || storagePath.includes("..") || storagePath.includes("\\")) {
      return jsonResponse({ error: "Invalid video" }, 400);
    }

    const serviceClient = createClient(supabaseUrl, serviceRoleKey);
    const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
    const publicUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/videos/${encodedPath}`;

    const { data: matchingShorts, error: shortError } = await serviceClient
      .from("shorts")
      .select("user_id, is_approved")
      .in("video_url", [videoUrl, publicUrl, storagePath])
      .limit(1);

    if (shortError) return jsonResponse({ error: "Unable to access video" }, 500);

    const short = matchingShorts?.[0];
    const { data: isAdmin } = await serviceClient.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    const ownsPath = storagePath.split("/")[0] === user.id;
    const canAccess = ownsPath || short?.user_id === user.id || short?.is_approved === true || isAdmin === true;
    if (!canAccess) return jsonResponse({ error: "Forbidden" }, 403);

    const { data, error: signError } = await serviceClient.storage
      .from("videos")
      .createSignedUrl(storagePath, 3600);

    if (signError || !data?.signedUrl) return jsonResponse({ error: "Unable to access video" }, 404);
    return jsonResponse({ signedUrl: data.signedUrl });
  } catch {
    return jsonResponse({ error: "Invalid request" }, 400);
  }
});

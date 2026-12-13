import { supabase } from '@/integrations/supabase/client';

export const signVideoUrl = async (videoUrl: string): Promise<string> => {
  if (!videoUrl || videoUrl.includes('/storage/v1/object/sign/videos/')) return videoUrl;

  const isStoredVideo = !videoUrl.startsWith('http') || videoUrl.includes('/storage/v1/object/public/videos/');
  if (!isStoredVideo) return videoUrl;

  const { data, error } = await supabase.functions.invoke('get-video-signed-url', {
    body: { videoUrl },
  });

  if (error || !data?.signedUrl) {
    console.error('Unable to create secure video URL:', error);
    return videoUrl;
  }

  return data.signedUrl;
};

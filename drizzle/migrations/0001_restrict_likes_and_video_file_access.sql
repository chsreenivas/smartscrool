DROP POLICY "Authenticated users can view likes" ON public.likes;
CREATE POLICY "Users can view own likes"
ON public.likes FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

DROP POLICY "Authenticated users can view approved videos" ON storage.objects;
CREATE POLICY "Users can view own video files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'videos' AND owner_id = (select auth.uid()::text));
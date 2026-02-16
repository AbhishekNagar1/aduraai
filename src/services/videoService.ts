import { supabase } from '@/lib/supabase';

export interface Video {
  id: string;
  user_id: string;
  topic: string;
  video_url: string;
  duration: number;
  detail_level: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export class VideoService {
  // Save generated video to database
  static async saveVideo(videoData: {
    user_id: string;
    topic: string;
    video_url: string;
    duration: number;
    detail_level: string;
  }): Promise<{ data: Video | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('videos')
        .insert({
          user_id: videoData.user_id,
          topic: videoData.topic,
          video_url: videoData.video_url,
          duration: videoData.duration,
          detail_level: videoData.detail_level,
          is_favorite: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error saving video:', error);
      return { data: null, error };
    }
  }

  // Get user's videos
  static async getUserVideos(userId: string): Promise<{ data: Video[] | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error fetching videos:', error);
      return { data: null, error };
    }
  }

  // Update video
  static async updateVideo(
    videoId: string, 
    updates: Partial<Video>
  ): Promise<{ data: Video | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('videos')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', videoId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error updating video:', error);
      return { data: null, error };
    }
  }

  // Delete video
  static async deleteVideo(videoId: string): Promise<{ error: any }> {
    try {
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      console.error('Error deleting video:', error);
      return { error };
    }
  }

  // Toggle favorite
  static async toggleFavorite(videoId: string): Promise<{ data: Video | null; error: any }> {
    try {
      // First get current favorite status
      const { data: video, error: fetchError } = await supabase
        .from('videos')
        .select('is_favorite')
        .eq('id', videoId)
        .single();

      if (fetchError) throw fetchError;

      // Update with opposite value
      const { data, error } = await supabase
        .from('videos')
        .update({
          is_favorite: !video.is_favorite,
          updated_at: new Date().toISOString()
        })
        .eq('id', videoId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      return { data: null, error };
    }
  }

  // Get user's video generation count for current month
  static async getMonthlyVideoCount(userId: string): Promise<{ count: number; error: any }> {
    try {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count, error } = await supabase
        .from('videos')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', startOfMonth.toISOString());

      if (error) throw error;
      return { count: count || 0, error: null };
    } catch (error: any) {
      console.error('Error fetching monthly video count:', error);
      return { count: 0, error };
    }
  }
}

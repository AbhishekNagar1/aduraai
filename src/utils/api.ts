const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://adura-ai-577547589884.asia-south1.run.app/api';

/**
 * Converts slider value (0-20) to backend duration format (5, 10, 15, 20)
 */
export const convertSliderToDuration = (sliderValue: number): number => {
  if (sliderValue >= 0 && sliderValue <= 5) return 5;
  if (sliderValue > 5 && sliderValue <= 10) return 10;
  if (sliderValue > 10 && sliderValue <= 15) return 15;
  if (sliderValue > 15 && sliderValue <= 20) return 20;
  return 10;
};

export interface ContentResponse {
  status: string;
  content: {
    title: string;
    slides: unknown[];
    conclusion: string;
  };
  presentation_path: string;
}

export interface VideoResponse {
  status: string;
  video_path: string;
}

export const videoAPI = {
  checkHealth: async (): Promise<{ status: string; message: string }> => {
    const response = await fetch(`${API_BASE.replace('/api', '')}/health`);
    if (!response.ok) throw new Error('Backend is not reachable');
    return response.json();
  },

  generateContent: async (
    topic: string,
    duration: number,
    detailLevel: string
  ): Promise<ContentResponse> => {
    const response = await fetch(`${API_BASE}/content/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, duration, detailLevel }),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to generate content' }));
      throw new Error(error.error || 'Failed to generate content');
    }
    return response.json();
  },

  generateVideo: async (
    content: ContentResponse['content'],
    presentationPath: string
  ): Promise<VideoResponse> => {
    const response = await fetch(`${API_BASE}/video/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, presentation_path: presentationPath }),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to generate video' }));
      throw new Error(error.error || 'Failed to generate video');
    }
    return response.json();
  },

  getVideoUrl: (videoPath: string): string => {
    return `${API_BASE}/video/download/${videoPath}`;
  },
};

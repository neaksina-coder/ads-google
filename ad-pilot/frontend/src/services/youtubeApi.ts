import type { AxiosProgressEvent } from 'axios';
import api from '@/lib/api';

export type YouTubePrivacyStatus = 'public' | 'unlisted' | 'private';

export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  privacyStatus: YouTubePrivacyStatus;
  viewCount: string;
  tags?: string[];
}

export interface YouTubeVideoListResponse {
  videos: YouTubeVideo[];
  nextPageToken?: string;
}

export interface UploadVideoMetadata {
  title: string;
  description?: string;
  tags?: string;
  privacyStatus: YouTubePrivacyStatus;
  categoryId?: string;
}

export interface UploadedVideoResponse {
  success: boolean;
  videoId: string;
  title: string;
  privacyStatus: string;
  tags?: string[];
}

export async function fetchMyVideos(pageToken?: string): Promise<YouTubeVideoListResponse> {
  const res = await api.get('/youtube/videos', {
    params: pageToken ? { pageToken } : undefined,
  });
  return res.data;
}

export async function fetchVideoDetails(videoId: string): Promise<YouTubeVideo> {
  const res = await api.get(`/youtube/videos/${encodeURIComponent(videoId)}`);
  return res.data;
}

export async function uploadVideo(
  file: File,
  metadata: UploadVideoMetadata,
  onUploadProgress?: (event: AxiosProgressEvent) => void
): Promise<UploadedVideoResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', metadata.title);
  formData.append('description', metadata.description ?? '');
  formData.append('tags', metadata.tags ?? '');
  formData.append('privacyStatus', metadata.privacyStatus);
  formData.append('categoryId', metadata.categoryId ?? '22');

  const res = await api.post('/youtube/videos/upload', formData, {
    onUploadProgress,
  });
  return res.data;
}

export async function updateVideo(
  videoId: string,
  data: {
    title: string;
    description?: string;
    tags?: string[];
    privacyStatus?: YouTubePrivacyStatus;
    categoryId?: string;
  }
): Promise<YouTubeVideo> {
  const res = await api.patch(`/youtube/videos/${encodeURIComponent(videoId)}`, data);
  return res.data;
}

export async function deleteVideo(videoId: string): Promise<{ success: boolean }> {
  const res = await api.delete(`/youtube/videos/${encodeURIComponent(videoId)}`);
  return res.data;
}

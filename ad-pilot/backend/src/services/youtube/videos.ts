import { createError, AppError } from '../../middleware/errorHandler';

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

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

export interface YouTubeVideoList {
  videos: YouTubeVideo[];
  nextPageToken?: string;
}

export interface UpdateVideoMetadataInput {
  title: string;
  description?: string;
  tags?: string[];
  privacyStatus?: YouTubePrivacyStatus;
  categoryId?: string;
}

interface YouTubeSearchResponse {
  nextPageToken?: string;
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      description?: string;
      thumbnails?: Record<string, { url?: string }>;
      publishedAt?: string;
    };
  }>;
}

interface YouTubeVideosResponse {
  items?: YouTubeVideoDetailsResponse[];
}

interface YouTubeVideoDetailsResponse {
  id?: string;
  snippet?: {
    title?: string;
    description?: string;
    thumbnails?: Record<string, { url?: string }>;
    publishedAt?: string;
    tags?: string[];
    categoryId?: string;
  };
  status?: {
    privacyStatus?: string;
  };
  statistics?: {
    viewCount?: string;
  };
}

async function parseYoutubeError(response: Response): Promise<AppError> {
  let message = `YouTube API error ${response.status}`;
  let code = 'YOUTUBE_API_ERROR';

  try {
    const body = (await response.clone().json()) as {
      error?: {
        message?: string;
        status?: string;
      };
    };
    if (body.error?.message) message = body.error.message;
    if (response.status === 401) code = 'YOUTUBE_AUTH_ERROR';
    if (response.status === 403) code = 'YOUTUBE_PERMISSION_DENIED';
    if (response.status === 404) code = 'YOUTUBE_NOT_FOUND';
    if (response.status === 429) code = 'YOUTUBE_QUOTA_EXCEEDED';
    if (response.status === 400) code = 'YOUTUBE_VALIDATION_ERROR';
  } catch {
    const text = await response.text().catch(() => '');
    if (text.trim()) message = text;
  }

  return createError(message, response.status, code);
}

async function youtubeRequest<T>(
  accessToken: string,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${YOUTUBE_API_BASE}/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw await parseYoutubeError(response);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function pickThumbnail(thumbnails?: Record<string, { url?: string }>): string {
  return (
    thumbnails?.maxres?.url ??
    thumbnails?.standard?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    ''
  );
}

function normalizePrivacyStatus(value?: string): YouTubePrivacyStatus {
  if (value === 'public' || value === 'private' || value === 'unlisted') return value;
  return 'private';
}

function mapDetails(item: YouTubeVideoDetailsResponse): YouTubeVideo {
  return {
    videoId: item.id ?? '',
    title: item.snippet?.title ?? '',
    description: item.snippet?.description ?? '',
    thumbnailUrl: pickThumbnail(item.snippet?.thumbnails),
    publishedAt: item.snippet?.publishedAt ?? '',
    privacyStatus: normalizePrivacyStatus(item.status?.privacyStatus),
    viewCount: item.statistics?.viewCount ?? '0',
    tags: item.snippet?.tags ?? [],
  };
}

export async function listMyVideos(
  accessToken: string,
  pageToken?: string
): Promise<YouTubeVideoList> {
  const params = new URLSearchParams({
    part: 'snippet',
    forMine: 'true',
    type: 'video',
    maxResults: '25',
  });
  if (pageToken) params.set('pageToken', pageToken);

  const searchData = await youtubeRequest<YouTubeSearchResponse>(
    accessToken,
    `search?${params.toString()}`
  );

  const videoIds = (searchData.items ?? [])
    .map((item) => item.id?.videoId)
    .filter((id): id is string => Boolean(id));

  if (!videoIds.length) {
    return { videos: [], nextPageToken: searchData.nextPageToken };
  }

  const details = await getVideoDetailsBatch(accessToken, videoIds);
  return {
    videos: details,
    nextPageToken: searchData.nextPageToken,
  };
}

async function getVideoDetailsBatch(
  accessToken: string,
  videoIds: string[]
): Promise<YouTubeVideo[]> {
  const params = new URLSearchParams({
    part: 'snippet,statistics,status',
    id: videoIds.join(','),
  });

  const detailsData = await youtubeRequest<YouTubeVideosResponse>(
    accessToken,
    `videos?${params.toString()}`
  );

  return (detailsData.items ?? []).map(mapDetails);
}

export async function getVideoDetails(
  accessToken: string,
  videoId: string
): Promise<YouTubeVideo> {
  const videos = await getVideoDetailsBatch(accessToken, [videoId]);
  const video = videos[0];
  if (!video) {
    throw createError('YouTube video not found.', 404, 'YOUTUBE_VIDEO_NOT_FOUND');
  }
  return video;
}

export async function updateVideoMetadata(
  accessToken: string,
  videoId: string,
  input: UpdateVideoMetadataInput
): Promise<YouTubeVideo> {
  const current = await getVideoDetails(accessToken, videoId);
  const categoryId = input.categoryId?.trim() || '22';

  const data = await youtubeRequest<YouTubeVideoDetailsResponse>(
    accessToken,
    'videos?part=snippet,status',
    {
      method: 'PUT',
      body: JSON.stringify({
        id: videoId,
        snippet: {
          title: input.title || current.title,
          description: input.description ?? current.description,
          tags: input.tags ?? current.tags ?? [],
          categoryId,
        },
        status: {
          privacyStatus: input.privacyStatus ?? current.privacyStatus,
        },
      }),
    }
  );

  return {
    ...current,
    ...mapDetails(data),
    videoId,
    viewCount: current.viewCount,
  };
}

export async function deleteVideo(
  accessToken: string,
  videoId: string
): Promise<void> {
  const params = new URLSearchParams({ id: videoId });
  await youtubeRequest<void>(accessToken, `videos?${params.toString()}`, {
    method: 'DELETE',
  });
}

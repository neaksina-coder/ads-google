import { getAccessToken } from '../googleAds/auth';
import { createError, AppError } from '../../middleware/errorHandler';

const YOUTUBE_UPLOAD_URL = 'https://www.googleapis.com/upload/youtube/v3/videos';

export interface UploadYoutubeVideoInput {
  refreshToken?: string;
  accessToken?: string;
  fileBuffer: Buffer;
  mimeType: string;
  title: string;
  description?: string;
  tags?: string[];
  privacyStatus?: 'private' | 'unlisted' | 'public';
  categoryId?: string;
  selfDeclaredMadeForKids?: boolean;
}

export interface UploadYoutubeVideoResult {
  videoId: string;
  title: string;
  privacyStatus: string;
  raw: unknown;
}

interface YoutubeVideoResponse {
  id?: string;
  snippet?: {
    title?: string;
  };
  status?: {
    privacyStatus?: string;
  };
}

async function parseYoutubeError(response: Response): Promise<AppError> {
  let message = `YouTube API error ${response.status}`;
  let code = 'YOUTUBE_UPLOAD_ERROR';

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
    if (response.status === 400) code = 'YOUTUBE_VALIDATION_ERROR';
    if (response.status === 429) code = 'YOUTUBE_QUOTA_EXCEEDED';
  } catch {
    const text = await response.text().catch(() => '');
    if (text.trim()) message = text;
  }

  return createError(message, response.status, code);
}

export async function uploadYoutubeVideo(
  input: UploadYoutubeVideoInput
): Promise<UploadYoutubeVideoResult> {
  const accessToken = input.accessToken ?? (input.refreshToken ? await getAccessToken(input.refreshToken) : '');
  if (!accessToken) {
    throw createError('Google access token is required for YouTube upload.', 401, 'YOUTUBE_AUTH_ERROR');
  }
  const privacyStatus = input.privacyStatus ?? 'unlisted';
  const categoryId = input.categoryId ?? '22';
  const mimeType = input.mimeType || 'video/mp4';
  const fileSize = input.fileBuffer.length;

  if (!fileSize) {
    throw createError('Video file is required.', 400, 'MISSING_VIDEO_FILE');
  }

  const sessionUrl = new URL(YOUTUBE_UPLOAD_URL);
  sessionUrl.searchParams.set('uploadType', 'resumable');
  sessionUrl.searchParams.set('part', 'snippet,status');

  const startResponse = await fetch(sessionUrl.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(fileSize),
    },
    body: JSON.stringify({
      snippet: {
        title: input.title,
        description: input.description ?? '',
        tags: input.tags ?? [],
        categoryId,
      },
      status: {
        privacyStatus,
        selfDeclaredMadeForKids: input.selfDeclaredMadeForKids ?? false,
      },
    }),
  });

  if (!startResponse.ok) {
    throw await parseYoutubeError(startResponse);
  }

  const uploadUrl = startResponse.headers.get('location');
  if (!uploadUrl) {
    throw createError('YouTube did not return a resumable upload URL.', 502, 'YOUTUBE_UPLOAD_SESSION_ERROR');
  }

  const videoBody = input.fileBuffer.buffer.slice(
    input.fileBuffer.byteOffset,
    input.fileBuffer.byteOffset + input.fileBuffer.byteLength
  ) as ArrayBuffer;

  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': mimeType,
      'Content-Length': String(fileSize),
      'Content-Range': `bytes 0-${fileSize - 1}/${fileSize}`,
    },
    body: videoBody,
  });

  if (!uploadResponse.ok) {
    throw await parseYoutubeError(uploadResponse);
  }

  const data = (await uploadResponse.json()) as YoutubeVideoResponse;
  if (!data.id) {
    throw createError('YouTube upload completed but no video ID was returned.', 502, 'YOUTUBE_UPLOAD_RESPONSE_ERROR');
  }

  return {
    videoId: data.id,
    title: data.snippet?.title ?? input.title,
    privacyStatus: data.status?.privacyStatus ?? privacyStatus,
    raw: data,
  };
}

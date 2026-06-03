import { Router, Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { requireAuth } from '../middleware/requireAuth';
import { createError } from '../middleware/errorHandler';
import { IUser } from '../models/User';
import { getAccessToken } from '../services/googleAds/auth';
import { uploadYoutubeVideo } from '../services/youtube/upload';
import {
  deleteVideo,
  getVideoDetails,
  listMyVideos,
  updateVideoMetadata,
  YouTubePrivacyStatus,
} from '../services/youtube/videos';

const router: Router = Router();
router.use(requireAuth);

interface MultipartFile {
  fieldName: string;
  filename: string;
  mimeType: string;
  buffer: Buffer;
}

interface MultipartData {
  fields: Record<string, string>;
  files: MultipartFile[];
}

function getUser(req: Request): IUser & { _id: Types.ObjectId } {
  return req.user as IUser & { _id: Types.ObjectId };
}

function parsePrivacyStatus(value: unknown): YouTubePrivacyStatus {
  if (value === 'public' || value === 'unlisted' || value === 'private') return value;
  return 'unlisted';
}

function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).map((tag) => tag.trim()).filter(Boolean);
  }
  if (typeof value !== 'string') return [];
  return value.split(',').map((tag) => tag.trim()).filter(Boolean);
}

function readRequestBuffer(req: Request, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(createError(`Video file is too large. Maximum upload size is ${Math.floor(maxBytes / 1024 / 1024)}MB.`, 413, 'VIDEO_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function parseContentDisposition(value: string): Record<string, string> {
  const result: Record<string, string> = {};
  value.split(';').forEach((part) => {
    const [rawKey, ...rawValue] = part.trim().split('=');
    const key = rawKey?.trim();
    if (!key || !rawValue.length) return;
    result[key] = rawValue.join('=').trim().replace(/^"|"$/g, '');
  });
  return result;
}

function parseMultipart(buffer: Buffer, contentType: string): MultipartData {
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  const boundary = boundaryMatch?.[1] ?? boundaryMatch?.[2];
  if (!boundary) {
    throw createError('Multipart boundary is missing.', 400, 'INVALID_MULTIPART');
  }

  const boundaryBuffer = Buffer.from(`--${boundary}`);
  const fields: Record<string, string> = {};
  const files: MultipartFile[] = [];
  let cursor = buffer.indexOf(boundaryBuffer);

  while (cursor !== -1) {
    cursor += boundaryBuffer.length;
    if (buffer[cursor] === 45 && buffer[cursor + 1] === 45) break;
    if (buffer[cursor] === 13 && buffer[cursor + 1] === 10) cursor += 2;

    const headerEnd = buffer.indexOf(Buffer.from('\r\n\r\n'), cursor);
    if (headerEnd === -1) break;

    const headersText = buffer.slice(cursor, headerEnd).toString('utf8');
    const headers = new Map<string, string>();
    headersText.split('\r\n').forEach((line) => {
      const separator = line.indexOf(':');
      if (separator > -1) {
        headers.set(line.slice(0, separator).trim().toLowerCase(), line.slice(separator + 1).trim());
      }
    });

    const bodyStart = headerEnd + 4;
    let nextBoundary = buffer.indexOf(boundaryBuffer, bodyStart);
    if (nextBoundary === -1) nextBoundary = buffer.length;
    let bodyEnd = nextBoundary;
    if (buffer[bodyEnd - 2] === 13 && buffer[bodyEnd - 1] === 10) bodyEnd -= 2;

    const disposition = parseContentDisposition(headers.get('content-disposition') ?? '');
    const fieldName = disposition.name ?? '';
    const filename = disposition.filename;
    const body = buffer.slice(bodyStart, bodyEnd);

    if (fieldName && filename) {
      files.push({
        fieldName,
        filename,
        mimeType: headers.get('content-type') ?? 'application/octet-stream',
        buffer: body,
      });
    } else if (fieldName) {
      fields[fieldName] = body.toString('utf8');
    }

    cursor = nextBoundary;
  }

  return { fields, files };
}

router.get('/videos', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const accessToken = await getAccessToken(user.refreshToken);
    const pageToken = String(req.query['pageToken'] ?? '').trim() || undefined;
    res.json(await listMyVideos(accessToken, pageToken));
  } catch (err) {
    next(err);
  }
});

router.get('/videos/:videoId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const videoId = req.params.videoId?.trim() ?? '';
    const accessToken = await getAccessToken(user.refreshToken);
    res.json(await getVideoDetails(accessToken, videoId));
  } catch (err) {
    next(err);
  }
});

router.post('/videos/upload', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const accessToken = await getAccessToken(user.refreshToken);
    const maxBytes = 256 * 1024 * 1024;
    const contentLength = Number(req.headers['content-length'] ?? 0);
    if (contentLength > maxBytes) {
      throw createError('Video file is too large. Maximum upload size is 256MB.', 413, 'VIDEO_TOO_LARGE');
    }

    const contentType = String(req.headers['content-type'] ?? '');
    const body = await readRequestBuffer(req, maxBytes);

    let fileBuffer = body;
    let mimeType = contentType.split(';')[0]?.trim() || 'video/mp4';
    let title = String(req.query['title'] ?? '').trim();
    let description = String(req.query['description'] ?? '').trim();
    let tags = parseTags(req.query['tags']);
    let privacyStatus = parsePrivacyStatus(req.query['privacyStatus']);
    let categoryId = String(req.query['categoryId'] ?? '22').trim() || '22';

    if (contentType.toLowerCase().startsWith('multipart/form-data')) {
      const multipart = parseMultipart(body, contentType);
      const file = multipart.files.find((item) => item.fieldName === 'file') ?? multipart.files[0];
      if (!file) {
        throw createError('Video file is required.', 400, 'MISSING_VIDEO_FILE');
      }
      fileBuffer = file.buffer;
      mimeType = file.mimeType;
      title = (multipart.fields['title'] ?? title).trim();
      description = (multipart.fields['description'] ?? description).trim();
      tags = parseTags(multipart.fields['tags'] ?? tags);
      privacyStatus = parsePrivacyStatus(multipart.fields['privacyStatus'] ?? privacyStatus);
      categoryId = (multipart.fields['categoryId'] ?? categoryId).trim() || '22';
    }

    if (!title) {
      throw createError('Video title is required.', 400, 'MISSING_VIDEO_TITLE');
    }
    if (!mimeType.startsWith('video/')) {
      throw createError('Please upload a valid video file.', 400, 'INVALID_VIDEO_TYPE');
    }

    const result = await uploadYoutubeVideo({
      accessToken,
      fileBuffer,
      mimeType,
      title,
      description,
      tags,
      privacyStatus,
      categoryId,
      selfDeclaredMadeForKids: false,
    });

    res.json({
      success: true,
      videoId: result.videoId,
      title: result.title,
      privacyStatus: result.privacyStatus,
      tags,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/videos/:videoId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const accessToken = await getAccessToken(user.refreshToken);
    const videoId = req.params.videoId?.trim() ?? '';
    const payload = req.body as {
      title?: string;
      description?: string;
      tags?: string[] | string;
      privacyStatus?: YouTubePrivacyStatus;
      categoryId?: string;
    };

    if (!payload.title?.trim()) {
      throw createError('Video title is required.', 400, 'MISSING_VIDEO_TITLE');
    }

    res.json(await updateVideoMetadata(accessToken, videoId, {
      title: payload.title.trim(),
      description: payload.description ?? '',
      tags: parseTags(payload.tags),
      privacyStatus: parsePrivacyStatus(payload.privacyStatus),
      categoryId: payload.categoryId,
    }));
  } catch (err) {
    next(err);
  }
});

router.delete('/videos/:videoId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const accessToken = await getAccessToken(user.refreshToken);
    const videoId = req.params.videoId?.trim() ?? '';
    await deleteVideo(accessToken, videoId);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;

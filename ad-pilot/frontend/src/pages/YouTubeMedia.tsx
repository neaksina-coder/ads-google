import { useEffect, useState } from 'react';
import { Edit3, Loader2, Plus, Trash2, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { VideoUploadModal } from '@/components/youtube/VideoUploadModal';
import {
  deleteVideo,
  fetchMyVideos,
  updateVideo,
  type UploadedVideoResponse,
  type YouTubePrivacyStatus,
  type YouTubeVideo,
} from '@/services/youtubeApi';

function formatDate(value: string): string {
  if (!value) return 'No date';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function badgeVariant(status: YouTubePrivacyStatus) {
  if (status === 'public') return 'success' as const;
  if (status === 'private') return 'warning' as const;
  return 'secondary' as const;
}

export function YouTubeMedia() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<YouTubeVideo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editPrivacyStatus, setEditPrivacyStatus] = useState<YouTubePrivacyStatus>('unlisted');
  const [isSaving, setIsSaving] = useState(false);

  async function loadVideos(pageToken?: string) {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyVideos(pageToken);
      setVideos((current) => (pageToken ? [...current, ...data.videos] : data.videos));
      setNextPageToken(data.nextPageToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load YouTube videos.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadVideos();
  }, []);

  function openEdit(video: YouTubeVideo) {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDescription(video.description);
    setEditTags((video.tags ?? []).join(', '));
    setEditPrivacyStatus(video.privacyStatus);
  }

  async function handleSaveEdit() {
    if (!editingVideo) return;
    setIsSaving(true);
    try {
      const updated = await updateVideo(editingVideo.videoId, {
        title: editTitle.trim(),
        description: editDescription,
        tags: editTags.split(',').map((tag) => tag.trim()).filter(Boolean),
        privacyStatus: editPrivacyStatus,
      });
      setVideos((current) => current.map((video) => video.videoId === updated.videoId ? updated : video));
      setEditingVideo(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update video.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(video: YouTubeVideo) {
    const confirmed = window.confirm(`Delete "${video.title}" from YouTube? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await deleteVideo(video.videoId);
      setVideos((current) => current.filter((item) => item.videoId !== video.videoId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete video.');
    }
  }

  function handleUploaded(_video: UploadedVideoResponse) {
    setUploadOpen(false);
    loadVideos();
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="YouTube Media"
          subtitle="Manage videos from your connected YouTube account and reuse them in campaigns."
        />
        <Button onClick={() => setUploadOpen(true)} className="sm:mt-1">
          <Plus className="mr-2 h-4 w-4" />
          Upload Video
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <SectionCard>
        {isLoading && videos.length === 0 ? (
          <div className="flex justify-center py-12 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading YouTube videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <Youtube className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-800">No videos found</p>
            <p className="mt-1 text-sm text-slate-500">Upload a video to use it in Demand Gen campaigns.</p>
            <Button onClick={() => setUploadOpen(true)} className="mt-4">
              <Plus className="mr-2 h-4 w-4" />
              Upload Video
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {videos.map((video) => (
                <div key={video.videoId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="aspect-video bg-slate-100">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt={video.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <Youtube className="h-10 w-10" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-4 p-4">
                    <div className="space-y-2">
                      <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-slate-900">{video.title}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Badge variant={badgeVariant(video.privacyStatus)}>{video.privacyStatus}</Badge>
                        <span>{video.viewCount} views</span>
                        <span>{formatDate(video.publishedAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button type="button" className="flex-1" onClick={() => navigator.clipboard?.writeText(video.videoId)}>
                        Use in Campaign
                      </Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => openEdit(video)} title="Edit video">
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => handleDelete(video)} title="Delete video">
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {nextPageToken && (
              <div className="flex justify-center">
                <Button type="button" variant="outline" onClick={() => loadVideos(nextPageToken)} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Load more
                </Button>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      <VideoUploadModal open={uploadOpen} onOpenChange={setUploadOpen} onUploaded={handleUploaded} />

      <Dialog open={Boolean(editingVideo)} onOpenChange={(open) => !open && setEditingVideo(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Video</DialogTitle>
            <DialogDescription>Update YouTube metadata and privacy status.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800">Title</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800">Description</label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="min-h-[110px]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-800">Privacy</label>
                <Select value={editPrivacyStatus} onValueChange={(value) => setEditPrivacyStatus(value as YouTubePrivacyStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unlisted">Unlisted</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-800">Tags</label>
                <Input value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="tag one, tag two" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingVideo(null)} disabled={isSaving}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} disabled={isSaving || !editTitle.trim()}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

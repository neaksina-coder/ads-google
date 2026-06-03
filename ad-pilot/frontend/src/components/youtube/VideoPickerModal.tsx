import { useEffect, useState } from 'react';
import { Loader2, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  fetchMyVideos,
  fetchVideoDetails,
  type UploadedVideoResponse,
  type YouTubeVideo,
} from '@/services/youtubeApi';
import { VideoUploadForm } from './VideoUploadModal';

export interface PickedYouTubeVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

interface VideoPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (video: PickedYouTubeVideo) => void;
}

function formatDate(value: string): string {
  if (!value) return 'No date';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function VideoPickerModal({ open, onOpenChange, onSelect }: VideoPickerModalProps) {
  const [tab, setTab] = useState<'library' | 'upload'>('library');
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    if (open) {
      setTab('library');
      loadVideos();
    }
  }, [open]);

  async function handleUploaded(video: UploadedVideoResponse) {
    try {
      const details = await fetchVideoDetails(video.videoId);
      onSelect({
        videoId: details.videoId,
        title: details.title,
        thumbnailUrl: details.thumbnailUrl,
      });
    } catch {
      onSelect({
        videoId: video.videoId,
        title: video.title,
        thumbnailUrl: '',
      });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select YouTube Video</DialogTitle>
          <DialogDescription>Pick an existing video or upload a new one for this campaign.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {[
            { key: 'library', label: 'Library' },
            { key: 'upload', label: 'Upload New' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as typeof tab)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab === item.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'upload' ? (
          <VideoUploadForm onUploaded={handleUploaded} />
        ) : (
          <div className="space-y-4">
            {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

            {!isLoading && videos.length === 0 && !error && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Youtube className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-800">No YouTube videos found</p>
                <p className="mt-1 text-xs text-slate-500">Upload a new video to start using it in campaigns.</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {videos.map((video) => (
                <div key={video.videoId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="aspect-video bg-slate-100">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt={video.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <Youtube className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="space-y-1">
                      <p className="line-clamp-2 text-sm font-semibold text-slate-900">{video.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Badge variant="secondary">{video.privacyStatus}</Badge>
                        <span>{video.viewCount} views</span>
                        <span>{formatDate(video.publishedAt)}</span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="w-full"
                      onClick={() => {
                        onSelect({
                          videoId: video.videoId,
                          title: video.title,
                          thumbnailUrl: video.thumbnailUrl,
                        });
                        onOpenChange(false);
                      }}
                    >
                      Select
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {isLoading && (
              <div className="flex justify-center py-4 text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading videos...
              </div>
            )}

            {nextPageToken && (
              <div className="flex justify-center">
                <Button type="button" variant="outline" onClick={() => loadVideos(nextPageToken)} disabled={isLoading}>
                  Load more
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

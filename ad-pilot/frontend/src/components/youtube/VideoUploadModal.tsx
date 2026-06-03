import { useState } from 'react';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import type { AxiosProgressEvent } from 'axios';
import { Button } from '@/components/ui/button';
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
import {
  uploadVideo,
  type UploadedVideoResponse,
  type YouTubePrivacyStatus,
} from '@/services/youtubeApi';

interface VideoUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: (video: UploadedVideoResponse) => void;
}

interface VideoUploadFormProps {
  onUploaded: (video: UploadedVideoResponse) => void;
  onClose?: () => void;
}

export function VideoUploadForm({ onUploaded, onClose }: VideoUploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [privacyStatus, setPrivacyStatus] = useState<YouTubePrivacyStatus>('unlisted');
  const [categoryId, setCategoryId] = useState('22');
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedVideoId, setUploadedVideoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const nextFile = e.target.files?.[0] ?? null;
    setFile(nextFile);
    setError(null);
    setUploadedVideoId(null);
    if (nextFile && !title.trim()) {
      setTitle(nextFile.name.replace(/\.[^/.]+$/, ''));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Choose a video file first.');
      return;
    }
    if (!title.trim()) {
      setError('Video title is required.');
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(0);
    try {
      const uploaded = await uploadVideo(
        file,
        {
          title: title.trim(),
          description: description.trim(),
          tags: tags.trim(),
          privacyStatus,
          categoryId: categoryId.trim() || '22',
        },
        (event: AxiosProgressEvent) => {
          if (event.total) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        }
      );
      setUploadedVideoId(uploaded.videoId);
      setProgress(100);
      onUploaded(uploaded);
      window.setTimeout(() => onClose?.(), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-800">Video file</label>
        <Input type="file" accept="video/*" onChange={handleFileChange} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-800">Title</label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video title" />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-800">Description</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Video description"
          className="min-h-[90px]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-1">
          <label className="text-sm font-medium text-slate-800">Privacy</label>
          <Select value={privacyStatus} onValueChange={(value) => setPrivacyStatus(value as YouTubePrivacyStatus)}>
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

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-sm font-medium text-slate-800">Category</label>
          <Input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="22" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-800">Tags</label>
        <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="tag one, tag two" />
      </div>

      {(isUploading || progress > 0) && (
        <div className="space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-[#2563EB] transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-slate-500">{progress}% uploaded</p>
        </div>
      )}

      {uploadedVideoId && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" />
          Uploaded video ID: <span className="font-mono">{uploadedVideoId}</span>
        </div>
      )}

      {error && <div className="text-sm text-red-600">{error}</div>}

      <div className="flex justify-end gap-2">
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose} disabled={isUploading}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isUploading || !file || !title.trim()}>
          {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
          Upload Video
        </Button>
      </div>
    </form>
  );
}

export function VideoUploadModal({ open, onOpenChange, onUploaded }: VideoUploadModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Video</DialogTitle>
          <DialogDescription>Upload a video to your YouTube channel for use in AdsFlow campaigns.</DialogDescription>
        </DialogHeader>
        <VideoUploadForm
          onUploaded={onUploaded}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

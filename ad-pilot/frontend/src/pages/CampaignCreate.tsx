import { useEffect, useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { CustomerInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FormField } from '@/components/shared/FormSection';
import { ConfirmActionDialog } from '@/components/shared/ConfirmActionDialog';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { CheckCircle2, ChevronRight, Megaphone, ImageIcon, Youtube, Upload, Play, MoreVertical, ThumbsUp, ThumbsDown, MessageSquare, Share2, FileVideo, Loader2, X } from 'lucide-react';
import { VideoPickerModal } from '@/components/youtube/VideoPickerModal';

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const STEPS = [
  'Campaign Basics',
  'Ad Group',
  'Logo Asset',
  'YouTube Video',
  'Ad Text',
  'Business Info',
  'Preview & Confirm',
];

interface FormData {
  loginCustomerId: string;
  customerId: string;
  campaignName: string;
  budgetAmountDollars: string;
  targetCpcDollars: string;
  startDate: string;
  endDate: string;
  adGroupName: string;
  logoAssetName: string;
  logoImageBase64: string;
  youtubeVideoId: string;
  youtubeVideoTitle: string;
  youtubeThumbnailUrl: string;
  headlines: string;
  longHeadlines: string;
  descriptions: string;
  businessName: string;
  finalUrl: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatAsDateTimeLocal(value: Date): string {
  const year = value.getFullYear();
  const month = pad2(value.getMonth() + 1);
  const day = pad2(value.getDate());
  const hours = pad2(value.getHours());
  const minutes = pad2(value.getMinutes());
  const seconds = pad2(value.getSeconds());
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

function toApiDateTime(value: string, type: 'start' | 'end'): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const withSpace = trimmed.match(/^(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}$/);
  if (withSpace) {
    const datePart = withSpace[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  const withT = trimmed.match(/^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?$/);
  if (withT) {
    const datePart = withT[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dateOnly) {
    const datePart = dateOnly[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  return trimmed;
}

const today = new Date();
today.setHours(0, 0, 0, 0);
const DEFAULT_START_DATE = formatAsDateTimeLocal(today);

const DEFAULT_FORM: FormData = {
  loginCustomerId: '',
  customerId: '',
  campaignName: '',
  budgetAmountDollars: '10.00',
  targetCpcDollars: '10.00',
  startDate: DEFAULT_START_DATE,
  endDate: '',
  adGroupName: '',
  logoAssetName: 'My Company Logo',
  logoImageBase64: '',
  youtubeVideoId: '',
  youtubeVideoTitle: '',
  youtubeThumbnailUrl: '',
  headlines: 'Headline 1|Headline 2|Headline 3',
  longHeadlines: 'Long Headline 1|Long Headline 2',
  descriptions: 'Description 1|Description 2',
  businessName: '',
  finalUrl: '',
};

const TARGET_CPC_PRESETS = ['1.00', '3.00', '5.00', '10.00'];

interface AccountsResponse {
  managerAccounts: CustomerInfo[];
  customerAccounts: CustomerInfo[];
}

function getFinalUrlError(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Final URL is required.';

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Final URL must be a valid URL like https://example.com.';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'Final URL must start with http:// or https://.';
  }

  if (!parsed.hostname) {
    return 'Final URL must include a host, e.g. https://example.com.';
  }

  return null;
}

function isValidDateTime(value: string): boolean {
  const normalized = toApiDateTime(value, 'start');
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (hour < 0 || hour > 23) return false;
  if (minute < 0 || minute > 59) return false;
  if (second < 0 || second > 59) return false;

  const date = new Date(year, month - 1, day, hour, minute, second);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute &&
    date.getSeconds() === second
  );
}

function getDateTimeError(value: string, label: string, required: boolean): string | null {
  const trimmed = value.trim();
  if (!trimmed) return required ? `${label} is required.` : null;
  if (!isValidDateTime(trimmed)) {
    return `Please select a valid ${label.toLowerCase()}.`;
  }
  return null;
}

export function CampaignCreate() {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>(DEFAULT_FORM);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<'watch' | 'shorts' | 'feed'>('watch');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoDurationSeconds, setVideoDurationSeconds] = useState<number | null>(null);
  const [videoDescription, setVideoDescription] = useState('Uploaded for Demand Gen video ad.');
  const [allowYoutubeUpload, setAllowYoutubeUpload] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null);
  const [videoPickerOpen, setVideoPickerOpen] = useState(false);

  const { data: accountsData } = useQuery<AccountsResponse>({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get('/google-ads/accounts')).data,
  });

  const managerAccounts = accountsData?.managerAccounts ?? [];
  const customerAccounts = accountsData?.customerAccounts ?? [];
  const filteredCustomerAccounts = form.loginCustomerId
    ? customerAccounts.filter((a) => a.parentMccId === form.loginCustomerId)
    : customerAccounts;
  const finalUrlError = getFinalUrlError(form.finalUrl);
  const startDateError = getDateTimeError(form.startDate, 'Start Date', true);
  const endDateError = getDateTimeError(form.endDate, 'End Date', false);
  const isVideoTooShort = videoDurationSeconds !== null && videoDurationSeconds < 10;
  const isVideoDurationUnknown = selectedVideoFile !== null && videoDurationSeconds === null;

  useEffect(() => {
    if (!selectedVideoFile) {
      setVideoPreviewUrl(null);
      setVideoDurationSeconds(null);
      return;
    }

    const nextUrl = URL.createObjectURL(selectedVideoFile);
    setVideoPreviewUrl(nextUrl);

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = nextUrl;

    const handleLoadedMetadata = () => {
      setVideoDurationSeconds(Number.isFinite(video.duration) ? video.duration : null);
    };
    const handleError = () => {
      setVideoDurationSeconds(null);
      setVideoUploadError('Could not read video duration. Please choose a different video file.');
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(nextUrl);
    };
  }, [selectedVideoFile]);

  function formatDuration(seconds: number): string {
    const totalSeconds = Math.round(seconds);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs}s`;
  }

  function set(key: keyof FormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset errors
    setImageError(null);

    // File type validation
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setImageError('Please upload a PNG or JPG image.');
      return;
    }

    // File size validation (1MB max)
    const maxSize = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      setImageError('Image size must be less than 1MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;

      // Validate image dimensions
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;

        // Check minimum dimensions (120x120 for Google Ads)
        if (width < 120 || height < 120) {
          setImageError(`Image too small. Minimum: 120x120px. Current: ${width}x${height}px.`);
          return;
        }

        // Check maximum dimensions (1200x1200 for Google Ads)
        if (width > 1200 || height > 1200) {
          setImageError(`Image too large. Maximum: 1200x1200px. Current: ${width}x${height}px.`);
          return;
        }

        // Warn if not square (but still allow)
        if (width !== height) {
          setImageError(`Warning: Image is not square (${width}x${height}). Logo should be square for best results.`);
        }

        // Store preview
        setImagePreview(base64);

        // Remove data:image/... prefix for API
        const base64Data = base64.split(',')[1] || base64;
        setForm((f) => ({ ...f, logoImageBase64: base64Data }));
      };
      img.src = base64;
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setForm((f) => ({ ...f, logoImageBase64: '' }));
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleVideoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoUploadError(null);
    if (!file.type.startsWith('video/')) {
      setVideoUploadError('Please choose a video file, such as MP4.');
      return;
    }

    const maxSize = 256 * 1024 * 1024;
    if (file.size > maxSize) {
      setVideoUploadError('Video file must be 256MB or smaller.');
      return;
    }

    setSelectedVideoFile(file);
    setVideoDurationSeconds(null);
    setAllowYoutubeUpload(false);
    setForm((f) => ({
      ...f,
      youtubeVideoTitle: f.youtubeVideoTitle || file.name.replace(/\.[^/.]+$/, ''),
    }));
  }

  function clearVideoFile() {
    setSelectedVideoFile(null);
    setVideoDurationSeconds(null);
    setAllowYoutubeUpload(false);
    setVideoUploadError(null);
    if (videoFileInputRef.current) {
      videoFileInputRef.current.value = '';
    }
  }

  const mutation = useMutation({
    mutationFn: () => {
      if (startDateError) {
        const validationError = new Error(startDateError) as Error & { code?: string };
        validationError.code = 'INVALID_DATE';
        throw validationError;
      }
      if (endDateError) {
        const validationError = new Error(endDateError) as Error & { code?: string };
        validationError.code = 'INVALID_DATE';
        throw validationError;
      }
      if (finalUrlError) {
        const validationError = new Error(finalUrlError) as Error & { code?: string };
        validationError.code = 'INVALID_URL';
        throw validationError;
      }

      const headlines = form.headlines.split('|').map((h) => h.trim()).filter(Boolean);
      const longHeadlines = form.longHeadlines.split('|').map((h) => h.trim()).filter(Boolean);
      const descriptions = form.descriptions.split('|').map((d) => d.trim()).filter(Boolean);
      const budgetAmountMicros = Math.round(parseFloat(form.budgetAmountDollars) * 1_000_000);
      const targetCpcMicros = Math.round(parseFloat(form.targetCpcDollars) * 1_000_000);
      return api.post('/google-ads/campaigns/create-demand-gen', {
        loginCustomerId: form.loginCustomerId || undefined,
        customerId: form.customerId,
        campaignName: form.campaignName,
        budgetAmountMicros,
        targetCpcMicros,
        startDate: toApiDateTime(form.startDate, 'start'),
        endDate: form.endDate ? toApiDateTime(form.endDate, 'end') : undefined,
        adGroupName: form.adGroupName,
        headlines,
        longHeadlines,
        descriptions,
        businessName: form.businessName,
        finalUrl: form.finalUrl,
        logoAssetName: form.logoAssetName,
        logoImageBase64: form.logoImageBase64,
        youtubeVideoId: form.youtubeVideoId,
        youtubeVideoTitle: form.youtubeVideoTitle,
      });
    },
    onSuccess: (res) => {
      setSuccess(`Demand Gen Campaign created: ${res.data.campaignResourceName}`);
      setShowConfirm(false);
      setStep(1);
      setForm(DEFAULT_FORM);
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
    onError: () => setShowConfirm(false),
  });

  const error = mutation.error as (Error & { code?: string; requestId?: string }) | null;

  function StepIndicator() {
    return (
      <div className="flex items-center gap-1 flex-wrap">
        {STEPS.map((label, i) => {
          const s = (i + 1) as Step;
          const isActive = step === s;
          const isDone = step > s;
          return (
            <div key={label} className="flex items-center gap-1">
              <button
                onClick={() => setStep(s)}
                title={label}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold border-2 transition-all ${
                  isActive
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                    : isDone
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                }`}
              >
                {isDone ? <CheckCircle2 className="h-4 w-4" /> : s}
              </button>
              {i < STEPS.length - 1 && (
                <ChevronRight className={`h-3.5 w-3.5 ${isDone ? 'text-green-400' : 'text-slate-300'}`} />
              )}
            </div>
          );
        })}
        <span className="ml-2 text-sm text-slate-500">
          Step {step} of {STEPS.length}: <span className="font-medium text-slate-700">{STEPS[step - 1]}</span>
        </span>
      </div>
    );
  }

  const canProceed = () => {
    switch (step) {
      case 1: return form.customerId && form.campaignName && form.budgetAmountDollars && form.loginCustomerId && !startDateError && !endDateError;
      case 2: return form.adGroupName;
      case 3: return form.logoAssetName && form.logoImageBase64;
      case 4: return form.youtubeVideoId && form.youtubeVideoTitle;
      case 5: return form.headlines && form.longHeadlines && form.descriptions;
      case 6: return form.businessName && !finalUrlError;
      default: return true;
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Create Demand Gen Video Campaign"
        subtitle={`Customer: ${form.customerId || '…'} · Demand Gen · Campaign created paused by default.`}
      />

      {success && (
        <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-green-800">Campaign Created Successfully</p>
            <p className="text-sm text-green-700 font-mono mt-0.5">{success}</p>
          </div>
        </div>
      )}

      {error && <ApiErrorCard message={error.message} code={error.code} requestId={error.requestId} />}

      <SectionCard className="p-5">
        <StepIndicator />
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-14 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-7">
          <SectionCard title={`Step ${step}: ${STEPS[step - 1]}`}>
            <div className="space-y-4">
          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="MCC Manager ID" required hint="Your Google Ads MCC (manager account) login-customer-id.">
                  <Select
                    value={form.loginCustomerId || undefined}
                    onValueChange={(value) =>
                      setForm((f) => {
                        const nextCustomers = customerAccounts.filter((a) => a.parentMccId === value);
                        const hasCurrentCustomer = nextCustomers.some((a) => a.id === f.customerId);
                        return {
                          ...f,
                          loginCustomerId: value,
                          customerId: hasCurrentCustomer ? f.customerId : '',
                        };
                      })
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select manager account" />
                    </SelectTrigger>
                    <SelectContent>
                      {managerAccounts.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.descriptiveName || a.id} - {a.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="Customer ID" required hint="The Google Ads sub-account to create this campaign under.">
                  <Select
                    value={form.customerId || undefined}
                    onValueChange={(value) =>
                      setForm((f) => {
                        const selectedCustomer = customerAccounts.find((a) => a.id === value);
                        return {
                          ...f,
                          customerId: value,
                          loginCustomerId: f.loginCustomerId || selectedCustomer?.parentMccId || '',
                        };
                      })
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select customer account" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCustomerAccounts.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.descriptiveName || a.id} - {a.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
              <FormField label="Campaign Name" required hint="A clear, descriptive name for this campaign.">
                <Input value={form.campaignName} onChange={set('campaignName')} placeholder="My Video Campaign" className="h-11" />
              </FormField>
              <FormField label="Daily Budget ($)" required hint="Daily campaign budget in dollars.">
                <Input type="number" step="0.01" value={form.budgetAmountDollars} onChange={set('budgetAmountDollars')} placeholder="10.00" className="h-11" />
              </FormField>
              <FormField label="Target CPC ($)" required hint="Max cost-per-click bid in dollars.">
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {TARGET_CPC_PRESETS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, targetCpcDollars: value }))}
                        className={`h-9 px-3 rounded-lg border text-sm transition-colors ${
                          form.targetCpcDollars === value
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        ${value}
                      </button>
                    ))}
                  </div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.targetCpcDollars}
                    onChange={set('targetCpcDollars')}
                    placeholder="e.g. 10.00"
                    className="h-11"
                  />
                </div>
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Start Date" required hint="Select date and time">
                  <Input
                    type="datetime-local"
                    step={1}
                    value={form.startDate}
                    onChange={set('startDate')}
                    className="h-11"
                  />
                  {startDateError && <p className="mt-1 text-xs text-red-600">{startDateError}</p>}
                </FormField>
                <FormField label="End Date" hint="Optional">
                  <Input
                    type="datetime-local"
                    step={1}
                    value={form.endDate}
                    onChange={set('endDate')}
                    className="h-11"
                  />
                  {endDateError && <p className="mt-1 text-xs text-red-600">{endDateError}</p>}
                </FormField>
              </div>
              <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs text-blue-700">
                Channel type: <strong>DEMAND_GEN</strong> · Default status: <strong>PAUSED</strong>
              </div>
            </>
          )}

          {step === 2 && (
            <FormField label="Ad Group Name" required hint="Name for the ad group within this campaign.">
              <Input value={form.adGroupName} onChange={set('adGroupName')} placeholder="Ad Group 1" className="h-11" />
            </FormField>
          )}

          {step === 3 && (
            <>
              <FormField label="Logo Asset Name" required hint="Name for this image asset.">
                <Input value={form.logoAssetName} onChange={set('logoAssetName')} placeholder="My Company Logo" className="h-11" />
              </FormField>
              <FormField label="Logo Image" required hint="Square PNG/JPG, 120x120 to 1200x1200px, max 1MB.">
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Logo preview"
                        className="w-32 h-32 object-contain rounded-lg border border-slate-200 bg-slate-50"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white text-xs hover:bg-red-600 flex items-center justify-center"
                        title="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Upload Button */}
                  {!imagePreview && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-11"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Logo Image
                    </Button>
                  )}

                  {/* Success Message */}
                  {form.logoImageBase64 && !imageError && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <ImageIcon className="h-4 w-4" />
                      <span>Image validated and ready</span>
                    </div>
                  )}

                  {/* Error Message */}
                  {imageError && (
                    <div className={`text-sm ${imageError.startsWith('Warning:') ? 'text-amber-600' : 'text-red-600'}`}>
                      {imageError}
                    </div>
                  )}
                </div>
              </FormField>
            </>
          )}

          {step === 4 && (
            <>
              <FormField label="YouTube Video" required hint="Pick an existing YouTube video or upload a new one.">
                {form.youtubeVideoId ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {form.youtubeThumbnailUrl && (
                      <div className="aspect-video bg-slate-100">
                        <img src={form.youtubeThumbnailUrl} alt={form.youtubeVideoTitle} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{form.youtubeVideoTitle}</p>
                        <p className="font-mono text-xs text-slate-500">{form.youtubeVideoId}</p>
                      </div>
                      <Button type="button" variant="outline" onClick={() => setVideoPickerOpen(true)}>
                        Change
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="outline" onClick={() => setVideoPickerOpen(true)} className="w-full h-11">
                    <Youtube className="h-4 w-4 mr-2" />
                    Choose YouTube Video
                  </Button>
                )}
              </FormField>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600">
                <Youtube className="h-4 w-4 inline mr-1" />
                This will create a YouTubeVideoAsset for use in your Demand Gen ad.
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <FormField label="Headlines" required hint="Pipe-separated (|). Short headlines for the ad. At least 1 required.">
                <Input value={form.headlines} onChange={set('headlines')} placeholder="Headline 1|Headline 2|Headline 3" className="h-11" />
              </FormField>
              <FormField label="Long Headlines" required hint="Pipe-separated (|). Longer headlines for expanded formats.">
                <Input value={form.longHeadlines} onChange={set('longHeadlines')} placeholder="Long Headline 1|Long Headline 2" className="h-11" />
              </FormField>
              <FormField label="Descriptions" required hint="Pipe-separated (|). At least 1 required. Max 90 chars each.">
                <Input value={form.descriptions} onChange={set('descriptions')} placeholder="Description 1|Description 2" className="h-11" />
              </FormField>
            </>
          )}

          {step === 6 && (
            <>
              <FormField label="Business Name" required hint="Your business or brand name to display on the ad.">
                <Input value={form.businessName} onChange={set('businessName')} placeholder="My Business Name" className="h-11" />
              </FormField>
              <FormField label="Final URL" required hint="The landing page URL users are sent to when they click the ad.">
                <Input value={form.finalUrl} onChange={set('finalUrl')} placeholder="https://example.com" className="h-11" />
                {form.finalUrl && finalUrlError && (
                  <p className="mt-1 text-xs text-red-600">{finalUrlError}</p>
                )}
              </FormField>
            </>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                {[
                  ['MCC Manager ID', form.loginCustomerId],
                  ['Customer ID', form.customerId],
                  ['Campaign', form.campaignName],
                  ['Budget', `$${form.budgetAmountDollars}/day`],
                  ['Target CPC', `$${form.targetCpcDollars}`],
                  ['Dates', `${toApiDateTime(form.startDate, 'start')}${form.endDate ? ` → ${toApiDateTime(form.endDate, 'end')}` : ' (no end date)'}`],
                  ['Ad Group', form.adGroupName],
                  ['Logo Asset', form.logoAssetName],
                  ['YouTube Video', form.youtubeVideoTitle],
                  ['Headlines', form.headlines.split('|')[0] + '...'],
                  ['Business', form.businessName],
                  ['Final URL', form.finalUrl],
                ].map(([label, val]) => (
                  <div key={label} className="flex gap-3">
                    <span className="w-28 shrink-0 text-slate-500 font-medium">{label}</span>
                    <span className="text-slate-800 break-all">{val}</span>
                  </div>
                ))}
                <div className="flex gap-3">
                  <span className="w-28 shrink-0 text-slate-500 font-medium">Status</span>
                  <span className="font-semibold text-amber-700">PAUSED</span>
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Clicking "Create Campaign" will make 6 Google Ads API calls to create: Budget → Campaign → Ad Group → Logo Asset → Video Asset → Ad.
              </p>
            </div>
          )}

          <div className="flex justify-between pt-2 border-t border-slate-100">
            <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => (s - 1) as Step)}>
              Back
            </Button>
            {step < 7 ? (
              <Button onClick={() => setStep((s) => (s + 1) as Step)} disabled={!canProceed()}>
                Next Step
              </Button>
            ) : (
              <Button
                onClick={() => setShowConfirm(true)}
                disabled={mutation.isPending || !form.customerId || !!finalUrlError || !!startDateError || !!endDateError}
              >
                <Megaphone className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            )}
          </div>
        </div>
      </SectionCard>
        </div>

        {/* Right Column - Preview */}
        <div className="lg:col-span-7">
          <SectionCard title="Ad Preview" className="lg:sticky lg:top-6">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-600" />
                Live Preview (Updates as you type)
              </p>

              {/* Preview Type Tabs */}
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                {[
                  { key: 'watch', label: 'YouTube Watch' },
                  { key: 'shorts', label: 'YouTube Shorts' },
                  { key: 'feed', label: 'Home Feed' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setPreviewType(key as typeof previewType)}
                    className={`flex-1 py-2 px-2 text-xs font-medium rounded-md transition-all ${
                      previewType === key
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* YouTube Watch Ad Preview */}
              {previewType === 'watch' && (
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center">
                  {/* Phone Frame */}
                  <div className="relative bg-white rounded-[2.5rem] border-2 border-gray-300 shadow-xl w-full md:max-w-[300px] overflow-hidden">

                    {/* VIDEO BLOCK */}
                    <div className="relative bg-black">
                      {/* Dark gray video area */}
                      <div className="relative bg-gray-600 flex items-center justify-center overflow-hidden" style={{ height: '175px' }}>
                        {videoPreviewUrl ? (
                          <video
                            src={videoPreviewUrl}
                            muted
                            loop
                            playsInline
                            autoPlay
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : form.youtubeThumbnailUrl ? (
                          <img
                            src={form.youtubeThumbnailUrl}
                            alt={form.youtubeVideoTitle}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-black/10"></div>
                        {/* Visit Advertiser – top right */}
                        <span className="absolute top-3 right-3 text-white text-[11px] font-medium opacity-90 drop-shadow">
                          Visit Advertiser
                        </span>

                        {/* Demo label */}
                        {!videoPreviewUrl && !form.youtubeThumbnailUrl && (
                          <span className="relative text-gray-400 text-xs font-semibold tracking-widest uppercase">
                            This is a demo video
                          </span>
                        )}

                        {/* Skip Ad button – bottom right */}
                        <div className="absolute bottom-3 right-0">
                          <button className="bg-gray-900 bg-opacity-90 text-white text-xs font-bold px-3 py-1.5 flex items-center gap-1">
                            Skip Ad
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Progress bar: yellow filled ~42%, gray remainder */}
                      <div className="w-full h-1 bg-gray-400">
                        <div className="h-1 bg-yellow-400" style={{ width: '42%' }}></div>
                      </div>
                    </div>
                    {/* END VIDEO BLOCK */}

                    {/* Three-dot + X row */}
                    <div className="flex justify-end items-center gap-3 px-4 pt-3 pb-1">
                      <MoreVertical className="w-5 h-5 text-gray-500" />
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18"/>
                      </svg>
                    </div>

                    {/* Large circular image placeholder */}
                    <div className="flex justify-center mt-2 mb-3">
                      <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                          <img src={imagePreview} alt="logo" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-14 h-14 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* example.com */}
                    <p className="text-center text-gray-400 text-xs mb-1">example.com</p>

                    {/* Headline */}
                    <h2 className="text-center text-gray-900 text-2xl font-bold mb-6 px-4">{form.headlines.split('|')[0] || 'Headline'}</h2>

                    {/* Learn more button */}
                    <div className="px-4 pb-5">
                      <button className="w-full bg-gray-900 text-white text-sm font-bold rounded-full py-3">
                        Learn more
                      </button>
                    </div>

                    {/* Bottom Navigation Bar */}
                    <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-around bg-white">
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      {/* Center ⊕ button */}
                      <div className="w-9 h-9 rounded-full border-2 border-gray-700 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" d="M12 5v14M5 12h14"/>
                        </svg>
                      </div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                    </div>
                  </div>

                  {/* Carousel dots */}
                  <div className="flex gap-2 mt-5">
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  </div>
                </div>
              )}

              {/* YouTube Shorts Ad Preview */}
              {previewType === 'shorts' && (
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center">
                  {/* Phone Frame */}
                  <div className="relative bg-white rounded-[3rem] border-2 border-gray-300 shadow-xl w-full md:max-w-[300px] overflow-hidden" style={{ height: '520px' }}>
                    {/* Top white space (simulates status bar + empty feed area above video) */}
                    <div className="bg-white" style={{ height: '140px' }}></div>

                    {/* Video block with black letterbox bars */}
                    <div className="relative bg-black">
                      {/* Top black bar */}
                      {/* <div className="bg-black h-3"></div> */}

                      {/* Main video area */}
                      <div className="relative bg-gray-600 flex items-center justify-center overflow-hidden" style={{ height: '140px' }}>
                        {videoPreviewUrl ? (
                          <video
                            src={videoPreviewUrl}
                            muted
                            loop
                            playsInline
                            autoPlay
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : form.youtubeThumbnailUrl ? (
                          <img
                            src={form.youtubeThumbnailUrl}
                            alt={form.youtubeVideoTitle}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-black/10"></div>
                        {!videoPreviewUrl && !form.youtubeThumbnailUrl && (
                          <span className="relative text-gray-400 text-[10px] font-semibold tracking-widest uppercase">This is a demo video</span>
                        )}

                        {/* Like icon overlaid on video right */}
                        <div className="absolute right-3 top-1/4 flex flex-col items-center gap-6">
                          <ThumbsUp className="w-6 h-6 text-white drop-shadow" />
                          <ThumbsDown className="w-6 h-6 text-white drop-shadow" />
                          <MessageSquare className="w-5 h-5 text-gray-500 flex-shrink-0" />
                          <Share2 className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        </div>
                      </div>

                      {/* Bottom black bar */}
                      {/* <div className="bg-black h-3"></div> */}
                    </div>

                    {/* Below video: comment + share icons (right aligned) */}
                    {/* <div className="flex flex-row justify-end items-center px-4 py-2 gap-3 bg-white">
                      <MessageSquare className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      <Share2 className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    </div> */}

                    {/* Ad info row: channel icon + business name + sponsored + share */}
                    <div className="mt-6 flex items-center justify-between px-3 py-1 bg-white">
                      <div className="flex items-center gap-2">
                        {/* Square channel icon */}
                        <div className="w-8 h-8 rounded bg-gray-300 flex items-center justify-center shrink-0 overflow-hidden">
                          {imagePreview ? (
                            <img src={imagePreview} alt="logo" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-400 leading-tight">{form.businessName || 'Business name'}</p>
                          <span className="text-[10px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded font-medium">Sponsored</span>
                        </div>
                      </div>
                      {/* Share icon far right */}
                      <Share2 className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Description */}
                    <div className="px-3 pt-1 pb-2 bg-white">
                      <p className="text-sm font-bold text-gray-700">{form.descriptions.split('|')[0] || 'Description'}</p>
                    </div>

                    {/* Learn more button */}
                    <div className="px-3 pb-3 bg-white">
                      <button className="w-full border border-gray-300 text-gray-800 text-sm font-medium rounded-full py-2.5 bg-white">
                        Learn more
                      </button>
                    </div>

                    {/* Bottom Navigation Bar */}
                    <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 px-4 py-3 flex items-center justify-around bg-white">
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      {/* Center "+" button */}
                      <div className="w-9 h-9 rounded-full border-2 border-gray-700 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" d="M12 5v14M5 12h14"/>
                        </svg>
                      </div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                    </div>
                  </div>

                  {/* Carousel dots */}
                  <div className="flex gap-2 mt-5">
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  </div>
                </div>
              )}

              {/* YouTube Home Feed Ad Preview */}
              {previewType === 'feed' && (
                <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center">
                  {/* Phone Frame */}
                  <div className="relative bg-white rounded-[2rem] border-2 border-gray-300 shadow-xl w-full md:max-w-[280px] overflow-hidden">
                    {/* Top header */}
                    <div className="flex items-center justify-between px-5 pt-4 pb-2">
                      {/* YouTube Logo */}
                      <div className="flex items-center gap-1">
                        <svg width="28" height="20" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect width="28" height="20" rx="5" fill="#FF0000"/>
                          <polygon points="11,5 11,15 20,10" fill="white"/>
                        </svg>
                        <span className="text-black font-bold text-base tracking-tight">YouTube</span>
                      </div>
                      {/* Top-right circle */}
                      <div className="w-7 h-7 rounded-full bg-gray-300"></div>
                    </div>

                    {/* Feed skeleton rows above ad */}
                    <div className="px-4 py-2 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gray-200 shrink-0"></div>
                        <div className="flex-1 space-y-1.5">
                          <div className="h-2.5 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-2.5 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>

                    {/* Video Placeholder */}
                    <div className="relative w-full h-[168px] bg-gray-600 flex items-center justify-center overflow-hidden">
                      {videoPreviewUrl ? (
                        <video
                          src={videoPreviewUrl}
                          muted
                          loop
                          playsInline
                          autoPlay
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : form.youtubeThumbnailUrl ? (
                        <img
                          src={form.youtubeThumbnailUrl}
                          alt={form.youtubeVideoTitle}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-black opacity-30"></div>
                      {!videoPreviewUrl && !form.youtubeThumbnailUrl && (
                        <span className="relative text-gray-300 text-sm font-semibold tracking-widest uppercase">This is a demo video</span>
                      )}
                    </div>

                    {/* Ad Card */}
                    <div className="px-3 pt-3 pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-2">
                          {/* Channel thumbnail */}
                          <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center shrink-0 overflow-hidden">
                            {imagePreview ? (
                              <img src={imagePreview} alt="logo" className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                          {/* Text info */}
                          <div>
                            <p className="text-sm font-bold text-gray-900 leading-tight">{form.longHeadlines.split('|')[0] || 'Long headline'}</p>
                            <p className="text-xs text-gray-500 leading-tight">{form.descriptions.split('|')[0] || 'Description'}</p>
                            <p className="text-xs text-gray-500 leading-tight">{form.businessName || 'Business name'}</p>
                          </div>
                        </div>
                        {/* Three-dot menu */}
                        <button className="text-gray-400 mt-1">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>

                      {/* CTA Buttons */}
                      <div className="flex gap-2 mt-3 mb-1">
                        <button className="flex-1 border border-gray-400 text-gray-800 text-sm font-medium rounded-full py-2 px-4 bg-white">
                          Watch
                        </button>
                        <button className="flex-1 bg-gray-900 text-white text-sm font-bold rounded-full py-2 px-4">
                          Learn more
                        </button>
                      </div>
                    </div>

                    {/* Feed skeleton rows below ad */}
                    <div className="px-4 py-2 space-y-2">
                      <div className="h-2 bg-gray-100 rounded w-full"></div>
                      <div className="h-2 bg-gray-100 rounded w-5/6"></div>
                    </div>

                    {/* Bottom Navigation Bar */}
                    <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-around bg-white">
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      {/* Center "+" button */}
                      <div className="w-9 h-9 rounded-full border-2 border-gray-700 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" d="M12 5v14M5 12h14"/>
                        </svg>
                      </div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                      <div className="w-7 h-7 bg-gray-200 rounded"></div>
                    </div>

                    {/* Bottom home indicator */}
                    <div className="flex justify-center pb-3 pt-1">
                      <div className="w-20 h-1 bg-gray-300 rounded-full"></div>
                    </div>
                  </div>

                  {/* Carousel dots */}
                  <div className="flex gap-2 mt-5">
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  </div>
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      <ConfirmActionDialog
        open={showConfirm}
        title="Create Demand Gen Campaign?"
        description="This will create a full Demand Gen Video campaign with budget, assets, and ad via Google Ads API."
        actionType="CampaignService.MutateCampaigns"
        customerId={form.customerId}
        payload={{
          campaignName: form.campaignName,
          budget: `$${form.budgetAmountDollars}/day`,
          targetCpc: `$${form.targetCpcDollars}`,
          adGroup: form.adGroupName,
          type: 'DEMAND_GEN',
          status: 'PAUSED',
        }}
        confirmLabel="Create Campaign"
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
        onCancel={() => setShowConfirm(false)}
      />
      <VideoPickerModal
        open={videoPickerOpen}
        onOpenChange={setVideoPickerOpen}
        onSelect={(video) => {
          setForm((f) => ({
            ...f,
            youtubeVideoId: video.videoId,
            youtubeVideoTitle: video.title,
            youtubeThumbnailUrl: video.thumbnailUrl,
          }));
        }}
      />
    </div>
  );
}

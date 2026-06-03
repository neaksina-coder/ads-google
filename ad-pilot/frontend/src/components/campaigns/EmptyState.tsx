import { FolderX } from 'lucide-react';
import { EmptyState as SharedEmptyState } from '@/components/shared/EmptyState';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return <SharedEmptyState icon={FolderX} title={title} description={description} />;
}

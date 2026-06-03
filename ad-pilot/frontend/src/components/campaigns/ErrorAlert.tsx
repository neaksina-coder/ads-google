import { ErrorAlert as SharedErrorAlert } from '@/components/shared/ErrorAlert';

interface ErrorAlertProps {
  message: string;
  code?: string;
}

export function ErrorAlert({ message, code }: ErrorAlertProps) {
  return <SharedErrorAlert error={{ message, code }} />;
}

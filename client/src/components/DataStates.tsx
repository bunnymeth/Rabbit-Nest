import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "加載中..." }: LoadingStateProps) {
  return (
    <Card className="p-8 flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-accent" />
      <p className="text-muted-foreground">{message}</p>
    </Card>
  );
}

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({
  title = "暫無數據",
  description = "目前沒有可顯示的數據",
  icon = <TrendingUp className="w-12 h-12 text-muted-foreground/50" />,
  action,
}: EmptyStateProps) {
  return (
    <Card className="p-8 flex flex-col items-center justify-center gap-4 text-center">
      <div className="flex justify-center">{icon}</div>
      <div>
        <h3 className="font-semibold text-foreground mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  error?: Error | string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "出現錯誤",
  description = "無法加載數據，請稍後重試",
  error,
  onRetry,
}: ErrorStateProps) {
  return (
    <Card className="p-8 flex flex-col items-center justify-center gap-4 border-red-200 bg-red-50/50">
      <AlertCircle className="w-12 h-12 text-red-600" />
      <div>
        <h3 className="font-semibold text-red-900 mb-1">{title}</h3>
        <p className="text-sm text-red-700 mb-2">{description}</p>
        {error && (
          <p className="text-xs text-red-600 font-mono bg-red-100 p-2 rounded mt-2">
            {typeof error === "string" ? error : error.message}
          </p>
        )}
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          重試
        </Button>
      )}
    </Card>
  );
}

interface ConditionalRenderProps {
  isLoading: boolean;
  isEmpty: boolean;
  error?: Error | string | null;
  loadingMessage?: string;
  emptyState?: EmptyStateProps;
  errorState?: ErrorStateProps;
  children: React.ReactNode;
}

export function ConditionalRender({
  isLoading,
  isEmpty,
  error,
  loadingMessage,
  emptyState,
  errorState,
  children,
}: ConditionalRenderProps) {
  if (isLoading) {
    return <LoadingState message={loadingMessage} />;
  }

  if (error) {
    return <ErrorState {...errorState} error={error} />;
  }

  if (isEmpty) {
    return <EmptyState {...emptyState} />;
  }

  return <>{children}</>;
}

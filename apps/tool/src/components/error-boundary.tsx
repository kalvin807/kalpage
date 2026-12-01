'use client';

import { Link, type ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { IconAlertCircle, IconHome, IconRefresh } from '@tabler/icons-react';

export function GlobalErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <div className="min-h-dvh flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-line p-6">
        <div className="flex items-center gap-3 mb-2">
          <IconAlertCircle className="size-6 text-destructive" aria-hidden="true" />
          <h2 className="m-0 text-[0.9375rem] font-semibold text-text-heading">Error</h2>
        </div>
        <p className="text-sm text-text-muted mb-4">
          An unexpected error occurred. Please try refreshing the page or go back home.
        </p>
        {import.meta.env.DEV && (
          <details className="mb-4">
            <summary className="cursor-pointer text-sm text-text-muted mb-2">Error details (dev)</summary>
            <pre className="mt-2 p-3 border border-line text-xs overflow-auto max-h-48">
              {error instanceof Error ? (error.stack ?? error.message) : String(error)}
            </pre>
          </details>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={reset} variant="outline" className="flex-1 gap-2 sm:flex-initial">
            <IconRefresh className="size-4" aria-hidden="true" />
            Retry
          </Button>
          <Button render={<Link to="/tool" />} className="flex-1 items-center gap-2 hover:no-underline sm:flex-initial">
            <IconHome className="size-4" aria-hidden="true" />
            Home
          </Button>
        </div>
      </div>
    </div>
  );
}

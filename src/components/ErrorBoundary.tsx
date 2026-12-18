import React from 'react';
import { FIREBASE_CONSOLE_DATA_URL, isQuotaError } from '../lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  quota: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '', quota: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const quota = isQuotaError(error);
    let friendly = 'Something unexpected happened while opening this page.';
    if (quota) {
      friendly =
        'Our daily cloud database quota has been reached. It resets at midnight Pacific time.';
    } else {
      try {
        const parsed = JSON.parse(error.message) as { error?: string };
        if (parsed?.error) {
          if (parsed.error.toLowerCase().includes('permission')) {
            friendly = 'We could not complete that request right now. Please refresh and try again.';
          } else {
            friendly = parsed.error;
          }
        }
      } catch {
        if (error.message && error.message.length < 180) {
          friendly = error.message;
        }
      }
    }
    return { hasError: true, message: friendly, quota };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9FB] px-5 py-12">
        <div className="om-paper relative max-w-md rounded-2xl p-8 text-center">
          <div className="om-tape -rotate-2" aria-hidden="true" />
          <h1 className="font-display text-2xl text-[#1A1A2E]">A page slipped out of place</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4A4A6A]">{this.state.message}</p>
          {this.state.quota && (
            <p className="mt-3 text-xs text-[#666685]">
              Database owners can review usage in the{' '}
              <a
                href={FIREBASE_CONSOLE_DATA_URL}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[#C2185B] underline underline-offset-2"
              >
                Firebase console
              </a>
              .
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '', quota: false });
                window.location.href = '/';
              }}
              className="om-btn"
            >
              Back to OurMoments
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="om-btn-ghost"
            >
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}

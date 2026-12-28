import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFBEB] flex items-center justify-center p-6 text-[#1C1712]">
          <div className="max-w-md w-full bg-white border border-[#E7E1D6] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-[#9A5A08] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-semibold tracking-tight mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-stone-600 mb-6">
              Please reload the page or call us at (876) 791-8613 if you need immediate assistance.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1712] text-white px-5 py-2.5 text-sm font-medium hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

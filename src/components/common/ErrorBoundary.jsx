import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F4] px-4 py-16">
          <div className="max-w-md w-full rounded-2xl border border-[#E7DEC9] bg-white p-8 text-center space-y-4 shadow-sm">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C8102E]/10 text-[#C8102E]">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <h1 className="font-display text-2xl font-bold text-[#0C131F]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4C5766]">
              An unexpected error interrupted this view. Reload the page or return to the home page.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-5 text-sm font-semibold text-white hover:bg-[#A60D26] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reload Page</span>
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="min-h-[44px] inline-flex items-center rounded-lg border border-[#D4CEC3] px-5 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF8F4]"
              >
                Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

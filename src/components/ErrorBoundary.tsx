import React, { ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 md:p-10 rounded-2xl bg-rose-50/50 border border-rose-200 text-[#2D1F13] my-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-rose-100 text-rose-700">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-2 flex-1">
              <h3 className="text-base font-display font-bold text-rose-950">
                {this.props.fallbackTitle || "Module Render Exception Encountered"}
              </h3>
              <p className="text-xs text-rose-800/90 font-medium">
                An unexpected component rendering error occurred. The application state has been preserved.
              </p>
              {this.state.error && (
                <div className="mt-3 p-3 rounded-xl bg-white/80 border border-rose-200 font-mono text-[11px] text-rose-900 overflow-x-auto">
                  {this.state.error.toString()}
                </div>
              )}
              <div className="pt-2">
                <button
                  onClick={this.handleReset}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-900 hover:bg-rose-950 text-white text-xs font-bold transition-all shadow cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reload Application</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

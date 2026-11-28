import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-[460px] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-6 sm:p-8 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-[10px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[var(--text-strong)]">
                {this.props.fallbackTitle || 'Terjadi Kendala Memuat Modul'}
              </h3>
              <p className="text-xs text-[var(--text-body)] leading-relaxed">
                Modul ini mengalami kendala rendering sementara. Data operasional Anda tetap aman tersimpan.
              </p>
              {this.state.error?.message && (
                <div className="text-[11px] font-mono text-[var(--status-danger)] bg-[var(--status-danger-bg)] p-2.5 rounded-[8px] text-left overflow-x-auto max-h-24">
                  {this.state.error.message}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="min-h-[42px] w-full sm:w-auto px-4 py-2 erp-btn-primary text-xs inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Coba Lagi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="min-h-[42px] w-full sm:w-auto px-4 py-2 erp-btn-secondary text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

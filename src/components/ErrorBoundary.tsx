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
      message: error.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070709] text-[#F5F5F4] flex items-center justify-center p-4">
          <div className="w-full max-w-[440px] bg-[#141418] border border-[#2A2A32] rounded-md p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#F97316]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-lg font-bold">시스템 오류가 발생했습니다</h2>
            </div>
            <p className="text-sm text-[#A8A29E] leading-relaxed break-words">
              일시적인 연결 또는 데이터 처리 오류입니다. 다시 시도해 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full h-11 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              앱 새로고침
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

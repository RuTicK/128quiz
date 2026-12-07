import { Component } from 'react';
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react';
import { clearSavedState } from '../utils/storage';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Log silently for browser devtools without exposing stack traces to end users
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    clearSavedState();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-slate-900">
              เกิดข้อผิดพลาดในการแสดงผล
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              ขออภัยในความไม่สะดวก ระบบพบปัญหาชั่วคราว กรุณาลองโหลดหน้าเว็บใหม่อีกครั้ง
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                <RefreshCw className="h-4 w-4" />
                โหลดหน้าใหม่
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-4 w-4" />
                ล้างข้อมูลที่ค้างไว้แล้วเริ่มใหม่
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

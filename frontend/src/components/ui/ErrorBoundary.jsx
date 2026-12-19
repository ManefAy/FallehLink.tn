import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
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
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-emerald-950">
              Oups, une erreur inattendue est survenue
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Rechargez la page pour reprendre votre navigation sur FellahLink.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-fellah-gradient mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white shadow-md"
            >
              <RotateCcw className="h-4 w-4" />
              Recharger l&apos;application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center py-20 px-4">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-8 text-center shadow-sm">
            <p className="font-headline text-xl font-bold text-on-surface">
              Une erreur est survenue
            </p>
            <p className="mt-2 text-sm text-secondary">
              L'application a rencontre un probleme inattendu.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90"
            >
              Recharger
            </button>

            {this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-xs text-secondary hover:text-on-surface">
                  Details de l'erreur
                </summary>
                <pre className="mt-2 overflow-auto rounded-lg border border-outline-variant/20 bg-surface-container-lowest p-3 text-xs text-on-surface/70">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

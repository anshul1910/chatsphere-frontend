import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "./Button";
import { StatusScreen } from "./StatusScreen";

interface ErrorBoundaryState {
  hasError: boolean;
}

// Error boundaries must be class components: React has no hook for this yet
export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <StatusScreen
        title="Something went wrong"
        message="An unexpected error happened. Reloading the page usually fixes it."
      >
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </StatusScreen>
    );
  }
}

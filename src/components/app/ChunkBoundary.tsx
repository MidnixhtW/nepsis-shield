import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = { children: ReactNode; fallback?: ReactNode; resetKey?: string };
type State = { failed: boolean };

// A screen whose code is still on the server (first visit, no signal) would otherwise leave a blank page.
// This catches that one failure and offers a way back, while the rest of the app keeps working.
export class ChunkBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <div role="alert" className="mt-8 grid max-w-md gap-3">
        <p className="font-serif text-lg font-semibold text-foreground">This screen needs a signal the first time</p>
        <p className="text-sm leading-relaxed text-foreground">Once it opens with a connection, it stays on this phone for offline use. Today is ready now.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button asChild variant="outline">
            <a href="/today">Go to Today</a>
          </Button>
        </div>
      </div>
    );
  }
}

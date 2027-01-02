import { Component, type ReactNode } from "react";
import LoadState from "./LoadState";

type Props = {
  /** A new value, such as another path, tries again. */
  resetKey: string;
  children: ReactNode;
};

/** Pages are downloaded on demand, which fails offline or after an update. */
export default class PageErrorBoundary extends Component<
  Props,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <LoadState
        error="This page couldn't be loaded."
        onRetry={() => window.location.reload()}
      />
    );
  }
}

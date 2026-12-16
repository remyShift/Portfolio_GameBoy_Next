import { Component, type ReactNode } from 'react';

interface SceneBoundaryProps {
  children: ReactNode;
  onFailure: (reason: unknown) => void;
}

/** Tells when the code of a scene never arrives, or breaks: without it, the error would take the whole page down. */
export default class SceneBoundary extends Component<SceneBoundaryProps, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch(reason: unknown) {
    this.props.onFailure(reason);
  }

  override render() {
    return this.state.hasFailed ? null : this.props.children;
  }
}

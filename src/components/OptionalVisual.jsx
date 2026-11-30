import { Component } from "react";

// A blocked decorative chunk or unavailable GPU must not take down the demo.
export default class OptionalVisual extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

import { Component, type ReactNode } from 'react'

/** Sem WebGPU nem WebGL 2, a página continua inteira só com o texto. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

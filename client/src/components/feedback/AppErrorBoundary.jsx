import { Component } from 'react'
import { ErrorState } from '../ui/AsyncStates'

export class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.error('Unhandled application error', error)
  }

  handleRetry = () => {
    this.setState({ hasError: false })
    window.location.assign('/')
  }

  render() {
    if (this.state.hasError)
      return (
        <main className="error-boundary shell">
          <ErrorState title="Something unexpected happened." onRetry={this.handleRetry} />
        </main>
      )
    return this.props.children
  }
}

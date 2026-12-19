import { Component, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props { children: ReactNode; label?: string }
interface State { error: Error | null }

export class PageErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('Page render error:', error)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="glass rounded-2xl border border-rose-500/30 p-8 text-center space-y-3">
          <AlertTriangle className="h-10 w-10 text-rose-400 mx-auto" />
          <p className="text-sm text-rose-300 font-medium">
            خطا در نمایش {this.props.label ?? 'صفحه'}
          </p>
          <pre dir="ltr" className="text-xs text-muted-foreground text-left bg-white/5 p-3 rounded-lg overflow-x-auto max-h-40">
            {this.state.error.message}
          </pre>
          <button
            className="text-xs px-3 py-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30"
            onClick={() => this.setState({ error: null })}
          >
            تلاش مجدد
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

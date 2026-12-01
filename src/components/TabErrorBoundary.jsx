import React from 'react'

export default class TabErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null } }
  static getDerivedStateFromError(e) { return { err: e } }
  render() {
    if (this.state.err) return (
      <div className="d-flex flex-column align-items-center justify-content-center gap-3 py-5 text-center">
        <i className="mdi mdi-alert-circle-outline text-warning" style={{ fontSize: 48 }} />
        <div className="fw-semibold">Something went wrong loading this view</div>
        <div className="small text-muted">{this.state.err.message}</div>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => this.setState({ err: null })}>
          Try again
        </button>
      </div>
    )
    return this.props.children
  }
}

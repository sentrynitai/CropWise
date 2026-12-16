import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage:
        error?.message || "An unexpected rendering error occurred.",
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("CropWise UI ErrorBoundary caught:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
    if (typeof this.props.onReset === "function") {
      this.props.onReset();
    } else if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-shell" role="alert">
          <div className="error-boundary-card">
            <span className="error-boundary-badge">CropWise Recovery</span>
            <h2>Something went wrong while displaying this page</h2>
            <p>
              {this.state.errorMessage ||
                "An unexpected issue prevented this view from rendering."}
            </p>
            <div className="error-boundary-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={this.handleReset}
              >
                ← Back to Dashboard
              </button>
              <button
                type="button"
                className="reset-btn"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

class AppErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, fontFamily: "system-ui, sans-serif", color: "#0B1F3F" }}>
        <section style={{ maxWidth: 480, textAlign: "center" }}>
          <h1>Something went wrong</h1>
          <p>The application could not display this view. Please reload and try again.</p>
          <button onClick={() => window.location.reload()} style={{ padding: "10px 18px", cursor: "pointer" }}>Reload</button>
        </section>
      </main>
    );
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);

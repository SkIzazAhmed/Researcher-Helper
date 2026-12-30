import { useState } from "react";
import { checkClaim } from "./api.js";
import CheckForm from "./CheckForm.jsx";
import Result from "./Result.jsx";

export default function App() {
  // status is "empty", "loading", "success" or "failure"
  const [state, setState] = useState({ status: "empty" });

  async function handleSubmit(form) {
    setState({ status: "loading" });
    try {
      setState({ status: "success", result: await checkClaim(form) });
    } catch (error) {
      setState({ status: "failure", message: error.message });
    }
  }

  return (
    <div className="page">
      <header>
        <h1>Researcher Helper</h1>
        <p>Check whether a cited paper supports a claim, and see the passage that proves it.</p>
      </header>
      <main>
        <CheckForm onSubmit={handleSubmit} busy={state.status === "loading"} />
        <section className="result" aria-live="polite" aria-busy={state.status === "loading"}>
          {state.status === "empty" && <p className="hint">Your result will appear here.</p>}
          {state.status === "loading" && (
            <p className="hint">Reading the source and looking for the claim. A new or long paper can take a minute or two.</p>
          )}
          {state.status === "failure" && <p className="error">{state.message}</p>}
          {state.status === "success" && <Result result={state.result} />}
        </section>
      </main>
    </div>
  );
}

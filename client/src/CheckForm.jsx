export default function CheckForm({ onSubmit, busy }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="sentence">Sentence from the paper</label>
      <textarea id="sentence" name="sentence" rows="6" maxLength="2000" required aria-describedby="sentence-help" />
      <p id="sentence-help" className="help">Copy the full sentence, including the citation.</p>

      <label htmlFor="sourceName">Which source are you checking?</label>
      <input id="sourceName" name="sourceName" maxLength="300" required placeholder="Xiao et al. (2017)" />

      <label htmlFor="source">PDF of that source</label>
      <input id="source" name="source" type="file" accept="application/pdf,.pdf" required aria-describedby="source-help" />
      <p id="source-help" className="help">
        Up to 20 MB. The PDF is not saved. Your sentence and a few passages from the PDF are sent to the Claude API, so
        do not use papers you are reviewing in confidence.
      </p>

      <button disabled={busy}>{busy ? "Checking…" : "Check claim"}</button>
    </form>
  );
}

const TONES = { Supported: "good", "Not supported": "bad", Unclear: "unsure" };

export default function Result({ result }) {
  const { verdict, explanation, reason, quote, passage, passages } = result;
  const others = passages.filter((p) => p.text !== passage?.text);

  return (
    <>
      {verdict ? (
        <>
          <h2 className={`verdict ${TONES[verdict]}`}>{verdict}</h2>
          <p className="explanation">{explanation}</p>
          <Passage passage={passage} quote={quote} />
          <p>{reason}</p>
          <p className="help">An AI model gave this verdict and it can be wrong. Read the passage before you rely on it.</p>
        </>
      ) : (
        <>
          <h2 className="verdict">No verdict</h2>
          <p className="explanation">The server has no API key, so it can only show the closest passages.</p>
        </>
      )}
      <details open={!verdict}>
        <summary>{verdict ? "Other passages we looked at" : "Closest passages"}</summary>
        {others.map((p) => (
          <Passage key={p.text} passage={p} />
        ))}
      </details>
    </>
  );
}

function Passage({ passage, quote }) {
  // Highlight the quote when it matches exactly. Line breaks can make it differ slightly.
  const at = quote ? passage.text.indexOf(quote) : -1;
  return (
    <figure>
      <blockquote>
        {at < 0 ? (
          passage.text
        ) : (
          <>
            {passage.text.slice(0, at)}
            <mark>{quote}</mark>
            {passage.text.slice(at + quote.length)}
          </>
        )}
      </blockquote>
      <figcaption>Page {passage.page} of the PDF</figcaption>
    </figure>
  );
}

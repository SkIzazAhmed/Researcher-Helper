/** Sends one claim and its source to the server. Throws an Error with a message for the user. */
export async function checkClaim(form) {
  let response;
  try {
    response = await fetch("/api/checks", { method: "POST", body: form });
  } catch {
    throw new Error("Could not reach the server. Check that it is running, then try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "The server is not responding. Check that it is running, then try again.");
  return body;
}

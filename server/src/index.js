import { createApp } from "./app.js";
import { createChecker } from "./checks.js";

const port = Number(process.env.PORT) || 3000;
const apiKey = process.env.ANTHROPIC_API_KEY;
const model = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

const app = createApp({ checkClaim: createChecker({ apiKey, model }) });

// Only this computer can connect. There is no sign-in yet, and every check spends API credit.
app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`Server ready on http://localhost:${port}`);
  if (!apiKey) console.log("No ANTHROPIC_API_KEY set, so checks will show passages without a verdict.");
});

// PreToolUse hook for Read: send PDFs through a Markdown converter first.
// Passing `pages` still opens the original, for scans, figures and layout.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

let event;
try {
  event = JSON.parse(raw);
} catch {
  process.exit(0);
}

const { file_path: file, pages } = event.tool_input ?? {};
if (typeof file !== 'string' || !/\.pdf$/i.test(file) || pages) process.exit(0);

const path = resolve(event.cwd ?? '.', file);
// Single quotes keep the shell from expanding $() or backticks in a file name.
const quoted = `'${path.replaceAll("'", `'\\''`)}'`;
const reason = [
  'This project reads PDFs as Markdown, not as raw PDF.',
  `1. Run: npx -y @firecrawl/anydoc ${quoted}`,
  'For a long PDF, add -o to write a file outside the repository, then read the parts you need.',
  `2. If that command is unavailable or fails, call the markitdown MCP tool convert_to_markdown with uri ${pathToFileURL(path).href}`,
  'If anydoc exits with code 3 or the text comes back empty or garbled (a scan), or you need figures or layout, call Read again with the pages parameter.',
  'Do not use hosted OCR unless the user agrees, because it uploads the document.',
].join('\n');

console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: reason,
  },
}));

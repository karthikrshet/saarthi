#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): stops hardcoded secrets from being written into files.
const { readInput, contentOf, filePathOf, block, allow, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'secret-guard')) allow();
const file = filePathOf(input);
const text = contentOf(input);
if (!text || /\.env\.example$|\.md$|test|fixture|mock/i.test(file)) allow();

const RULES = [
  ['Anthropic key', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI key', /sk-(proj-)?[A-Za-z0-9]{32,}/],
  ['GitHub token', /gh[pousr]_[A-Za-z0-9]{30,}/],
  ['AWS access key', /AKIA[0-9A-Z]{16}/],
  ['Stripe live key', /sk_live_[A-Za-z0-9]{20,}/],
  ['Razorpay live key', /rzp_live_[A-Za-z0-9]{10,}/],
  ['Slack token', /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ['Private key', /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['Hardcoded credential', /(api[_-]?key|secret|password|token)\s*[:=]\s*["'][A-Za-z0-9_\-./+]{20,}["']/i],
];
for (const [name, re] of RULES) {
  if (re.test(text))
    block(
      `Refusing to write a ${name} into ${file || 'a file'}. Read it from an environment variable (process.env / os.environ) and add the name to .env.example.`,
    );
}
allow();

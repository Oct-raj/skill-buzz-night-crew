# Tirion local-model proof — 17 Dec 2026

- Provider: llama.cpp server on 127.0.0.1:9931 (loopback only, TIRION_OFFLINE=1)
- Model: qwen3-1.7b (Qwen3-1.7B Q4_K_M GGUF, free, runs on this machine)
- No account, no API key, cost $0.00 (Tirion-reported)
- Session: sess_3496225e24539be3
- Prompt: Use your file reading tool to read src/scanner.mjs, then reply in exactly two short lines: what it scans for, and one risk in it. Do not edit any file.
- Tool calls: 2 (successes 2, errors 0)
- Tokens: 27435 input, 242 output
- Duration: 8m 28s (CPU-only, small model — slow but real)

Tirion's reply, verbatim:

> The `listFiles` function scans for files and directories in the specified root directory. It looks for files with extensions like `.mjs`, `.cjs`, `.js`, `.jsx`, `.ts`, `.tsx`, `.json`, `.md`, `.yml`, and `.yaml`, and it also skips common ignored directories like `node_modules`, `.git`, `runs`, and `coverage`.
> 
> One risk in the code is that it does not handle file types properly, potentially including files that should not be scanned. For example, it does not check for file types like `.txt` or `.log` and may include files that are not intended to be listed.

Honest note: the small local model read the real file through Tirion's
tools, but its review is shallow. It proves Tirion runs end-to-end on a
free local model; it does not prove strong code judgement.

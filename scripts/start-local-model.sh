#!/usr/bin/env bash
# Start the free local model Tirion talks to. No account, no API key.
# Needs llama.cpp + the Qwen3-1.7B GGUF model (paths overridable).
set -euo pipefail
LLAMA_SERVER="${LLAMA_SERVER:-$HOME/workspace/tools/llama.cpp/llama-server}"
MODEL="${LOCAL_MODEL:-$HOME/workspace/tools/models/qwen3-1.7b-q4_k_m.gguf}"
exec "$LLAMA_SERVER" -m "$MODEL" -a qwen3-1.7b -c 32768 -t 2 \
  --host 127.0.0.1 --port 9931 --jinja \
  --chat-template-kwargs '{"enable_thinking":false}' --reasoning-budget 0

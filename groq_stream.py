import os
import sys
from groq import Groq

# Initialize the Groq client (uses GROQ_API_KEY environment variable)
client = Groq()

# Default prompt or prompt from command line arguments
content = sys.argv[1] if len(sys.argv) > 1 else "Hello! Explain quantum computing in simple terms."

completion = client.chat.completions.create(
    model="qwen/qwen3.6-27b",
    messages=[
        {
            "role": "user",
            "content": content,
        }
    ],
    temperature=0.6,
    max_completion_tokens=2048,
    top_p=0.95,
    stream=True,
    stop=None,
)

for chunk in completion:
    print(chunk.choices[0].delta.content or "", end="", flush=True)

print()

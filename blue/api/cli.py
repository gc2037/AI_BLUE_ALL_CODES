"""Simple CLI client for the local Blue API."""
import argparse
import os
import sys

import httpx

DEFAULT_URL = os.getenv("BLUE_API_URL", "http://127.0.0.1:8080")
LANGUAGES = ("general", "python", "javascript", "typescript", "java", "cpp", "go", "rust", "html", "css", "jsx")

def ask(client: httpx.Client, text: str, language: str) -> str:
    response = client.post(f"{DEFAULT_URL.rstrip('/')}/api/chat", json={"message": text, "language": language})
    if response.is_error:
        try:
            detail = response.json().get("detail", response.reason_phrase)
        except ValueError:
            detail = response.reason_phrase
        raise RuntimeError(f"Blue API error ({response.status_code}): {detail}")
    return response.json()["reply"]

def main() -> int:
    parser = argparse.ArgumentParser(description="Chat with Blue")
    parser.add_argument("prompt", nargs="*", help="Prompt text; omit for interactive mode")
    parser.add_argument("--language", choices=LANGUAGES, default="general")
    args = parser.parse_args()
    try:
        with httpx.Client(timeout=100.0) as client:
            if args.prompt:
                print(ask(client, " ".join(args.prompt), args.language))
                return 0
            print("Blue CLI — type /quit to exit")
            while True:
                try:
                    prompt = input("you> ").strip()
                except EOFError:
                    break
                if prompt.lower() in {"/quit", "/exit"}:
                    break
                if not prompt:
                    continue
                try:
                    print("blue> " + ask(client, prompt, args.language))
                except (httpx.HTTPError, RuntimeError) as exc:
                    print(f"error: {exc}", file=sys.stderr)
    except httpx.HTTPError as exc:
        print(f"Could not connect to Blue API at {DEFAULT_URL}: {exc}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())

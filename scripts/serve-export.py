"""Serve Next.js static export for E2E, including the exported 404 page."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "out"


class ExportHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = (ROOT / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


if __name__ == "__main__":
    if not all((ROOT / name).is_file() for name in ("index.html", "404.html")):
        raise SystemExit("Static export missing: run npm run build first")
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", "3000"))), ExportHandler).serve_forever()

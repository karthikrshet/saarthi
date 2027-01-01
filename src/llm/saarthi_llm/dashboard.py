"""Local dashboard: a read-only web view of a project's Saarthi state. Standard library only.

    python saarthi_dashboard.py [--project .] [--port 8765]

Shows the install manifest, session summaries, instincts and per-session token usage.
Binds to 127.0.0.1 only and never writes to the project.
"""

from __future__ import annotations

import argparse
import html
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def collect(project: Path) -> dict:
    state = project / ".saarthi"
    manifest = _json(state / "installed.json") or {}
    instincts = []
    inst_file = state / "memory" / "instincts.jsonl"
    if inst_file.exists():
        for line in inst_file.read_text(encoding="utf-8").splitlines():
            try:
                instincts.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    instincts.sort(key=lambda i: -float(i.get("confidence", 0)))
    sessions = []
    sess_dir = state / "memory" / "sessions"
    if sess_dir.exists():
        for f in sorted(sess_dir.glob("*.md"), reverse=True)[:20]:
            text = f.read_text(encoding="utf-8")
            goal = next((ln.split("**Goal:**", 1)[1].strip() for ln in text.splitlines() if ln.startswith("**Goal:**")), "")
            sessions.append({"id": f.stem, "goal": goal})
    usage = []
    usage_file = state / "cache" / "usage.jsonl"
    if usage_file.exists():
        for line in usage_file.read_text(encoding="utf-8").splitlines()[-50:]:
            try:
                usage.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    totals = {k: sum(int(u.get(k, 0)) for u in usage) for k in ("input", "output", "cacheRead", "cacheWrite")}
    return {
        "project": str(project),
        "installed": {k: manifest.get(k) for k in ("version", "profile", "packs", "targets", "installedAt")} if manifest else None,
        "files": len(manifest.get("files", [])) if manifest else 0,
        "instincts": instincts,
        "sessions": sessions,
        "usage": usage,
        "totals": totals,
    }


def _json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def render(data: dict) -> str:
    e = html.escape
    inst = data["installed"]
    install_html = (
        f"<p><b>{e(str(inst.get('profile')))}</b> profile · packs: {e(', '.join(inst.get('packs') or []) or 'none')} · "
        f"targets: {e(', '.join(inst.get('targets') or []))} · {data['files']} tracked entries · v{e(str(inst.get('version')))}</p>"
        if inst
        else "<p>Saarthi is not installed here. Run <code>npx github:karthikrshet/saarthi setup</code>.</p>"
    )
    inst_rows = (
        "".join(f"<tr><td>{float(i.get('confidence', 0)):.2f}</td><td>{int(i.get('seen', 1))}</td><td>{e(str(i.get('text', '')))}</td></tr>" for i in data["instincts"])
        or "<tr><td colspan=3>No instincts yet.</td></tr>"
    )
    sess_rows = "".join(f"<tr><td>{e(s['id'])}</td><td>{e(s['goal'])}</td></tr>" for s in data["sessions"]) or "<tr><td colspan=2>No sessions yet.</td></tr>"
    t = data["totals"]
    hit = t["cacheRead"] / max(1, t["cacheRead"] + t["input"] + t["cacheWrite"])
    return f"""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Saarthi dashboard</title>
<style>
:root{{--bg:#12102e;--card:#1c1a44;--fg:#eceaf7;--muted:#a8a4cf;--accent:#ff9933;--gold:#ffce54}}
body{{margin:0;font:15px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--fg)}}
main{{max-width:1000px;margin:auto;padding:24px}} h1{{color:var(--accent);margin:0 0 4px}} h2{{color:var(--gold);font-size:17px}}
.card{{background:var(--card);border-radius:14px;padding:16px 20px;margin:16px 0}} .muted{{color:var(--muted)}}
.kpis{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}} .kpi b{{display:block;font-size:24px;color:var(--fg)}}
table{{width:100%;border-collapse:collapse}} td,th{{text-align:left;padding:6px 8px;border-bottom:1px solid #2c2a5c;vertical-align:top}} th{{color:var(--muted);font-weight:500}}
code{{background:#0c0b22;padding:2px 6px;border-radius:6px}}
</style>
<main><h1>Saarthi</h1><div class=muted>{e(data["project"])}</div>
<div class=card><h2>Install</h2>{install_html}</div>
<div class="card kpis">
<div class=kpi><span class=muted>Sessions</span><b>{len(data["sessions"])}</b></div>
<div class=kpi><span class=muted>Instincts</span><b>{len(data["instincts"])}</b></div>
<div class=kpi><span class=muted>Output tokens (recent)</span><b>{t["output"]:,}</b></div>
<div class=kpi><span class=muted>Cache hit rate</span><b>{hit:.0%}</b></div></div>
<div class=card><h2>Instincts</h2><table><tr><th>Confidence</th><th>Seen</th><th>Rule</th></tr>{inst_rows}</table></div>
<div class=card><h2>Recent sessions</h2><table><tr><th>Session</th><th>Goal</th></tr>{sess_rows}</table></div>
<p class=muted>Read-only. Refresh to update. JSON at <code>/api/state</code>.</p></main></html>"""


def serve(project: Path, port: int) -> None:
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):  # noqa: N802 - stdlib naming
            data = collect(project)
            if self.path.startswith("/api/state"):
                body, ctype = json.dumps(data, indent=2).encode(), "application/json"
            elif self.path in ("/", "/index.html"):
                body, ctype = render(data).encode(), "text/html; charset=utf-8"
            else:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("content-type", ctype)
            self.send_header("content-security-policy", "default-src 'none'; style-src 'unsafe-inline'")
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Saarthi dashboard for {project} → http://127.0.0.1:{port}  (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="saarthi-dashboard", description="Local read-only dashboard for Saarthi memory and usage.")
    parser.add_argument("--project", default=".", help="project directory (default: current)")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--json", action="store_true", help="print the collected state and exit")
    args = parser.parse_args(argv)
    project = Path(args.project).resolve()
    if args.json:
        print(json.dumps(collect(project), indent=2))
        return 0
    serve(project, args.port)
    return 0

"""Check the offline files, or build the Windows ZIP from a clean checkout."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
LAUNCHER = ROOT / "launcher"
FOLDER = "研墨文件（含网页版）"
ENTRY = "双击打开网页版.html"
APP = "双击启动研墨.exe"


def checked_files():
    years = set(range(1980, 2028)) | set(range(12010, 12028))
    files = {p.relative_to(WEB).as_posix(): p for p in WEB.rglob("*") if p.is_file()}
    types = {".html", ".css", ".js", ".svg", ".ico", ".webp", ".png", ".jpeg", ".txt"}
    for name, p in files.items():
        if p.suffix not in types or p.is_symlink() or WEB not in p.resolve().parents:
            raise ValueError(f"Unexpected web file: {name}")
    for n in ("index.html", "核验报告.html"):
        html = files[n].read_text(encoding="utf-8")
        for target in re.findall(r'(?:href|src)="([^"]+)"', html):
            if target.startswith(("https://", "http://", "#")):
                continue
            if target.split("#")[0] not in files:
                raise ValueError(f"Broken link from {n}: {target}")
    index = files["index.html"].read_text(encoding="utf-8")
    paper_ids = set()
    for book, prefix in (("papers", "window.PAPERS="),
                         ("additions", "Object.assign(window.PAPERS,")):
        text = files[f"data/{book}.js"].read_text(encoding="utf-8")
        data, _ = json.JSONDecoder().raw_decode(text[len(prefix):])
        paper_ids.update(int(key) for key in data)
        for year, paper in data.items():
            for part in paper["sections"]:
                images = list(part.get("sheets") or [])
                images += [q["pic"] for q in part["qs"] if q.get("pic")]
                for image in images:
                    source = "library/{}/{}".format(year, image["file"])
                    if source not in files:
                        raise ValueError(f"Missing image: {source}")
    if years != paper_ids:
        raise ValueError(f"Unexpected exam IDs: {years ^ paper_ids}")
    questions = examples = 0
    for y in sorted(years):
        name = f"data/lesson-{y}.js"
        if name not in index:
            raise ValueError(f"Not included in index.html: {name}")
        lesson = files[name].read_text(encoding="utf-8")
        obj, _ = json.JSONDecoder().raw_decode(lesson[lesson.index('{"items"'):])
        questions += len(obj["items"])
        for item in obj["items"].values():
            if "models" in item:
                if len(item["models"]) != 3:
                    raise ValueError(f"Expected three examples for a prompt in {y}")
                examples += len(item["models"])
    print(f"{len(years)} exams, {questions} questions, {examples} model essays.")
    return files


def build(files):
    if os.name != "nt":
        raise SystemExit("Building the launcher needs Windows. To study, open web/index.html.")
    dotnet = Path(os.environ["WINDIR"]) / "Microsoft.NET"
    compiler = next((dotnet / f / "v4.0.30319/csc.exe" for f in ("Framework64", "Framework")
                     if (dotnet / f / "v4.0.30319/csc.exe").is_file()), None)
    if compiler is None:
        raise SystemExit("Microsoft .NET Framework 4 C# compiler was not found.")
    archive = ROOT / "dist" / "kaoyan-english.zip"
    archive.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        exe = Path(temp) / APP
        subprocess.run([str(compiler), "/nologo", "/target:winexe", "/platform:anycpu",
                        "/codepage:65001", "/optimize+", "/debug-", "/win32icon:yanmo.ico",
                        "/reference:System.Windows.Forms.dll", f"/out:{exe}", "Start.cs"],
                       cwd=LAUNCHER, check=True)
        with ZipFile(archive, "w", ZIP_DEFLATED, compresslevel=9) as z:
            z.write(exe, APP)
            z.write(LAUNCHER / ENTRY, f"{FOLDER}/{ENTRY}")
            for name, src in sorted(files.items()):
                z.write(src, f"{FOLDER}/网页资源/{name}")
    with ZipFile(archive) as z:
        if z.testzip() is not None:
            raise ValueError("ZIP integrity check failed")
    print(archive.name, hashlib.sha256(archive.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true", help="Build the distribution ZIP on Windows")
    args = parser.parse_args()
    web_files = checked_files()
    if args.build:
        build(web_files)

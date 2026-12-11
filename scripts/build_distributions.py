"""Build the Claude directory tree and the OpenAI portal ZIP from one skill."""

import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins/partoska"
SKILL = (ROOT / "skills/partoska").resolve()
OPENAI = ROOT / "packaging/openai"
DIST = ROOT / "dist"


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


def skill_files():
    # Package the tracked skill, never editor files, caches or local credentials.
    prefix = SKILL.relative_to(ROOT)
    paths = subprocess.check_output(
        ["git", "ls-files", "-z", "--", str(prefix)], cwd=ROOT
    ).decode().split("\0")
    files = {}
    for name in filter(None, paths):
        source = ROOT / name
        if source.is_symlink() or source.resolve() != source:
            raise ValueError(f"Skill file must be a regular file: {name}")
        files[source.relative_to(SKILL).as_posix()] = source.read_bytes()
    return files


def build_openai(skill, version):
    manifest = json.loads((OPENAI / "plugin.json").read_bytes())
    manifest["version"] = version
    interface = manifest["extensions"]["com.openai"]["interface"]
    files = {
        "plugin.json": json_bytes(manifest),
        "mcp.json": (OPENAI / "mcp.json").read_bytes(),
        "README.md": (OPENAI / "README.md").read_bytes(),
    }
    for key in ("logo", "composerIcon"):
        asset = Path(interface[key])
        if asset.parent != Path("assets"):
            raise ValueError(f"Expected a plugin asset for {key}")
        files[asset.as_posix()] = (PLUGIN / asset).read_bytes()
    files.update({f"skills/partoska/{name}": data for name, data in skill.items()})

    filename = f"partoska-openai-{version}.zip"
    with tempfile.TemporaryDirectory(dir=DIST) as staging:
        archive = Path(staging) / filename
        with ZipFile(archive, "w") as bundle:
            for name, data in sorted(files.items()):
                # Stable timestamps and file modes make the same release reproducible.
                entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                bundle.writestr(entry, data, compress_type=ZIP_DEFLATED)
        with ZipFile(archive) as bundle:
            if set(bundle.namelist()) != files.keys() or bundle.testzip() is not None:
                raise ValueError(f"Incomplete ZIP: {filename}")
        archive.replace(DIST / filename)
    return DIST / filename


def build_claude(skill, version):
    manifest = json.loads((PLUGIN / ".claude-plugin/plugin.json").read_bytes())
    if manifest["version"] != version:
        raise ValueError("Claude manifest and skill versions differ")
    icon = (PLUGIN / manifest["icon"]).read_bytes()
    manifest["icon"] = "./.claude-plugin/icon.png"
    files = {
        ".claude-plugin/plugin.json": json_bytes(manifest),
        ".claude-plugin/icon.png": icon,
        ".mcp.json": (PLUGIN / ".mcp.json").read_bytes(),
        "README.md": (PLUGIN / "README.md").read_bytes(),
        "LICENSE.txt": (ROOT / "LICENSE").read_bytes(),
    }
    # The Claude plugin uses the skill instructions and reference guides.
    # TypeScript presets and OpenAI agent metadata belong to the full skill.
    for name, data in skill.items():
        if name == "SKILL.md" or (name.startswith("references/") and name.endswith(".md")):
            files[f"skills/partoska/{name}"] = data

    target = DIST / "claude"
    with tempfile.TemporaryDirectory(dir=DIST) as staging:
        tree = Path(staging) / "claude"
        marketplace = tree / ".claude-plugin/marketplace.json"
        marketplace.parent.mkdir(parents=True)
        shutil.copyfile(ROOT / ".claude-plugin/marketplace.json", marketplace)
        for name, data in files.items():
            path = tree / "plugins/partoska" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        if target.exists():
            shutil.rmtree(target)
        tree.rename(target)
    return target


if __name__ == "__main__":
    skill = skill_files()
    frontmatter = skill["SKILL.md"].decode().split("\n---\n", 1)[0]
    match = re.search(r'^  version: "(\d+\.\d+\.\d+)"$', frontmatter, re.MULTILINE)
    if not match:
        raise ValueError("Missing skill metadata.version")
    DIST.mkdir(exist_ok=True)
    print(build_openai(skill, match[1]))
    print(build_claude(skill, match[1]))

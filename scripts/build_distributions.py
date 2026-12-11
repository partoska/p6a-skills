"""Build the release ZIPs and both native marketplaces from one skill."""

import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/partoska"
PACKAGING = ROOT / "packaging"
OPENAI = PACKAGING / "openai"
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


def write_zip(filename, files):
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


def read_listing_template(path, listing):
    def fill_fields(fields):
        for key, value in fields.items():
            if isinstance(value, str) and value.startswith("{{") and value.endswith("}}"):
                fields[key] = listing[value[2:-2]]
        return fields

    return json.loads(path.read_bytes(), object_hook=fill_fields)


def plugin_manifest(directory, version, listing):
    manifest = read_listing_template(directory / "plugin.json", listing)
    manifest["version"] = version
    return manifest


def write_marketplace(platform, manifest_path, files, listing):
    target = DIST / platform
    with tempfile.TemporaryDirectory(dir=DIST) as staging:
        tree = Path(staging) / platform
        marketplace = tree / manifest_path
        marketplace.parent.mkdir(parents=True)
        catalog = read_listing_template(PACKAGING / platform / "marketplace.json", listing)
        marketplace.write_bytes(json_bytes(catalog))
        for name, data in files.items():
            path = tree / "plugins/partoska" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        if target.exists():
            shutil.rmtree(target)
        tree.rename(target)
    return target


def build(skill, version):
    listing = json.loads((PACKAGING / "listing.json").read_bytes())
    assets = {
        f"assets/{name}": (PACKAGING / "assets" / name).read_bytes()
        for name in ("logo.png", "composer-icon.png")
    }
    contents = {f"skills/partoska/{name}": data for name, data in skill.items()}
    manifest = plugin_manifest(OPENAI, version, listing)
    openai = {
        **contents,
        "plugin.json": json_bytes(manifest),
        "mcp.json": (OPENAI / "mcp.json").read_bytes(),
        "README.md": (OPENAI / "README.md").read_bytes(),
    }
    for key in ("logo", "composerIcon"):
        asset = Path(manifest["extensions"]["com.openai"]["interface"][key])
        if asset.parent != Path("assets"):
            raise ValueError(f"Expected a plugin asset for {key}")
        openai[asset.as_posix()] = (PACKAGING / asset).read_bytes()
    native = {
        ".mcp.json": (PACKAGING / "mcp.json").read_bytes(),
        "LICENSE.txt": (ROOT / "LICENSE").read_bytes(),
    }
    claude_source = PACKAGING / "claude"
    # Keep shared text on either side of the full edition's navigation.
    try:
        before, tail = skill["SKILL.md"].split(b"\n<!-- full-edition -->\n")
        _, after = tail.split(b"<!-- /full-edition -->\n")
    except ValueError as exc:
        raise ValueError("Expected one marked full-edition block in SKILL.md") from exc
    claude = {
        **native,
        ".claude-plugin/plugin.json": json_bytes(plugin_manifest(claude_source, version, listing)),
        "README.md": (claude_source / "README.md").read_bytes(),
        "skills/partoska/SKILL.md": before + after,
    }
    for name, data in skill.items():
        if Path(name).parent == Path("references") and name.endswith(".md"):
            claude[f"skills/partoska/{name}"] = data
    codex = {
        **native,
        **assets,
        **contents,
        "README.md": (PACKAGING / "plugin-readme.md").read_bytes(),
        ".codex-plugin/plugin.json": json_bytes(plugin_manifest(PACKAGING / "codex", version, listing)),
    }
    print(write_marketplace("claude", ".claude-plugin/marketplace.json", claude, listing))
    print(write_marketplace("codex", ".agents/plugins/marketplace.json", codex, listing))
    print(write_zip(f"partoska-openai-{version}.zip", openai))
    print(write_zip(f"partoska_skill_v{version}.zip", skill))
    print(write_zip(f"partoska_plugin_v{version}.zip", {**claude, **codex}))


if __name__ == "__main__":
    skill = skill_files()
    frontmatter = skill["SKILL.md"].decode().split("\n---\n", 1)[0]
    match = re.search(r'^  version: "(\d+\.\d+\.\d+)"$', frontmatter, re.MULTILINE)
    if not match:
        raise ValueError("Missing skill metadata.version")
    DIST.mkdir(exist_ok=True)
    build(skill, match[1])

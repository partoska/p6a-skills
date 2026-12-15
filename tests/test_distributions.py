import json
import re
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

from scripts import build_distributions as distributions


class SharedSkillTest(unittest.TestCase):
    def test_full_skill_routes_to_bundled_shader_sources(self):
        skill = distributions.skill_files()

        def linked_paths(document):
            targets = re.findall(r"\[[^\]\n]+\]\(([^ )]+)\)", skill[document].decode())
            return {(Path(document).parent / target).as_posix() for target in targets}

        authoring = "advanced/shader-api.md"
        self.assertIn(authoring, linked_paths("SKILL.md"))
        sources = {
            "advanced/shader-v1.d.ts",
            "advanced/looks/instax.ts",
            "advanced/looks/disposable.ts",
            "advanced/looks/lomo.ts",
            "advanced/looks/dashcam.ts",
        }
        self.assertLessEqual(sources, skill.keys())
        self.assertLessEqual(sources, linked_paths(authoring))

    def test_new_guides_reach_the_intended_editions(self):
        skill = {
            "SKILL.md": (
                b"Intro\n\n<!-- full-edition -->\nAdvanced pointer\n"
                b"<!-- /full-edition -->\n\nShared ending\n"
            ),
            "references/new-guide.md": b"Shared instructions",
            "advanced/new-guide.md": b"File handling",
            "advanced/looks/new.ts": b"// Example preset",
        }
        with tempfile.TemporaryDirectory() as tmp, patch.object(distributions, "DIST", Path(tmp)):
            distributions.build(skill, "1.2.3")
            dist = Path(tmp)
            expected_skills = {
                "claude": {
                    "SKILL.md": b"Intro\n\nShared ending\n",
                    "references/new-guide.md": skill["references/new-guide.md"],
                },
                "codex": skill,
            }
            for platform, expected in expected_skills.items():
                directory = dist / platform / "plugins/partoska/skills/partoska"
                with self.subTest(platform=platform):
                    files = {
                        path.relative_to(directory).as_posix(): path.read_bytes()
                        for path in directory.rglob("*") if path.is_file()
                    }
                    self.assertEqual(files, expected)

            for filename, prefix in (
                ("partoska_skill_v1.2.3.zip", ""),
                ("partoska_plugin_v1.2.3.zip", "skills/partoska/"),
                ("partoska-openai-1.2.3.zip", "skills/partoska/"),
            ):
                with self.subTest(filename=filename), ZipFile(dist / filename) as archive:
                    files = {
                        name[len(prefix):]: archive.read(name)
                        for name in archive.namelist() if name.startswith(prefix)
                    }
                    self.assertEqual(files, skill)


class ListingTest(unittest.TestCase):
    def test_short_description_fits_openai_subtitle_limit(self):
        listing = json.loads((distributions.PACKAGING / "listing.json").read_bytes())
        self.assertLessEqual(len(listing["shortDescription"]), 30)

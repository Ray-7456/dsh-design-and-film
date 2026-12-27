"""Build one folder per skill, without development or private files."""
from pathlib import Path
import hashlib
import zipfile

root = Path(__file__).resolve().parents[1]
output = root / "dist"
output.mkdir(exist_ok=True)
for name in ("frontend-design-lab-dsh", "agent-launch-film-dsh"):
    source = root / "skills" / name
    target = output / (name + ".zip")
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for item in sorted(source.rglob("*")):
            if not item.is_file() or item.is_symlink():
                continue
            rel = item.relative_to(source)
            if any(part.startswith(".") or part in {"node_modules", "__pycache__", "film", "proof"} for part in rel.parts):
                continue
            if item.name != "LICENSE" and item.suffix not in {".py", ".json", ".jsx", ".cjs", ".md", ".csv"}:
                raise ValueError(rel)
            z.write(item, (Path(name) / rel).as_posix())
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None and name + "/SKILL.md" in z.namelist()
        print(target.name, len(z.namelist()), hashlib.sha256(target.read_bytes()).hexdigest())

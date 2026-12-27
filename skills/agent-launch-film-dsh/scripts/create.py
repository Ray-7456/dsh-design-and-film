"""Copy the self-contained Remotion starter to a new project directory."""
import argparse
import shutil
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    dest = args.destination.expanduser().resolve()
    root = Path(__file__).resolve().parents[1]
    if dest.exists() or dest.is_relative_to(root):
        parser.error("Choose a new directory outside the skill folder.")
    shutil.copytree(
        root / "assets" / "starter",
        dest,
        ignore=shutil.ignore_patterns(
            "node_modules", "proof", "film", ".cache", ".check"
        ),
    )
    (dest / "public").mkdir(exist_ok=True)
    print(
        f"Created {dest}. Run npm ci, then npm run check or npm start in this folder."
    )


if __name__ == "__main__":
    main()

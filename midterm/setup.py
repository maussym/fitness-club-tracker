"""Run from a terminal with Python 3 and MongoDB Database Tools."""
import argparse
from pathlib import Path
import shutil
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=27017)
parser.add_argument("--db", default="fitness_midterm")
args = parser.parse_args()
if not args.db.startswith("fitness_") or not args.db.replace("_","").isalnum():
    parser.error("Choose a new local database name starting with fitness_")
for tool in ["mongosh", "mongoimport"]:
    if not shutil.which(tool):
        raise SystemExit("Add " + tool + " to PATH and reopen your terminal.")

root = Path(__file__).resolve().parent
uri = f"mongodb://127.0.0.1:{args.port}/{args.db}"
shell = ["mongosh", uri, "--quiet", "--file"]
subprocess.run(shell + ["scripts/schema.js"], cwd=root, check=True)
for name in ["trainers", "plans", "members", "workouts", "dailyActivity"]:
    subprocess.run(["mongoimport", "--uri", uri, "--collection", name,
                    "--file", f"data/{name}.json", "--stopOnError"], cwd=root, check=True)
subprocess.run(shell + ["scripts/check.js"], cwd=root, check=True)

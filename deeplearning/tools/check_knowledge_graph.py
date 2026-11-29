#!/usr/bin/env python3
"""Validate deeplearning/knowledge/concepts.json:
1. Required fields and valid module IDs / epistemic classes.
2. All prerequisite and related IDs exist.
3. Prerequisite graph is a strict DAG (zero cycles).
4. All referenced tutorial markdown sections exist under deeplearning/src/.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONCEPTS_PATH = ROOT / "knowledge" / "concepts.json"
SRC_DIR = ROOT / "src"
VALID_EPISTEMIC = {"theorem", "empirical", "engineering", "hypothesis"}


def main() -> int:
    data = json.loads(CONCEPTS_PATH.read_text(encoding="utf-8"))
    modules = {m["id"] for m in data["modules"]}
    concepts = data["concepts"]
    by_id = {}
    errors: list[str] = []

    for c in concepts:
        cid = c["id"]
        if cid in by_id:
            errors.append(f"duplicate concept id: {cid}")
        by_id[cid] = c
        if c["module"] not in modules:
            errors.append(f"{cid}: unknown module {c['module']}")
        if c.get("epistemic_class") not in VALID_EPISTEMIC:
            errors.append(f"{cid}: invalid epistemic_class {c.get('epistemic_class')}")
        if not c.get("sources"):
            errors.append(f"{cid}: empty sources")
        for sec in c.get("sections", []):
            if not (SRC_DIR / sec).exists():
                errors.append(f"{cid}: missing section file src/{sec}")

    for cid, c in by_id.items():
        for pre in c.get("prerequisites", []):
            if pre not in by_id:
                errors.append(f"{cid}: missing prerequisite {pre}")
        for rel in c.get("related", []):
            if rel not in by_id:
                errors.append(f"{cid}: missing related concept {rel}")

    # Cycle detection (Kahn / DFS)
    state: dict[str, int] = {}  # 0=unvisited, 1=visiting, 2=done

    def dfs(node: str, trail: list[str]) -> None:
        state[node] = 1
        for pre in by_id[node].get("prerequisites", []):
            if pre not in by_id:
                continue
            st = state.get(pre, 0)
            if st == 1:
                errors.append(f"cycle detected: {' -> '.join(trail + [pre])}")
            elif st == 0:
                dfs(pre, trail + [pre])
        state[node] = 2

    for cid in by_id:
        if state.get(cid, 0) == 0:
            dfs(cid, [cid])

    if errors:
        print("KNOWLEDGE GRAPH CHECK FAILED:", file=sys.stderr)
        for e in errors:
            print("  -", e, file=sys.stderr)
        return 1

    print(
        f"knowledge graph ok: {len(modules)} modules, {len(concepts)} concepts, "
        f"DAG verified, all section links valid"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

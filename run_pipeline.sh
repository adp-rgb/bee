#!/usr/bin/env bash
# Read-only, offline validation. No API keys, dependencies, model calls, generation, git write or deployment.
set -euo pipefail
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
python3 validate_bank.py
python3 -m unittest -v test_bank.py
python3 tests/test_integrity.py
python3 tests/test_content_quality.py
python3 tests/verify_v281_baseline.py
python3 tests/test_v281_integrity.py
python3 tests/test_responsive_contract.py
python3 tests/test_v290_integrity.py
python3 tests/test_v300_integrity.py
echo "Reviewed bank validated locally. No files committed, pushed, or deployed."

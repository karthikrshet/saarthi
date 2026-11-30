#!/usr/bin/env python3
"""Launch the Saarthi dashboard from a repo checkout without installing anything:

python saarthi_dashboard.py --project /path/to/your/project
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "src" / "llm"))

from saarthi_llm.dashboard import main  # noqa: E402

if __name__ == "__main__":
    sys.exit(main())

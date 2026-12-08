#!/usr/bin/env bash
#
# Empty on purpose (1.8.3): see scripts/removed-files.txt.
#
# Up to 1.8.1 this script signed an update manifest for a release. 1.8.2
# removed update signing: CHECK FOR UPDATES reads GobboNet's own GitHub
# releases and checks each download against the SHA-256 GitHub lists
# (docs/UPDATES.md). This stand-in replaces an old copy a ZIP could not delete,
# and does nothing but say so.

echo "make-update-manifest.sh was removed in 1.8.2: releases need no signed manifest." >&2
echo "CHECK FOR UPDATES reads GobboNet's GitHub releases directly; see docs/UPDATES.md." >&2
exit 1

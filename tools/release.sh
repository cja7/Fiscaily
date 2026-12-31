#!/usr/bin/env bash
# Package the checked-out release only after GitHub holds the identical commit.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [[ -n "$(git status --porcelain)" ]]; then
  echo 'Commit your reviewed changes before packaging.' >&2
  exit 1
fi
case "$(git remote get-url --push origin)" in
  https://github.com/cja7/Fiscaily|https://github.com/cja7/Fiscaily.git|git@github.com:cja7/Fiscaily.git) ;;
  *) echo 'Expected the cja7/Fiscaily GitHub origin.' >&2; exit 1;;
esac
test "$(git branch --show-current)" = main
npm test
rev=$(git rev-parse HEAD)
git push origin "$rev:refs/heads/main"
test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$rev"
archive="${TMPDIR:-/tmp}/Fiscaily-$rev.zip"
git archive --format=zip --output="$archive" "$rev:public"
echo "Cloudflare Pages upload ready at $archive"

#!/usr/bin/env bash
set -eu

# TLA-ts uses Node. Bundle the app's @/ JSON imports and give the checker
# measurements from the real Bun CLI instead of asking it to model file I/O.
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
mkdir "$dir/bench" "$dir/lib"
bun build lib/electives.ts --target=node --outfile="$dir/lib/electives.ts"
cp bench/{reference-impl,search.tla,filter.tla,encoding.tla}.ts "$dir/bench/"
bun -e 'import {measureEncoding} from "./bench/encoder.ts";
  console.log(`export function measureEncoding() { return ${JSON.stringify(measureEncoding())}; }`)' > "$dir/bench/encoder.ts"

result=0
for file in bench/{browse,command,palette,highlight,calibration,lint}.tla.ts "$dir"/bench/{encoding,filter,search}.tla.ts; do
  status=0
  npx --yes tla@0.0.22 "$file" -noTE "$@" || status=$?
  echo "${file##*/}: exit $status"
  if (( status != 0 )); then result=$status; fi
done
exit "$result"

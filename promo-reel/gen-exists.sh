#!/bin/bash
# Writes src/exists.ts listing frame folders whose capture job finished (so scenes can fall back gracefully).
cd "$(dirname "$0")"
CAP="${CAP:-$(pwd)/capture/out}"  # folder where capture/*.cjs wrote frames/, stills/, jobs.log
echo "export const existsSync: Record<string, boolean> = {" > src/exists.ts
for n in $(cat $CAP/jobs.log $CAP/done.log 2>/dev/null | grep " ok" | awk '{print $1}' | sort -u); do
  [ -d public/frames/$n ] && echo "  '$n': true," >> src/exists.ts
done
[ -f public/frames/intro_v/0149.jpg ] && echo "  'intro_v': true," >> src/exists.ts
echo "};" >> src/exists.ts

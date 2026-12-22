set -eu
R="${1:?Pass the booking repository root}"
"$R/node_modules/.bin/esbuild" --bundle --format=esm --platform=browser --minify --outfile=engine.mjs --resolve-extensions=.ts,.tsx,.js,.jsx <<END
export {findGroupedSlots} from "$R/src/engine/capacity.ts";
export {partitionSlotsForHuman} from "$R/src/engine/deposits.ts";
export {SALON_SLOTS} from "$R/src/constants/index";
export {DAY_CAPACITY} from "$R/src/engine/utilisation.ts";
END

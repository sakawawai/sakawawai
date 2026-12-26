#!/bin/sh
# usage: deploy-prep.sh <site_dir> <thanks_slug> <pro_code>
set -e
D="$1"; SLUG="$2"; CODE="$3"
[ -d "$D/thanks" ] && mv "$D/thanks" "$D/thanks-$SLUG"
sed -i "s/__THANKS_SLUG__/$SLUG/g" "$D/index.html" "$D/app/index.html" "$D/robots.txt"
sed -i "s/FTK-CODE-PLACEHOLDER/$CODE/g" "$D/thanks-$SLUG/index.html"
echo "prepared: $D/thanks-$SLUG"

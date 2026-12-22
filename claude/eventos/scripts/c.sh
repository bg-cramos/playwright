#!/bin/bash
# uso: c.sh <spec>  (corre un script contra el navegador persistente)
cd /d/GIT/Playwright/claude; EMAIL_REPORT=off npx playwright test -c eventos/scripts/pw.config.ts "$@" 2>&1 | sed 's/\x1b\[[0-9;]*[mAK]//g' | grep -vE '^$|Popup' | cut -c1-${W:-2500} | head -c ${N:-14000}

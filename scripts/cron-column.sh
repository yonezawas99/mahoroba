#!/usr/bin/env bash
# まほろば: コラムを週 1 本書いて公開する（crontab から呼ぶ）。中身は scripts/column-weekly.md
# モデルは必ず Opus（--model opus）
set -u
cd /opt/app/mahoroba || exit 1
mkdir -p tmp/columns/logs
exec 9>tmp/columns/.weekly.lock
flock -n 9 || exit 0
export PATH="/root/.local/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
LOG="tmp/columns/logs/weekly-$(date +%Y%m%d-%H%M).log"
timeout 3h claude -p --model opus \
  --permission-mode acceptEdits \
  --allowedTools "Bash Read Write Edit Glob Grep WebSearch WebFetch" \
  "$(cat scripts/column-weekly.md)" >> "$LOG" 2>&1
find tmp/columns/logs -name 'weekly-*.log' -mtime +120 -delete

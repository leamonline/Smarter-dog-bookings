#!/usr/bin/env python3
"""Decide whether the scheduled production backup is healthy (AE-07, #986).

Read-only. `evaluate` is pure so it can be tested; `main` fetches run and
artifact metadata from the GitHub REST API and prints one problem per line.
Exit 0 = healthy, 1 = problems found, 2 = could not check. It never reads or
downloads artifact contents."""
import json
import os
import sys
import urllib.request
from datetime import datetime, timezone

WORKFLOW = 'database-backup.yml'
KINDS = ('database-backup-', 'storage-backup-')
MIN_SIZE_RATIO = 0.5


def _t(value):
    return datetime.fromisoformat(value.replace('Z', '+00:00'))


def _successful(runs):
    return sorted((r for r in runs if r.get('event') == 'schedule'
                   and r.get('status') == 'completed' and r.get('conclusion') == 'success'),
                  key=lambda r: r['created_at'], reverse=True)


def evaluate(runs, artifacts_by_run, now, max_age_hours):
    """runs: workflow run dicts; artifacts_by_run: {run_id: [artifact dicts]}."""
    scheduled = sorted((r for r in runs if r.get('event') == 'schedule'),
                       key=lambda r: r['created_at'], reverse=True)
    if not scheduled:
        return ['No scheduled backup run found at all.']
    problems = []
    finished = [r for r in scheduled if r.get('status') == 'completed']
    if not finished:
        return ['Scheduled backup runs exist but none has finished.']
    latest = finished[0]
    outcome = latest.get('conclusion')
    if outcome == 'skipped':
        problems.append(f"Latest scheduled run {latest['id']} was skipped (is DATABASE_BACKUP_ENABLED still true?).")
    elif outcome != 'success':
        problems.append(f"Latest scheduled run {latest['id']} ended '{outcome}'.")
    good = _successful(finished)
    if not good:
        problems.append('No successful scheduled backup run in the retrieved history.')
        return problems
    newest = good[0]
    age = (now - _t(newest['created_at'])).total_seconds() / 3600
    if age > max_age_hours:
        problems.append(f"Newest successful scheduled backup is {age:.0f} hours old (limit {max_age_hours:g}).")
    previous = good[1] if len(good) > 1 else None
    for kind in KINDS:
        current = _pick(artifacts_by_run.get(newest['id'], []), kind)
        if current is None:
            problems.append(f"Run {newest['id']} has no {kind.rstrip('-')} artifact.")
            continue
        if current.get('expired'):
            problems.append(f"The {kind.rstrip('-')} artifact of run {newest['id']} has expired.")
        if current['size_in_bytes'] <= 0:
            problems.append(f"The {kind.rstrip('-')} artifact of run {newest['id']} is empty.")
            continue
        before = _pick(artifacts_by_run.get(previous['id'], []), kind) if previous else None
        if before and before['size_in_bytes'] and current['size_in_bytes'] < MIN_SIZE_RATIO * before['size_in_bytes']:
            problems.append(f"The {kind.rstrip('-')} artifact shrank from {before['size_in_bytes']} to {current['size_in_bytes']} bytes.")
    return problems


def _pick(artifacts, prefix):
    return next((a for a in artifacts if a['name'].startswith(prefix)), None)


def _get(path):
    request = urllib.request.Request('https://api.github.com/' + path, headers={
        'Authorization': 'Bearer ' + os.environ['GITHUB_TOKEN'],
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def main():
    repo = os.environ['GITHUB_REPOSITORY']
    max_age = float(os.environ.get('BACKUP_MAX_AGE_HOURS', '36'))
    try:
        runs = _get(f'repos/{repo}/actions/workflows/{WORKFLOW}/runs?event=schedule&per_page=10')['workflow_runs']
        arts = {r['id']: _get(f"repos/{repo}/actions/runs/{r['id']}/artifacts")['artifacts']
                for r in _successful(runs)[:2]}
    except Exception as error:  # a check we could not make must not look healthy
        print(f'Could not check backups: {error}')
        return 2
    problems = evaluate(runs, arts, datetime.now(timezone.utc), max_age)
    for problem in problems:
        print(problem)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())

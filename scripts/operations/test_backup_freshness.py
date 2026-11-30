import importlib.util
from datetime import datetime, timezone
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('backup_freshness', Path(__file__).with_name('backup_freshness.py'))
fresh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fresh)

NOW = datetime(2026, 11, 30, 9, 0, tzinfo=timezone.utc)


def run(i, day, conclusion='success', event='schedule', status='completed'):
    return {'id': i, 'event': event, 'status': status, 'conclusion': conclusion,
            'created_at': f'2026-11-{day:02d}T03:30:00Z'}


def arts(db=3_500_000, st=13_500_000, expired=False):
    return [{'name': 'database-backup-x', 'size_in_bytes': db, 'expired': expired},
            {'name': 'storage-backup-x', 'size_in_bytes': st, 'expired': expired}]


class BackupFreshnessTests(unittest.TestCase):
    def check(self, runs, artifacts, limit=192):
        return fresh.evaluate(runs, artifacts, NOW, limit)

    def test_healthy(self):
        self.assertEqual(self.check([run(2, 29), run(1, 22)], {2: arts(), 1: arts()}), [])

    def test_no_runs_is_missing(self):
        self.assertIn('No scheduled', self.check([run(1, 29, event='workflow_dispatch')], {})[0])

    def test_skipped(self):
        problems = self.check([run(2, 29, 'skipped'), run(1, 22)], {1: arts()})
        self.assertTrue(any('skipped' in p for p in problems))

    def test_failed_latest(self):
        problems = self.check([run(2, 29, 'failure'), run(1, 22)], {1: arts()})
        self.assertTrue(any("'failure'" in p for p in problems))

    def test_stale_success(self):
        self.assertTrue(any('hours old' in p for p in self.check([run(1, 29)], {1: arts()}, limit=6)))

    def test_missing_storage_artifact(self):
        problems = self.check([run(1, 29)], {1: arts()[:1]})
        self.assertTrue(any('storage-backup' in p for p in problems))

    def test_expired_artifact(self):
        self.assertTrue(any('expired' in p for p in self.check([run(1, 29)], {1: arts(expired=True)})))

    def test_shrunk_artifact(self):
        problems = self.check([run(2, 29), run(1, 22)], {2: arts(db=1_000_000), 1: arts()})
        self.assertTrue(any('shrank' in p for p in problems))

    def test_unfinished_runs_only(self):
        self.assertTrue(self.check([run(1, 29, None, status='in_progress')], {}))


if __name__ == '__main__':
    unittest.main()

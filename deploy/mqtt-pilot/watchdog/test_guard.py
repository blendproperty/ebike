import ssl
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch, call

import guard


class Tests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        for key, value in [('STATE', Path(tmp.name)), ('docker', unittest.mock.DEFAULT),
                           ('probe', unittest.mock.DEFAULT), ('time', unittest.mock.DEFAULT)]:
            context = patch.object(guard, key, value)
            setattr(self, key, context.start())
            self.addCleanup(context.stop)
        self.time.monotonic.return_value = 100

    def check(self):
        guard.check(1883, 'test', True)

    def test_healthy(self):
        self.check()
        self.docker.assert_not_called()

    def test_stopped(self):
        self.docker.return_value = 'exited'
        self.probe.side_effect = [ConnectionRefusedError(), None]
        self.check()
        self.docker.assert_called_with('start', 'test')

    def test_running_and_cooldown(self):
        self.docker.return_value = 'running'
        self.probe.side_effect = TimeoutError()
        for error in (TimeoutError, TimeoutError, RuntimeError):
            with self.assertRaises(error):
                self.check()
        self.assertEqual(self.docker.call_args_list.count(call('restart', 'test')), 1)

    def test_recovered_before_restart(self):
        self.docker.return_value = 'running'
        self.probe.side_effect = [TimeoutError(), TimeoutError(), None]
        with self.assertRaises(TimeoutError):
            self.check()
        self.check()
        self.assertEqual(self.docker.call_count, 2)

    def test_policy_or_cert(self):
        for error in (ValueError, ssl.SSLCertVerificationError):
            self.probe.side_effect = error()
            with self.assertRaises(error):
                self.check()
        self.docker.assert_not_called()

    def test_remote_never_recovers(self):
        self.probe.side_effect = TimeoutError()
        self.assertEqual(guard.main(False), 1)
        self.docker.assert_not_called()
        self.assertEqual(self.probe.call_count, 2)


if __name__ == '__main__':
    unittest.main()

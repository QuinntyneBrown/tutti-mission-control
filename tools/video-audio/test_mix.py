"""Offline review of film cuts and the exact-length playback master."""
import unittest
from unittest.mock import patch
import numpy as np
import mix


class Soundtrack(unittest.TestCase):
    def test_spot(self):
        script = dict(number='01', takes=[dict(name='mock', part=p) for p in (0, 0, 0, 1, 1, 2)])
        with patch.object(mix, 'voice', return_value=np.ones(mix.rate)):
            spoken, bars, frames, close = mix.arrange(script, mix.Path('.'))
        self.assertEqual(1800, frames)
        self.assertEqual((26, 28), (round(close / 30 / mix.bar), bars))
        self.assertEqual([0, 257, 579, 900, 1157, 1543], [step['f'] for step, _ in spoken])
        self.assertEqual([(0, 16), (28, 12)], mix.arrangement(1, bars))

    def test_score_boundaries(self):
        for part in range(2, 10):
            for length in range(40, 80, 2):
                arrangement = mix.arrangement(part, length)
                self.assertEqual((32, 8), arrangement[-1])
                self.assertEqual(length, sum(count for _, count in arrangement))
                self.assertTrue(all(0 <= pos < pos + count <= 40 for pos, count in arrangement))

    def test_overlap_is_an_error(self):
        film = dict(number='01', takes=[dict(name='mock', part=0)] * 2)
        with patch.object(mix, 'voice', return_value=np.zeros(10 * mix.rate)):
            with self.assertRaisesRegex(ValueError, 'overlap'):
                mix.arrange(film, mix.Path('.'))

    def test_peak_limiter_preserves_channel_balance(self):
        tone = np.zeros((36001, 2), dtype='f')
        tone[5000::5000] = [1.3, -2.6]
        out = mix.limit(tone)
        self.assertEqual(out.shape, tone.shape)
        self.assertLess(np.max(np.abs(out)), mix.gain(-2.0))
        np.testing.assert_allclose(out[:, 0], -.5 * out[:, 1])


if __name__ == '__main__':
    unittest.main()

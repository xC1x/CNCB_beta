"""Forecast tests using synthetic observations only."""

import datetime as dt
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "cncb_forecast", Path(__file__).parent / "custom_components" / "einkauf_alpha" / "forecast.py"
)
forecast = importlib.util.module_from_spec(spec)
spec.loader.exec_module(forecast)
purchase_prediction = forecast.purchase_prediction

TUESDAY = dt.date(2026, 1, 6)


def dates(offsets):
    return [(TUESDAY + dt.timedelta(days=i)).isoformat() for i in offsets]


class ForecastTests(unittest.TestCase):
    def test_not_enough_distinct_valid_days(self):
        observations = dates([0, 7, 14, 21, 21]) + [None, "bad", "20260101"]
        self.assertEqual(purchase_prediction(observations),
                         {"purchase_days": 4, "mean_interval_days": 7.0,
                          "next_purchase_day": None})

    def test_every_second_and_fourth_tuesday(self):
        for period in (14, 28):
            with self.subTest(period=period):
                days = dates(range(0, period * 7, period))
                self.assertEqual(purchase_prediction(days)["next_purchase_day"],
                                 dates([period * 7])[0])

    def test_fixed_cadence_keeps_its_phase_after_off_day(self):
        # A Wednesday purchase doesn't shift the next recurring Tuesday.
        days = dates([0, 14, 28, 42, 56, 70, 71])
        result = purchase_prediction(days)
        self.assertEqual(result["next_purchase_day"], dates([84])[0])
        self.assertEqual(result["mean_interval_days"], 11.8)

    def test_two_weekdays_predict_the_actual_next_slot_instead_of_median(self):
        # Frequently Tuesdays and Fridays, including end of month and year.
        days = dates([week * 7 + shift for week in range(6) for shift in (0, 3)])
        self.assertEqual(purchase_prediction(days)["next_purchase_day"], dates([42])[0])
        self.assertEqual(purchase_prediction(days[:-1])["next_purchase_day"], dates([38])[0])

    def test_two_weekdays_with_missing_visit(self):
        offsets = [week * 7 + shift for week in range(7) for shift in (0, 3)]
        offsets.remove(17)
        self.assertEqual(purchase_prediction(dates(offsets))["next_purchase_day"],
                         dates([49])[0])

    def test_rare_two_weekday_coincidence_is_not_treated_as_weekly(self):
        days = dates([week * 14 + shift for week in range(5) for shift in (0, 3)])
        self.assertEqual(purchase_prediction(days)["next_purchase_day"], dates([62])[0])

    def test_median_resists_a_missed_week_and_is_bounded_to_25_days(self):
        outlier = dates([0, 7, 14, 21, 56])
        self.assertEqual(purchase_prediction(outlier),
                         {"purchase_days": 5, "mean_interval_days": 14.0,
                          "next_purchase_day": dates([63])[0]})
        days = list(reversed(dates([0, 1, *range(7, 7 * 32, 7), 7])))
        self.assertEqual(purchase_prediction(days),
                         {"purchase_days": 25, "mean_interval_days": 7.0,
                          "next_purchase_day": dates([7 * 32])[0]})

    def test_calendar_bound_does_not_break_panel(self):
        self.assertIsNone(purchase_prediction([
            dt.date.max - dt.timedelta(days=i) for i in range(5)
        ])["next_purchase_day"])


if __name__ == "__main__":
    unittest.main()

"""Conservative article demand estimates using only observed, distinct purchase days."""

from collections import Counter
from datetime import date
from statistics import median

HISTORY_LIMIT = 25
MIN_PURCHASE_DAYS = 5


def _observed_dates(days):
    observed = set()
    for value in days:
        if type(value) is date:
            observed.add(value)
        elif isinstance(value, str):
            try:
                parsed = date.fromisoformat(value)
            except ValueError:
                continue
            if parsed.isoformat() == value:
                observed.add(parsed)
    return sorted(observed)[-HISTORY_LIMIT:]


def _week(day):
    """Monday-based week number. Ordinal 1 was a Monday."""
    return (day.toordinal() - 1) // 7


def _weekly_pair(observed):
    if len(observed) < 8:
        return None
    weekday_counts = Counter(day.weekday() for day in observed)
    common = weekday_counts.most_common(2)
    if len(common) != 2 or common[1][1] < 4:
        return None
    if sum(count for _, count in common) * 10 < len(observed) * 9:
        return None
    weekdays = {weekday for weekday, _ in common}
    weeks = {
        weekday: {_week(day) for day in observed if day.weekday() == weekday}
        for weekday in weekdays
    }
    complete = set.intersection(*weeks.values())
    if len(complete) < 4:
        return None
    # Ignore the potentially unfinished periods at the data window's ends,
    # but not missing weeks in between, and require recent evidence.
    earliest, latest = min(complete), max(complete)
    if len(complete) * 4 < (latest - earliest + 1) * 3:
        return None
    if any(max(visits) < _week(observed[-1]) - 1 for visits in weeks.values()):
        return None
    if any(len(visits) * 4 < (max(visits) - min(visits) + 1) * 3
           for visits in weeks.values()):
        return None
    return next(step for step in range(1, 8)
                if (observed[-1].weekday() + step) % 7 in weekdays)


def _fixed_weekday(observed):
    weekday, count = Counter(day.weekday() for day in observed).most_common(1)[0]
    if count < MIN_PURCHASE_DAYS or count * 5 < len(observed) * 4:
        return None
    on_weekday = [day.toordinal() for day in observed if day.weekday() == weekday]
    # Require at least 75% exact observed intervals. Gaps that are multiples
    # of the cadence can be missed purchases, but do not count as evidence.
    intervals = [b - a for a, b in zip(on_weekday, on_weekday[1:])]
    for period in (7, 14, 21, 28):
        exact = intervals.count(period)
        if exact < 3 or exact * 4 < len(intervals) * 3:
            continue
        residues = Counter(day % period for day in on_weekday)
        phase, support = residues.most_common(1)[0]
        if support * 5 < len(on_weekday) * 4:
            continue
        newest = observed[-1].toordinal()
        phase_latest = max(day for day in on_weekday if day % period == phase)
        if newest - phase_latest < period:
            return (phase - newest) % period or period
    return None


def purchase_prediction(days):
    """Return a descriptive average and next date, not a replenishment command.

    The next date is anchored to the last observed purchase, not silently
    advanced when overdue. Display it as an estimate; five observations are a
    minimum for the median, not a guarantee of prediction accuracy.
    """
    observed = _observed_dates(days)
    gaps = [(b - a).days for a, b in zip(observed, observed[1:])]
    mean = round(sum(gaps) / len(gaps), 1) if gaps else None
    next_day = None
    if len(observed) >= MIN_PURCHASE_DAYS:
        days_to_next = (_weekly_pair(observed) or _fixed_weekday(observed)
                        or int(median(gaps) + 0.5))
        next_ordinal = observed[-1].toordinal() + days_to_next
        if next_ordinal <= date.max.toordinal():
            next_day = date.fromordinal(next_ordinal).isoformat()
    return {"purchase_days": len(observed), "mean_interval_days": mean,
            "next_purchase_day": next_day}

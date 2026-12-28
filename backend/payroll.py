"""Deterministic monthly attendance calculation."""
from calendar import monthrange
from decimal import Decimal, ROUND_HALF_UP

UNITS = {"present": Decimal("1"), "half_day": Decimal("0.5"),
         "paid_leave": Decimal("1"), "absent": Decimal("0")}


def calculate_payroll(monthly_salary: Decimal, year: int, month: int,
                      attendance: dict[int, str], advance: Decimal) -> dict:
    days = monthrange(year, month)[1]
    if monthly_salary < 0 or advance < 0:
        raise ValueError("Salary and advance must be nonnegative")
    if any(day < 1 or day > days or status not in UNITS
           for day, status in attendance.items()):
        raise ValueError("Invalid attendance")
    units = sum((UNITS[status] for status in attendance.values()), Decimal(0))
    gross = (monthly_salary * units / days).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return {"days_in_month": days, "paid_units": units, "gross": gross,
            "advance": advance, "net": gross - advance,
            "unrecorded_days": days - len(attendance)}

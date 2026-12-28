"""KadaiOS local synthetic cafe API."""
import json
from pathlib import Path
from decimal import Decimal
from fastapi import FastAPI
from payroll import calculate_payroll

app = FastAPI(title="KadaiOS")
ROOT = Path(__file__).resolve().parents[1]
CAFE = json.loads((ROOT / "data/fixtures/kora_brew_bar.json").read_text(encoding="utf-8"))


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/cafe")
def cafe():
    return CAFE


@app.get("/api/payroll/{name}")
def payroll(name: str):
    from fastapi import HTTPException
    employee = next((e for e in CAFE["employees"] if e["name"].lower() == name.lower()), None)
    if employee is None:
        raise HTTPException(404, "Employee not found")
    attendance = {day: "present" for day in range(1, 32)}
    for day in range(1, employee.get("absences", 0) + 1):
        attendance[day] = "absent"
    for day in range(10, 10 + employee.get("half_days", 0)):
        attendance[day] = "half_day"
    for day in range(15, 15 + employee.get("paid_leave", 0)):
        attendance[day] = "paid_leave"
    return calculate_payroll(Decimal(employee["monthly_salary_inr"]), 2026, 12,
                             attendance, Decimal(employee.get("advance", 0)))


@app.get("/api/ask")
def ask(question: str):
    query = question.lower()
    employee = next((e for e in CAFE["employees"] if e["name"].lower() in query), None)
    if employee:
        result = payroll(employee["name"])
        return {"reply": f'{employee["name"]}: net salary ₹{result["net"]}.', "calculation": result}
    if any(word in query for word in ("stock", "reorder", "inventory", "beans", "milk")):
        return {"reply": "Current stock: " + ", ".join(
            f'{i["name"]} {i["current_qty"]} {i["unit"]}' for i in CAFE["ingredients"]),
            "calculation": None}
    return {"reply": "Ask about stock or an employee such as Ravi.", "calculation": None}

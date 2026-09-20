"""
Rule-based priority scoring — this is your MVP "AI".
No ML model needed for a prototype: a transparent weighted formula
is easier to demo, easier to explain to judges, and easy to swap
for a trained model later without touching the rest of the app.
"""

EMERGENCY_WEIGHTS = {
    "medical": 40,
    "trapped": 35,
    "fire": 35,
    "landslide": 30,
    "flood": 25,
    "other": 15,
}


def calculate_priority(emergency_type: str, people_count: int,
                        medical_required: bool, battery_level: int,
                        injured: bool, trapped: bool, vulnerable: bool) -> tuple[int, str]:
    score = EMERGENCY_WEIGHTS.get(emergency_type.lower(), 15)
    score += min(people_count * 5, 30)          # more people -> higher, capped
    if medical_required:
        score += 20
    if injured:
        score += 20
    if trapped:
        score += 25
    if vulnerable:
        score += 15
    if battery_level <= 15:                      # device may go offline soon
        score += 10
    score = min(score, 100)

    if score >= 80:
        label = "CRITICAL"
    elif score >= 50:
        label = "HIGH"
    elif score >= 25:
        label = "MODERATE"
    else:
        label = "LOW"
    return score, label

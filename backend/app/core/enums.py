import enum


class MatchResult(str, enum.Enum):
    WIN = "WIN"
    LOSS = "LOSS"
    DRAW = "DRAW"


class ReviewStatus(str, enum.Enum):
    NOT_REVIEWED = "NOT_REVIEWED"
    PARTIALLY_REVIEWED = "PARTIALLY_REVIEWED"
    FULLY_REVIEWED = "FULLY_REVIEWED"


class DeathCategory(str, enum.Enum):
    BAD_MECHANICS = "BAD_MECHANICS"
    BAD_POSITIONING = "BAD_POSITIONING"
    LACK_OF_INFORMATION = "LACK_OF_INFORMATION"
    PANIC_OR_MENTAL_ERROR = "PANIC_OR_MENTAL_ERROR"
    BAD_AIM_POSITIONING = "BAD_AIM_POSITIONING"
    UNSAFE_UTILITY_USAGE = "UNSAFE_UTILITY_USAGE"
    OVEREXPOSURE = "OVEREXPOSURE"
    POOR_TIMING = "POOR_TIMING"
    ISOLATED_FIGHT = "ISOLATED_FIGHT"
    TEAMPLAY_ERROR = "TEAMPLAY_ERROR"
    OTHER = "OTHER"


class TacticalFocusCategory(str, enum.Enum):
    POSITIONING_DISCIPLINE = "POSITIONING_DISCIPLINE"
    INFORMATION_GATHERING = "INFORMATION_GATHERING"
    UTILITY_SAFETY = "UTILITY_SAFETY"
    AIM_POSITIONING = "AIM_POSITIONING"
    PANIC_CONTROL = "PANIC_CONTROL"
    TEAMPLAY_AND_TRADING = "TEAMPLAY_AND_TRADING"
    TIMING_DISCIPLINE = "TIMING_DISCIPLINE"
    MECHANICS = "MECHANICS"


class Side(str, enum.Enum):
    ATTACK = "ATTACK"
    DEFENSE = "DEFENSE"


class RoundOutcome(str, enum.Enum):
    WON = "WON"
    LOST = "LOST"


class PersonalOutcome(str, enum.Enum):
    SURVIVED = "SURVIVED"
    DIED = "DIED"
    CLUTCHED = "CLUTCHED"
    THREW = "THREW"
    CREATED_IMPACT = "CREATED_IMPACT"


class InsightType(str, enum.Enum):
    RECURRING_MISTAKE = "RECURRING_MISTAKE"
    MISTAKE_SPIKE = "MISTAKE_SPIKE"
    IMPROVEMENT_DETECTED = "IMPROVEMENT_DETECTED"
    MAP_WEAKNESS = "MAP_WEAKNESS"
    AGENT_WEAKNESS = "AGENT_WEAKNESS"


# Maps DeathCategory -> TacticalFocusCategory
DEATH_TO_FOCUS = {
    DeathCategory.BAD_POSITIONING: TacticalFocusCategory.POSITIONING_DISCIPLINE,
    DeathCategory.OVEREXPOSURE: TacticalFocusCategory.POSITIONING_DISCIPLINE,
    DeathCategory.LACK_OF_INFORMATION: TacticalFocusCategory.INFORMATION_GATHERING,
    DeathCategory.UNSAFE_UTILITY_USAGE: TacticalFocusCategory.UTILITY_SAFETY,
    DeathCategory.BAD_AIM_POSITIONING: TacticalFocusCategory.AIM_POSITIONING,
    DeathCategory.PANIC_OR_MENTAL_ERROR: TacticalFocusCategory.PANIC_CONTROL,
    DeathCategory.ISOLATED_FIGHT: TacticalFocusCategory.TEAMPLAY_AND_TRADING,
    DeathCategory.TEAMPLAY_ERROR: TacticalFocusCategory.TEAMPLAY_AND_TRADING,
    DeathCategory.POOR_TIMING: TacticalFocusCategory.TIMING_DISCIPLINE,
    DeathCategory.BAD_MECHANICS: TacticalFocusCategory.MECHANICS,
}

FOCUS_STATEMENTS = {
    TacticalFocusCategory.POSITIONING_DISCIPLINE: "Stop exposing to multiple angles before collecting information.",
    TacticalFocusCategory.INFORMATION_GATHERING: "Do not enter a site without clearing at least two angles first.",
    TacticalFocusCategory.UTILITY_SAFETY: "Only use utility from full cover. Drone/scan first, then reposition.",
    TacticalFocusCategory.AIM_POSITIONING: "Pre-aim head height at every corner before you reach it.",
    TacticalFocusCategory.PANIC_CONTROL: "When low HP, stop — breathe — then decide. Never spray blind.",
    TacticalFocusCategory.TEAMPLAY_AND_TRADING: "Always set up a trade partner before entering a fight.",
    TacticalFocusCategory.TIMING_DISCIPLINE: "Never push a site alone. Wait for your team's utility to land first.",
    TacticalFocusCategory.MECHANICS: "Deathmatch 15 min before ranked — focus on counter-strafing only.",
}

FOCUS_PRACTICE = {
    TacticalFocusCategory.POSITIONING_DISCIPLINE: "Before every peek, ask: what angle can kill me, and where is my escape?",
    TacticalFocusCategory.INFORMATION_GATHERING: "Use one piece of recon utility before every site entry.",
    TacticalFocusCategory.UTILITY_SAFETY: "After using utility, immediately move to hard cover before re-engaging.",
    TacticalFocusCategory.AIM_POSITIONING: "In deathmatch, focus only on crosshair placement — not kills.",
    TacticalFocusCategory.PANIC_CONTROL: "In any 1vX, take 1 second to look at the minimap before acting.",
    TacticalFocusCategory.TEAMPLAY_AND_TRADING: "Call out your position every round so a teammate can trade you.",
    TacticalFocusCategory.TIMING_DISCIPLINE: "Count to 3 after a teammate peeks before you follow.",
    TacticalFocusCategory.MECHANICS: "Practice spray control on training range for 10 minutes daily.",
}

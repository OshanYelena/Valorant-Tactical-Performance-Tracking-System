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


# --- Coaching & Training Enums ---

class PhaseStatus(str, enum.Enum):
    LOCKED = "LOCKED"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"


class RoutineType(str, enum.Enum):
    WARMUP = "WARMUP"
    AIM = "AIM"
    SOVA_UTILITY = "SOVA_UTILITY"
    TACTICAL_DECISION = "TACTICAL_DECISION"
    VOD_REVIEW = "VOD_REVIEW"
    RANKED_SESSION = "RANKED_SESSION"
    FULL_STANDARD = "FULL_STANDARD"
    DEEP_TRAINING = "DEEP_TRAINING"


class TaskStatus(str, enum.Enum):
    NOT_STARTED = "NOT_STARTED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    SKIPPED = "SKIPPED"


class TaskDifficulty(str, enum.Enum):
    EASY = "EASY"
    MEDIUM = "MEDIUM"
    HARD = "HARD"


class TaskCategory(str, enum.Enum):
    AIM = "AIM"
    UTILITY_SAFETY = "UTILITY_SAFETY"
    INFORMATION_GATHERING = "INFORMATION_GATHERING"
    POSITIONING = "POSITIONING"
    MENTAL = "MENTAL"
    TEAMPLAY = "TEAMPLAY"
    VOD_REVIEW = "VOD_REVIEW"
    RANKED_PREP = "RANKED_PREP"
    SOVA_MECHANICS = "SOVA_MECHANICS"
    OODA = "OODA"


class PlanStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    SKIPPED = "SKIPPED"


# Maps DeathCategory -> recommended TaskCategory for training
MISTAKE_TO_TRAINING: dict = {
    "OVEREXPOSURE": {
        "category": TaskCategory.POSITIONING,
        "tasks": [
            "Angle isolation drill — peek one angle at a time only",
            "Cover discipline checklist — identify escape route before peeking",
            "OODA Observe-before-Act drill — no action without prior info",
        ]
    },
    "BAD_POSITIONING": {
        "category": TaskCategory.POSITIONING,
        "tasks": [
            "Cover discipline checklist — always have hard cover within 1 step",
            "Angle isolation drill — never expose to two angles simultaneously",
            "Map walkthrough — identify all safe positions on played map",
        ]
    },
    "LACK_OF_INFORMATION": {
        "category": TaskCategory.INFORMATION_GATHERING,
        "tasks": [
            "Sova recon practice — use drone before every site entry",
            "Minimap awareness drill — check minimap every 5 seconds",
            "OODA Observe step — identify what info you had before each death",
        ]
    },
    "UNSAFE_UTILITY_USAGE": {
        "category": TaskCategory.UTILITY_SAFETY,
        "tasks": [
            "Utility from cover drill — only use utility from hard cover",
            "Sova safety positioning routine — reposition after every utility use",
            "No open-space utility checklist — if exposed, do not pull utility",
        ]
    },
    "PANIC_OR_MENTAL_ERROR": {
        "category": TaskCategory.MENTAL,
        "tasks": [
            "Calm deathmatch routine — no crouch-spraying, reset between duels",
            "Breathing reset — 3 deep breaths before queue if tilted",
            "Post-death pause drill — after dying, look at minimap before typing",
        ]
    },
    "BAD_AIM_POSITIONING": {
        "category": TaskCategory.AIM,
        "tasks": [
            "Crosshair placement deathmatch — head-level only, no body shots",
            "Angle pre-aim drill — pre-aim corners before reaching them",
            "Head-level tracking routine — 10 min range bots at head height",
        ]
    },
    "BAD_MECHANICS": {
        "category": TaskCategory.AIM,
        "tasks": [
            "Counter-strafe deathmatch — stop before shooting every time",
            "Recoil control range — spray patterns for Vandal/Phantom",
            "First bullet accuracy drill — one tap before spraying",
        ]
    },
    "ISOLATED_FIGHT": {
        "category": TaskCategory.TEAMPLAY,
        "tasks": [
            "Trade setup review — identify teammate position before peeking",
            "Minimap teammate-check drill — always see where allies are before fighting",
            "Team timing checklist — wait for teammate utility before entering",
        ]
    },
    "TEAMPLAY_ERROR": {
        "category": TaskCategory.TEAMPLAY,
        "tasks": [
            "Comms routine — give one info call per round minimum",
            "Utility coordination checklist — call utility before using it",
            "Team timing checklist — count to 3 after teammate peeks before following",
        ]
    },
    "POOR_TIMING": {
        "category": TaskCategory.OODA,
        "tasks": [
            "OODA Decide step drill — identify 3 options before acting",
            "Patience drill — wait 2 seconds before peeking after hearing footsteps",
            "Team timing checklist — only push with team, never alone",
        ]
    },
}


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

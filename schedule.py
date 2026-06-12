from typing import List, Dict

class Schedule:
    """Schedule class detailing sessions, speakers, and timing for specific events."""
    
    def __init__(self, schedule_id: str, event_id: str) -> None:
        self.__schedule_id = schedule_id
        self.__event_id = event_id
        # list of sessions: [{"time": "10:00 AM", "title": "Inauguration", "speaker": "Speaker A"}]
        self.__event_sessions: List[Dict[str, str]] = []

    @property
    def schedule_id(self) -> str:
        return self.__schedule_id

    @property
    def event_id(self) -> str:
        return self.__event_id

    @property
    def event_sessions(self) -> List[Dict[str, str]]:
        return self.__event_sessions

    @event_sessions.setter
    def event_sessions(self, sessions: List[Dict[str, str]]) -> None:
        self.__event_sessions = sessions

    def add_session(self, time_slot: str, title: str, speaker: str) -> None:
        """Adds a session to the event schedule."""
        self.__event_sessions.append({
            "time": time_slot,
            "title": title,
            "speaker": speaker
        })

    def create_schedule(self, sessions: List[Dict[str, str]]) -> None:
        """Fills schedule sessions."""
        self.__event_sessions = sessions

    def update_schedule(self, index: int, time_slot: str = None, title: str = None, speaker: str = None) -> bool:
        """Updates a specific session in the schedule by list index."""
        if 0 <= index < len(self.__event_sessions):
            if time_slot:
                self.__event_sessions[index]["time"] = time_slot
            if title:
                self.__event_sessions[index]["title"] = title
            if speaker:
                self.__event_sessions[index]["speaker"] = speaker
            return True
        return False

    def display_schedule(self, event_name: str = "Event") -> str:
        """Formats and displays the schedule."""
        session_lines = []
        if not self.__event_sessions:
            session_lines.append("No sessions scheduled yet.")
        else:
            for idx, sess in enumerate(self.__event_sessions, 1):
                session_lines.append(f"  {idx}. [{sess['time']}] {sess['title']} - Speaker: {sess['speaker']}")
        
        sessions_str = "\n".join(session_lines)
        return (f"=========================================\n"
                f"   SCHEDULE FOR: {event_name.upper()}\n"
                f"   (Schedule ID: {self.schedule_id})\n"
                f"=========================================\n"
                f"{sessions_str}\n"
                f"=========================================")

    def to_dict(self) -> dict:
        return {
            "schedule_id": self.schedule_id,
            "event_id": self.event_id,
            "event_sessions": self.event_sessions
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Schedule':
        inst = cls(
            schedule_id=data["schedule_id"],
            event_id=data["event_id"]
        )
        inst.event_sessions = data.get("event_sessions", [])
        return inst

    def __str__(self) -> str:
        return f"Schedule {self.schedule_id} for Event {self.event_id} ({len(self.event_sessions)} sessions)"

    def __repr__(self) -> str:
        return f"Schedule(id={self.schedule_id}, event_id={self.event_id})"

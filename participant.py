from person import Person
from typing import List

class Participant(Person):
    """Participant class extending Person with event registration capabilities."""
    
    def __init__(self, person_id: str, name: str, email: str, mobile_number: str, participant_id: str = None) -> None:
        super().__init__(person_id, name, email, mobile_number)
        # Handle participant_id, defaulting to person_id if not specified
        self.__participant_id = participant_id if participant_id else person_id
        # list of registered event IDs
        self.__registered_events: List[str] = []

    @property
    def participant_id(self) -> str:
        return self.__participant_id

    @property
    def registered_events(self) -> List[str]:
        return self.__registered_events

    def register_event(self, event_id: str) -> bool:
        """Registers the participant for an event."""
        if event_id not in self.__registered_events:
            self.__registered_events.append(event_id)
            return True
        return False

    def view_events(self) -> List[str]:
        """Returns details of all registered events."""
        return self.__registered_events

    def display_details(self) -> str:
        """Overridden method demonstrating polymorphism."""
        reg_events_str = ", ".join(self.__registered_events) if self.__registered_events else "None"
        return (f"=== Participant Details ===\n"
                f"ID: {self.person_id}\n"
                f"Name: {self.name}\n"
                f"Email: {self.email}\n"
                f"Phone: {self.mobile_number}\n"
                f"Participant ID: {self.participant_id}\n"
                f"Registered Events: [{reg_events_str}]\n"
                f"===========================")

    def __str__(self) -> str:
        return f"Participant: {self.name} (ID: {self.participant_id})"

    def __repr__(self) -> str:
        return f"Participant(id={self.participant_id}, name={self.name})"

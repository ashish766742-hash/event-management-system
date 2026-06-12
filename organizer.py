from person import Person
from typing import List

class Organizer(Person):
    """Organizer class extending Person with capabilities to manage events."""
    
    def __init__(self, person_id: str, name: str, email: str, mobile_number: str, organizer_id: str = None) -> None:
        super().__init__(person_id, name, email, mobile_number)
        self.__organizer_id = organizer_id if organizer_id else person_id
        self.__assigned_events: List[str] = []

    @property
    def organizer_id(self) -> str:
        return self.__organizer_id

    @property
    def assigned_events(self) -> List[str]:
        return self.__assigned_events

    def assign_event(self, event_id: str) -> None:
        """Assigns an event to the organizer."""
        if event_id not in self.__assigned_events:
            self.__assigned_events.append(event_id)

    def view_assigned_events(self) -> List[str]:
        return self.__assigned_events

    def display_details(self) -> str:
        """Overridden method demonstrating polymorphism."""
        assigned_str = ", ".join(self.__assigned_events) if self.__assigned_events else "None"
        return (f"=== Organizer Details ===\n"
                f"ID: {self.person_id}\n"
                f"Name: {self.name}\n"
                f"Email: {self.email}\n"
                f"Phone: {self.mobile_number}\n"
                f"Organizer ID: {self.organizer_id}\n"
                f"Assigned Events: [{assigned_str}]\n"
                f"=========================")

    def __str__(self) -> str:
        return f"Organizer: {self.name} (ID: {self.organizer_id})"

    def __repr__(self) -> str:
        return f"Organizer(id={self.organizer_id}, name={self.name})"

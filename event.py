from venue import Venue
from typing import Optional, Union

class Event:
    """Event class representing an event organized in the system."""
    
    def __init__(self, event_id: str, event_name: str, category: str, date: str, 
                 venue_id: str, registration_fee: float, capacity: int) -> None:
        self.__event_id = event_id
        self.__event_name = event_name
        self.__category = category  # e.g., "Seminar", "Workshop", "Conference", "Festival", "Sports", "College Function"
        self.__date = date          # YYYY-MM-DD
        self.__venue_id = venue_id  # stored as identifier to maintain modular structure
        self.__registration_fee = registration_fee
        self.__capacity = capacity
        self.__participant_ids = []  # List of registered participant IDs

    @property
    def event_id(self) -> str:
        return self.__event_id

    @property
    def event_name(self) -> str:
        return self.__event_name

    @event_name.setter
    def event_name(self, value: str) -> None:
        self.__event_name = value

    @property
    def category(self) -> str:
        return self.__category

    @category.setter
    def category(self, value: str) -> None:
        self.__category = value

    @property
    def date(self) -> str:
        return self.__date

    @date.setter
    def date(self, value: str) -> None:
        self.__date = value

    @property
    def venue_id(self) -> str:
        return self.__venue_id

    @venue_id.setter
    def venue_id(self, value: str) -> None:
        self.__venue_id = value

    @property
    def registration_fee(self) -> float:
        return self.__registration_fee

    @registration_fee.setter
    def registration_fee(self, value: float) -> None:
        if value >= 0:
            self.__registration_fee = value
        else:
            raise ValueError("Registration fee cannot be negative")

    @property
    def capacity(self) -> int:
        return self.__capacity

    @capacity.setter
    def capacity(self, value: int) -> None:
        if value > 0:
            self.__capacity = value
        else:
            raise ValueError("Capacity must be positive")

    @property
    def participant_ids(self) -> list:
        return self.__participant_ids

    @participant_ids.setter
    def participant_ids(self, ids: list) -> None:
        self.__participant_ids = ids

    def add_participant(self, participant_id: str) -> bool:
        """Adds a participant ID to the event list if capacity permits."""
        if len(self.__participant_ids) >= self.__capacity:
            return False
        if participant_id not in self.__participant_ids:
            self.__participant_ids.append(participant_id)
            return True
        return False

    def remove_participant(self, participant_id: str) -> bool:
         if participant_id in self.__participant_ids:
             self.__participant_ids.remove(participant_id)
             return True
         return False

    def create_event(self) -> 'Event':
        """Dummy or helper method representing creating of self."""
        return self

    def update_event(self, name: str = None, category: str = None, date: str = None,
                     venue_id: str = None, registration_fee: float = None, capacity: int = None) -> None:
        """Updates event parameters."""
        if name:
            self.event_name = name
        if category:
            self.category = category
        if date:
            self.date = date
        if venue_id:
            self.venue_id = venue_id
        if registration_fee is not None:
            self.registration_fee = registration_fee
        if capacity is not None:
            self.capacity = capacity

    def display_event(self, venue_name: str = "Unspecified Venue") -> str:
        """Formats and displays detailed event information."""
        occupied = len(self.__participant_ids)
        fee_str = "Free" if self.__registration_fee == 0.0 else f"${self.__registration_fee:.2f}"
        return (f"=== Event: {self.event_name} ===\n"
                f"ID: {self.event_id}\n"
                f"Category: {self.category}\n"
                f"Date: {self.date}\n"
                f"Venue: {venue_name} (ID: {self.venue_id})\n"
                f"Entry Fee: {fee_str}\n"
                f"Capacity Slots: {occupied}/{self.capacity}\n"
                f"===============================")

    def to_dict(self) -> dict:
        return {
            "event_id": self.event_id,
            "event_name": self.event_name,
            "category": self.category,
            "date": self.date,
            "venue_id": self.venue_id,
            "registration_fee": self.registration_fee,
            "capacity": self.capacity,
            "participant_ids": self.__participant_ids
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Event':
        event = cls(
            event_id=data["event_id"],
            event_name=data["event_name"],
            category=data["category"],
            date=data["date"],
            venue_id=data["venue_id"],
            registration_fee=data["registration_fee"],
            capacity=data["capacity"]
        )
        event.__participant_ids = data.get("participant_ids", [])
        return event

    def __str__(self) -> str:
        return f"{self.event_name} [{self.category}] on {self.date}"

    def __repr__(self) -> str:
        return f"Event(id={self.event_id}, name={self.event_name}, date={self.date})"

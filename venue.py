from typing import List, Dict

class Venue:
    """Venue class representing facilities that can host events with capacity checking."""
    
    def __init__(self, venue_id: str, venue_name: str, capacity: int, availability_status: str = "Available") -> None:
        self.__venue_id = venue_id
        self.__venue_name = venue_name
        self.__capacity = capacity
        # simple overall status: "Available", "Under Maintenance", "Archived"
        self.__availability_status = availability_status
        # Tracks dynamic bookings by date: { "YYYY-MM-DD": "event_id" }
        self.__bookings: Dict[str, str] = {}

    @property
    def venue_id(self) -> str:
        return self.__venue_id

    @property
    def venue_name(self) -> str:
        return self.__venue_name

    @venue_name.setter
    def venue_name(self, value: str) -> None:
        self.__venue_name = value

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
    def availability_status(self) -> str:
        return self.__availability_status

    @availability_status.setter
    def availability_status(self, value: str) -> None:
        self.__availability_status = value

    @property
    def bookings(self) -> Dict[str, str]:
        return self.__bookings

    def allocate_venue(self, date_str: str, event_id: str) -> bool:
        """Saves a booking for this venue on a specific date."""
        if self.check_availability(date_str):
            self.__bookings[date_str] = event_id
            return True
        return False

    def remove_booking(self, date_str: str) -> None:
        """Removes a booking for this venue on a specific date."""
        if date_str in self.__bookings:
            del self.__bookings[date_str]

    def check_availability(self, date_str: str) -> bool:
        """Checks if the venue is available on a specific date and active."""
        if self.__availability_status != "Available":
            return False
        return date_str not in self.__bookings

    def to_dict(self) -> dict:
        """Converts Venue attributes to a dictionary for JSON serialization."""
        return {
            "venue_id": self.venue_id,
            "venue_name": self.venue_name,
            "capacity": self.capacity,
            "availability_status": self.availability_status,
            "bookings": self.__bookings
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Venue':
        """Creates a Venue instance from a raw dictionary."""
        venue = cls(
            venue_id=data["venue_id"],
            venue_name=data["venue_name"],
            capacity=data["capacity"],
            availability_status=data.get("availability_status", "Available")
        )
        venue.__bookings = data.get("bookings", {})
        return venue

    def __str__(self) -> str:
        return f"Venue: {self.venue_name} (ID: {self.venue_id}, Cap: {self.capacity})"

    def __repr__(self) -> str:
        return f"Venue(id={self.venue_id}, name={self.venue_name}, cap={self.capacity})"

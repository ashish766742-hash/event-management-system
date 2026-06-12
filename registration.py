import datetime

class Registration:
    """Registration class representing a booking done by a Participant for an Event."""
    
    def __init__(self, registration_id: str, participant_id: str, event_id: str, 
                 registration_date: str = None) -> None:
        self.__registration_id = registration_id
        self.__participant_id = participant_id
        self.__event_id = event_id
        self.__registration_date = registration_date if registration_date else datetime.datetime.now().strftime("%Y-%m-%d")

    @property
    def registration_id(self) -> str:
        return self.__registration_id

    @property
    def participant_id(self) -> str:
        return self.__participant_id

    @property
    def event_id(self) -> str:
        return self.__event_id

    @property
    def registration_date(self) -> str:
        return self.__registration_date

    def register_participant(self) -> 'Registration':
        """Registers and flags registration."""
        return self

    def cancel_registration(self) -> None:
        """Flags or logs cancellation (handled upstream in state management)."""
        pass

    def to_dict(self) -> dict:
        return {
            "registration_id": self.registration_id,
            "participant_id": self.participant_id,
            "event_id": self.event_id,
            "registration_date": self.registration_date
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Registration':
        return cls(
            registration_id=data["registration_id"],
            participant_id=data["participant_id"],
            event_id=data["event_id"],
            registration_date=data["registration_date"]
        )

    def __str__(self) -> str:
        return f"Registration {self.registration_id}: Part {self.participant_id} -> Event {self.event_id}"

    def __repr__(self) -> str:
        return f"Registration(id={self.registration_id}, participant={self.participant_id}, event={self.event_id})"

import datetime
from typing import Dict, List, Set, Tuple, Optional, Any

# Import domain entities
from person import Person
from participant import Participant
from organizer import Organizer
from event import Event
from venue import Venue
from registration import Registration
from payment import Payment
from schedule import Schedule
from certificate import Certificate
from report import Report
from decorators import log_event_creation, log_participant_registration, log_payment_processing
from utilities import (
    InvalidEventIDError,
    DuplicateRegistrationError,
    VenueNotAvailableError,
    InvalidPaymentAmountError,
    EventCapacityFullError,
    ResourceNotFoundError,
    IncorrectUserInputError
)
from data_manager import DataManager

class EventManagementSystem:
    """Core System coordinating events, venues, participants, registrations, and payments."""

    # Fixed categories stored in a Tuple (Fixed Event Types)
    ALLOWED_CATEGORIES: Tuple[str, ...] = (
        "Seminar", "Workshop", "Conference", "Festival", "Sports", "College Function"
    )

    def __init__(self) -> None:
        # Lists
        self.participants: List[Participant] = []
        self.organizers: List[Organizer] = []
        self.events: List[Event] = []

        # Dictionaries
        self.venues: Dict[str, Venue] = {}
        self.registrations: Dict[str, Registration] = {}
        self.payments: Dict[str, Payment] = {}
        self.schedules: Dict[str, Schedule] = {}
        self.certificates: Dict[str, Certificate] = {}

        # Set for tracking categories dynamically used
        self.active_categories: Set[str] = set()

        # Bootstrap mock venues initially if none loaded
        self._bootstrap_venues()

    # =========================================================================
    # STATIC METHODS
    # =========================================================================
    @staticmethod
    def calculate_fee(base_fee: float, category: str) -> float:
        """Determines the fee including optional modifiers based on event category."""
        multiplier = 1.0
        if category == "Conference":
            multiplier = 1.2
        elif category == "Workshop":
            multiplier = 1.1
        elif category == "Seminar":
            multiplier = 0.9
        elif category == "Festival":
            multiplier = 1.3
        return base_fee * multiplier

    @staticmethod
    def check_venue_capacity(venue_capacity: int, requested_capacity: int) -> bool:
        """Confirms if the venue has enough physical space to fit the requested slots."""
        return venue_capacity >= requested_capacity

    # =========================================================================
    # CLASS METHOD
    # =========================================================================
    @classmethod
    def generate_statistics(cls, system) -> Dict[str, Any]:
        """Provides operational statistics regarding the system state."""
        total_revenue = sum(p.amount for p in system.payments.values() if p.payment_status == "Processed")
        total_registrations = len(system.registrations)
        category_distribution = {}
        for event in system.events:
            category_distribution[event.category] = category_distribution.get(event.category, 0) + 1

        return {
            "total_events": len(system.events),
            "total_participants": len(system.participants),
            "total_registrations": total_registrations,
            "total_revenue": total_revenue,
            "category_distribution": category_distribution,
            "venues_count": len(system.venues)
        }

    # =========================================================================
    # RECURSIVE SEARCH
    # =========================================================================
    def recursive_search_event(self, event_id: str, index: int = 0) -> Optional[Event]:
        """Recursively searches for an event with matching event_id in the event list."""
        if index >= len(self.events):
            return None
        if self.events[index].event_id == event_id:
            return self.events[index]
        return self.recursive_search_event(event_id, index + 1)

    # =========================================================================
    # LOGGING-DECORATED METHODS
    # =========================================================================
    @log_event_creation
    def add_event(self, event_id: str, event_name: str, category: str, date_str: str, 
                  venue_id: str, base_fee: float, capacity: int) -> Event:
        """Adds a new event to the system. Performs capacity and availability checks."""
        # Validate ID
        if any(e.event_id == event_id for e in self.events):
            raise IncorrectUserInputError(f"Event ID '{event_id}' already exists.")

        # Validate category
        if category not in self.ALLOWED_CATEGORIES:
            raise IncorrectUserInputError(f"Category '{category}' not permitted. Allowed: {self.ALLOWED_CATEGORIES}")

        # Check venue
        if venue_id not in self.venues:
            raise ResourceNotFoundError(f"Venue with ID '{venue_id}' does not exist.")
        
        venue = self.venues[venue_id]

        # Check capacity
        if not self.check_venue_capacity(venue.capacity, capacity):
            raise VenueNotAvailableError(
                f"Requested capacity {capacity} exceeds maximum venue capacity of {venue.capacity}."
            )

        # Check venue availability on specified date
        if not venue.check_availability(date_str):
            raise VenueNotAvailableError(f"Venue '{venue.venue_name}' is already booked on {date_str}.")

        # Allocate
        final_fee = self.calculate_fee(base_fee, category)
        event = Event(event_id, event_name, category, date_str, venue_id, final_fee, capacity)
        
        # Save Allocation
        venue.allocate_venue(date_str, event_id)
        
        self.events.append(event)
        self.active_categories.add(category)

        # Automatically create initial empty schedule for the event
        sched_id = f"SCH-{event_id}"
        self.schedules[event_id] = Schedule(sched_id, event_id)

        return event

    @log_participant_registration
    def register_participant_to_event(self, participant_id: str, event_id: str) -> Registration:
        """Registers a participant for an event, validating slots, payments and duplicates."""
        # Verify participant
        participant = next((p for p in self.participants if p.participant_id == participant_id), None)
        if not participant:
            raise ResourceNotFoundError(f"Participant with ID '{participant_id}' not found.")

        # Verify event
        event = self.recursive_search_event(event_id)
        if not event:
            raise InvalidEventIDError(f"Event with ID '{event_id}' does not exist.")

        # Check duplicates
        if event_id in participant.registered_events:
            raise DuplicateRegistrationError(f"Participant '{participant.name}' is already registered for this event.")

        # Check capacity
        if len(event.participant_ids) >= event.capacity:
            raise EventCapacityFullError(f"Event '{event.event_name}' is sold out! Capacity reached.")

        # Generate registration
        reg_id = f"REG-{len(self.registrations) + 1:04d}"
        registration = Registration(reg_id, participant_id, event_id)

        # Update lists
        event.add_participant(participant_id)
        participant.register_event(event_id)
        
        self.registrations[reg_id] = registration

        # Handle payments integration
        pay_id = f"PAY-{len(self.payments) + 1:04d}"
        payment_status = "Pending"
        if event.registration_fee == 0:
            payment_status = "Processed" # Free event
            
        payment = Payment(pay_id, reg_id, event.registration_fee, payment_status)
        self.payments[reg_id] = payment

        # Generate optional automatic certificate if registered (for demonstration)
        cert_id = f"CERT-{len(self.certificates) + 1:04d}"
        self.certificates[reg_id] = Certificate(cert_id, participant.name, event.event_name)

        return registration

    @log_payment_processing
    def record_payment(self, registration_id: str, amount: float) -> Payment:
        """Records a payment for matching registration ID."""
        if registration_id not in self.registrations:
            raise ResourceNotFoundError(f"Registration Record '{registration_id}' is missing from system.")
        
        payment = self.payments.get(registration_id)
        if not payment:
            raise ResourceNotFoundError(f"No payment record matches Registration ID '{registration_id}'.")

        if amount <= 0:
            raise InvalidPaymentAmountError("Payment amount must be greater than zero.")

        if abs(payment.amount - amount) > 0.01:
            raise InvalidPaymentAmountError(f"Transaction fee mismatch. Required: ${payment.amount:.2f}")

        payment.process_payment()
        return payment

    # =========================================================================
    # HELPERS & PERSISTENCE
    # =========================================================================
    def _bootstrap_venues(self) -> None:
        """Populates starting list of selectable system venues if empty."""
        start_venues = [
            Venue("V-01", "Silicon Valley Auditorium", 500),
            Venue("V-02", "Grand Ballroom", 250),
            Venue("V-03", "Tech Conference Room B", 50),
            Venue("V-04", "City Sports Stadium", 2000),
            Venue("V-05", "Exhibition Plaza", 1000)
        ]
        for v in start_venues:
            self.venues[v.venue_id] = v

    def save_state(self) -> bool:
        """Serializes current memory state structures to separate database JSON files."""
        # Create output raw lists
        pts_raw = [{
            "person_id": p.person_id,
            "name": p.name,
            "email": p.email,
            "mobile_number": p.mobile_number,
            "participant_id": p.participant_id,
            "registered_events": p.registered_events
        } for p in self.participants]

        orgs_raw = [{
            "person_id": o.person_id,
            "name": o.name,
            "email": o.email,
            "mobile_number": o.mobile_number,
            "organizer_id": o.organizer_id,
            "assigned_events": o.assigned_events
        } for o in self.organizers]

        evs_raw = [e.to_dict() for e in self.events]
        vn_raw = {vid: v.to_dict() for vid, v in self.venues.items()}
        reg_raw = {rid: r.to_dict() for rid, r in self.registrations.items()}
        pay_raw = {pid: p.to_dict() for pid, p in self.payments.items()}
        sch_raw = {sid: s.to_dict() for sid, s in self.schedules.items()}
        crt_raw = {cid: cert.to_dict() for cid, cert in self.certificates.items()}

        s1 = DataManager.save_json("participants.json", pts_raw)
        s2 = DataManager.save_json("events.json", evs_raw)
        s3 = DataManager.save_json("registrations.json", reg_raw)
        s4 = DataManager.save_json("venues.json", vn_raw)
        s5 = DataManager.save_json("payments.json", pay_raw)
        s6 = DataManager.save_json("schedules.json", sch_raw)
        s7 = DataManager.save_json("certificates.json", crt_raw)
        s8 = DataManager.save_json("organizers.json", orgs_raw)

        return all([s1, s2, s3, s4, s5, s6, s7, s8])

    def load_state(self) -> None:
        """Loads and builds Python objects from underlying JSON databases."""
        pts_raw = DataManager.load_json("participants.json", [])
        evs_raw = DataManager.load_json("events.json", [])
        reg_raw = DataManager.load_json("registrations.json", {})
        vn_raw = DataManager.load_json("venues.json", {})
        pay_raw = DataManager.load_json("payments.json", {})
        sch_raw = DataManager.load_json("schedules.json", {})
        crt_raw = DataManager.load_json("certificates.json", {})
        orgs_raw = DataManager.load_json("organizers.json", [])

        # Build Venues
        self.venues = {}
        for vid, vdata in vn_raw.items():
            self.venues[vid] = Venue.from_dict(vdata)
        
        # If no bootstrap matches loaded, run fallback
        if not self.venues:
            self._bootstrap_venues()

        # Build Events
        self.events = []
        self.active_categories.clear()
        for edata in evs_raw:
            ev = Event.from_dict(edata)
            self.events.append(ev)
            self.active_categories.add(ev.category)

        # Build Participants
        self.participants = []
        for pdata in pts_raw:
            part = Participant(
                person_id=pdata["person_id"],
                name=pdata["name"],
                email=pdata["email"],
                mobile_number=pdata["mobile_number"],
                participant_id=pdata["participant_id"]
            )
            for ev_id in pdata.get("registered_events", []):
                part.register_event(ev_id)
            self.participants.append(part)

        # Build Organizers
        self.organizers = []
        for odata in orgs_raw:
            org = Organizer(
                person_id=odata["person_id"],
                name=odata["name"],
                email=odata["email"],
                mobile_number=odata["mobile_number"],
                organizer_id=odata["organizer_id"]
            )
            for ev_id in odata.get("assigned_events", []):
                org.assign_event(ev_id)
            self.organizers.append(org)

        # Build Registrations
        self.registrations = {}
        for rid, rdata in reg_raw.items():
            self.registrations[rid] = Registration.from_dict(rdata)

        # Build Payments
        self.payments = {}
        for pid, pdata in pay_raw.items():
            self.payments[pid] = Payment.from_dict(pdata)

        # Build Schedules
        self.schedules = {}
        for sid, sdata in sch_raw.items():
            self.schedules[sid] = Schedule.from_dict(sdata)

        # Build Certificates
        self.certificates = {}
        for cid, cdata in crt_raw.items():
            self.certificates[cid] = Certificate.from_dict(cdata)

    # =========================================================================
    # MAGIC METHODS
    # =========================================================================
    def __len__(self) -> int:
        """Returns total count of registered events in the system."""
        return len(self.events)

    def __str__(self) -> str:
        return f"EventManagementSystem: {len(self.events)} events, {len(self.participants)} participants, {len(self.venues)} venues."

    def __repr__(self) -> str:
        return f"EventManagementSystem(events={len(self.events)}, participants={len(self.participants)}, venues={len(self.venues)})"

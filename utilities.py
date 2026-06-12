import datetime

# =========================================================================
# CUSTOM EXCEPTIONS
# =========================================================================

class EventManagementSystemError(Exception):
    """Base exception class for the Event Management System."""
    pass

class InvalidEventIDError(EventManagementSystemError):
    """Raised when an invalid Event ID is provided."""
    pass

class DuplicateRegistrationError(EventManagementSystemError):
    """Raised when a participant attempts to register for the same event twice."""
    pass

class VenueNotAvailableError(EventManagementSystemError):
    """Raised when a venue is booked or capacity is insufficient for an event."""
    pass

class InvalidPaymentAmountError(EventManagementSystemError):
    """Raised when a payment amount is negative, zero, or incorrect."""
    pass

class EventCapacityFullError(EventManagementSystemError):
    """Raised when an event has reached its maximum capacity."""
    pass

class ResourceNotFoundError(EventManagementSystemError):
    """Raised when a file or a required entity is not found."""
    pass

class IncorrectUserInputError(EventManagementSystemError):
    """Raised when the user enters invalid values or chooses mismatched options."""
    pass


# =========================================================================
# HELPER FUNCTIONS
# =========================================================================

def parse_date(date_str: str) -> datetime.date:
    """Parses a string in YYYY-MM-DD format to a datetime.date object."""
    try:
        return datetime.datetime.strptime(date_str.strip(), "%Y-%m-%d").date()
    except ValueError:
        raise IncorrectUserInputError("Invalid date format. Please use YYYY-MM-DD.")

def validate_phone(phone_str: str) -> str:
    """Validates phone number length and numeric composition."""
    cleaned = phone_str.strip().replace(" ", "").replace("-", "")
    if cleaned.isdigit() and len(cleaned) >= 10:
        return cleaned
    raise IncorrectUserInputError("Invalid mobile number. Must be at least 10 digits.")

def validate_email(email_str: str) -> str:
    """Validates basic email format."""
    trimmed = email_str.strip()
    if "@" in trimmed and "." in trimmed.split("@")[-1]:
        return trimmed
    raise IncorrectUserInputError("Invalid email address format.")

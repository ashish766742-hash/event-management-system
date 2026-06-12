import functools
import datetime

def log_event_creation(func):
    """Decorator to log event creation operations with timestamp."""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[LOG - {timestamp}] Event Creation started...")
        result = func(*args, **kwargs)
        # Safe extraction of event name if available in arguments
        event_name = args[1] if len(args) > 1 else (kwargs.get("event_name", "Unknown Event"))
        print(f"[LOG - {timestamp}] Event '{event_name}' successfully created/updated.")
        return result
    return wrapper

def log_participant_registration(func):
    """Decorator to log participant registrations with timestamp."""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[LOG - {timestamp}] Participant Registration started...")
        result = func(*args, **kwargs)
        print(f"[LOG - {timestamp}] Participant registration completed successfully.")
        return result
    return wrapper

def log_payment_processing(func):
    """Decorator to log payment processing with timestamp."""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[LOG - {timestamp}] Payment Processing started...")
        result = func(*args, **kwargs)
        amount = kwargs.get("amount", "N/A")
        print(f"[LOG - {timestamp}] Payment processed successfully. Amount: {amount}")
        return result
    return wrapper

def log_report_generation(func):
    """Decorator to log report generation with timestamp."""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[LOG - {timestamp}] Report Generation initialized...")
        result = func(*args, **kwargs)
        report_type = args[1] if len(args) > 1 else kwargs.get("report_type", "General")
        print(f"[LOG - {timestamp}] Report of type '{report_type}' successfully generated.")
        return result
    return wrapper

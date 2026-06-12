import datetime

class Payment:
    """Payment class to track transactions for paid event registrations."""
    
    def __init__(self, payment_id: str, registration_id: str, amount: float, 
                 payment_status: str = "Pending", payment_date: str = None) -> None:
        self.__payment_id = payment_id
        self.__registration_id = registration_id
        self.__amount = amount
        self.__payment_status = payment_status
        self.__payment_date = payment_date if payment_date else datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    @property
    def payment_id(self) -> str:
        return self.__payment_id

    @property
    def registration_id(self) -> str:
        return self.__registration_id

    @property
    def amount(self) -> float:
        return self.__amount

    @property
    def payment_status(self) -> str:
        return self.__payment_status

    @payment_status.setter
    def payment_status(self, value: str) -> None:
        self.__payment_status = value

    @property
    def payment_date(self) -> str:
        return self.__payment_date

    def process_payment(self) -> bool:
        """Processes payment and switches status to Processed."""
        if self.__amount < 0:
            return False
        self.__payment_status = "Processed"
        self.__payment_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        return True

    def generate_receipt(self, payer_name: str = "Participant", event_name: str = "Event") -> str:
        """Generates a detailed receipt for the processed payment."""
        return (f"=========================================\n"
                f"            PAYMENT RECEIPT              \n"
                f"=========================================\n"
                f"Receipt No  : RC-{self.payment_id}\n"
                f"Date        : {self.payment_date}\n"
                f"Payer Name  : {payer_name}\n"
                f"Event       : {event_name}\n"
                f"Amount Paid : ${self.amount:.2f}\n"
                f"Status      : {self.payment_status.upper()}\n"
                f"-----------------------------------------\n"
                f"         Thank you for registering!      \n"
                f"=========================================")

    def to_dict(self) -> dict:
        return {
            "payment_id": self.payment_id,
            "registration_id": self.registration_id,
            "amount": self.amount,
            "payment_status": self.payment_status,
            "payment_date": self.payment_date
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Payment':
        return cls(
            payment_id=data["payment_id"],
            registration_id=data["registration_id"],
            amount=data["amount"],
            payment_status=data.get("payment_status", "Pending"),
            payment_date=data.get("payment_date")
        )

    def __str__(self) -> str:
        return f"Payment {self.payment_id}: Registration {self.registration_id} - ${self.amount:.2f} ({self.payment_status})"

    def __repr__(self) -> str:
        return f"Payment(id={self.payment_id}, amount={self.amount}, status={self.payment_status})"

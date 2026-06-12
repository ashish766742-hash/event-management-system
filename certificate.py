import datetime
import random

class Certificate:
    """Certificate class representing academic/workplace completion and achievement credentials."""
    
    def __init__(self, certificate_id: str, participant_name: str, event_name: str, 
                 issue_date: str = None) -> None:
        self.__certificate_id = certificate_id
        self.__participant_name = participant_name
        self.__event_name = event_name
        self.__issue_date = issue_date if issue_date else datetime.datetime.now().strftime("%Y-%m-%d")

    @property
    def certificate_id(self) -> str:
        return self.__certificate_id

    @property
    def participant_name(self) -> str:
        return self.__participant_name

    @property
    def event_name(self) -> str:
        return self.__event_name

    @property
    def issue_date(self) -> str:
        return self.__issue_date

    def generate_certificate(self) -> str:
        """Generates a beautifully styled ASCII-framed certificate."""
        border = "*" * 60
        title = "CERTIFICATE OF PARTICIPATION"
        padding_title = (60 - len(title) - 2) // 2
        title_line = "*" + " " * padding_title + title + " " * (60 - len(title) - 2 - padding_title) + "*"
        
        pres = f"This is proudly presented to"
        padding_pres = (60 - len(pres) - 2) // 2
        pres_line = "*" + " " * padding_pres + pres + " " * (60 - len(pres) - 2 - padding_pres) + "*"

        pname = f"{self.participant_name.upper()}"
        padding_pname = (60 - len(pname) - 2) // 2
        pname_line = "*" + " " * padding_pname + pname + " " * (60 - len(pname) - 2 - padding_pname) + "*"

        for_part = f"for active participation and completion of"
        padding_for = (60 - len(for_part) - 2) // 2
        for_line = "*" + " " * padding_for + for_part + " " * (60 - len(for_part) - 2 - padding_for) + "*"

        ename = f"'{self.event_name}'"
        padding_ename = (60 - len(ename) - 2) // 2
        ename_line = "*" + " " * padding_ename + ename + " " * (60 - len(ename) - 2 - padding_ename) + "*"

        footer = f"Credential ID: {self.certificate_id}  |  Date: {self.issue_date}"
        padding_foot = (60 - len(footer) - 2) // 2
        foot_line = "*" + " " * padding_foot + footer + " " * (60 - len(footer) - 2 - padding_foot) + "*"

        return (f"\n"
                f"{border}\n"
                f"{title_line}\n"
                f"*{' ' * 58}*\n"
                f"{pres_line}\n"
                f"*{' ' * 58}*\n"
                f"{pname_line}\n"
                f"*{' ' * 58}*\n"
                f"{for_line}\n"
                f"{ename_line}\n"
                f"*{' ' * 58}*\n"
                f"*{' ' * 58}*\n"
                f"{foot_line}\n"
                f"{border}\n")

    def verify_certificate(self, target_id: str) -> bool:
        """Verifies if the specified ID matches this certificate."""
        return self.__certificate_id.lower() == target_id.strip().lower()

    def to_dict(self) -> dict:
        return {
            "certificate_id": self.certificate_id,
            "participant_name": self.participant_name,
            "event_name": self.event_name,
            "issue_date": self.issue_date
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Certificate':
        return cls(
            certificate_id=data["certificate_id"],
            participant_name=data["participant_name"],
            event_name=data["event_name"],
            issue_date=data.get("issue_date")
        )

    def __str__(self) -> str:
        return f"Certificate {self.certificate_id} - {self.participant_name}"

    def __repr__(self) -> str:
        return f"Certificate(id={self.certificate_id}, name={self.participant_name})"

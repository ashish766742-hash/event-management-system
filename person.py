from abc import ABC, abstractmethod

class Person(ABC):
    """Abstract base class representing a Person with encapsulation and type hints."""
    
    def __init__(self, person_id: str, name: str, email: str, mobile_number: str) -> None:
        self.__person_id = person_id
        self.__name = name
        self.__email = email
        self.__mobile_number = mobile_number

    # Getters and setters for encapsulated variables
    @property
    def person_id(self) -> str:
        return self.__person_id

    @property
    def name(self) -> str:
        return self.__name

    @name.setter
    def name(self, val: str) -> None:
        if val and isinstance(val, str):
            self.__name = val
        else:
            raise ValueError("Invalid name value")

    @property
    def email(self) -> str:
        return self.__email

    @email.setter
    def email(self, val: str) -> None:
        if "@" in val:
            self.__email = val
        else:
            raise ValueError("Invalid email format")

    @property
    def mobile_number(self) -> str:
        return self.__mobile_number

    @mobile_number.setter
    def mobile_number(self, val: str) -> None:
        self.__mobile_number = val

    def update_details(self, name: str = None, email: str = None, mobile_number: str = None) -> None:
        """Updates the person's public details with simple validation."""
        if name:
            self.name = name
        if email:
            self.email = email
        if mobile_number:
            self.mobile_number = mobile_number

    @abstractmethod
    def display_details(self) -> str:
        """Abstract method to display person details. Overridden in derived classes."""
        pass

    def __repr__(self) -> str:
        return f"Person(ID={self.__person_id}, Name={self.__name}, Email={self.__email})"

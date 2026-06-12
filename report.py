import datetime
import csv
from decorators import log_report_generation
from typing import Generator, List, Dict, Any

class Report:
    """Report class representing generated systems analytics with generators and CSV exporting."""
    
    def __init__(self, report_id: str, report_type: str) -> None:
        self.__report_id = report_id
        if report_type not in ["Participant", "Event", "Revenue", "Venue"]:
            raise ValueError("Invalid Report Type.")
        self.__report_type = report_type
        self.__generated_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    @property
    def report_id(self) -> str:
        return self.__report_id

    @property
    def report_type(self) -> str:
        return self.__report_type

    @property
    def generated_date(self) -> str:
        return self.__generated_date

    def record_generator(self, data_list: List[Dict[str, Any]]) -> Generator[Dict[str, Any], None, None]:
        """Generator function producing records one at a time."""
        for item in data_list:
            yield item

    @log_report_generation
    def generate_and_export_report(self, data_list: List[Dict[str, Any]], filename: str) -> int:
        """Generates the report one record at a time via a generator and writes to CSV."""
        if not data_list:
            # write empty structure or write headers
            return 0
        
        # Determine headers from the data keys
        headers = list(data_list[0].keys())
        
        count = 0
        try:
            with open(filename, mode='w', newline='', encoding='utf-8') as file:
                writer = csv.DictWriter(file, fieldnames=headers)
                writer.writeheader()
                
                # Fetching one record at a time from generator
                gen = self.record_generator(data_list)
                for record in gen:
                    writer.writerow(record)
                    count += 1
            return count
        except IOError as e:
            print(f"[ERROR] Failed to write report file: {e}")
            return 0

    def __str__(self) -> str:
        return f"Report {self.report_id} [{self.report_type}] generated on {self.generated_date}"

    def __repr__(self) -> str:
        return f"Report(id={self.report_id}, type={self.report_type})"

import json
import os
from typing import Dict, List, Any

class DataManager:
    """Manages loading and saving application state databases from/to JSON files."""

    @staticmethod
    def load_json(filepath: str, default_data: Any) -> Any:
        """Loads data from a JSON file, or returns default value if file doesn't exist."""
        if not os.path.exists(filepath):
            # Save default data initially
            DataManager.save_json(filepath, default_data)
            return default_data
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError) as e:
            print(f"[WARN] Error loading {filepath}: {e}. Initializing with empty state.")
            return default_data

    @staticmethod
    def save_json(filepath: str, data: Any) -> bool:
        """Saves data to a JSON file."""
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=4)
            return True
        except IOError as e:
            print(f"[ERROR] Error saving {filepath}: {e}")
            return False

    @staticmethod
    def get_backup_path(filepath: str) -> str:
        return filepath + ".bak"

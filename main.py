import datetime
import os
import sys

# Import core modules
from event_management_system import EventManagementSystem
from participant import Participant
from organizer import Organizer
from venue import Venue
from schedule import Schedule
from certificate import Certificate
from report import Report
from utilities import (
    parse_date,
    validate_phone,
    validate_email,
    IncorrectUserInputError,
    EventManagementSystemError
)

def clear_screen() -> None:
    pass # Non-destructive, standard console outputs preferred

def display_menu() -> None:
    print("\n" + "=" * 50)
    print("      EVENT MANAGEMENT SYSTEM (PYTHON OOP) ")
    print("=" * 50)
    print(" 1. Participant Management")
    print(" 2. Event Management")
    print(" 3. Organizer Management")
    print(" 4. Venue Management")
    print(" 5. Registration Management")
    print(" 6. Payment Management")
    print(" 7. Schedule Management")
    print(" 8. Certificate Generation")
    print(" 9. Report & Statistics Generation")
    print(" 10. Save System Databases")
    print(" 11. Load System Databases")
    print(" 12. Exit / Quit")
    print("=" * 50)

def main() -> None:
    system = EventManagementSystem()

    # Automate database load initially
    print("[INIT] Searching for existing databases...")
    try:
        system.load_state()
        print(f"[INIT] Loaded state successfully: {len(system.events)} events, {len(system.participants)} participants, {len(system.organizers)} organizers.")
    except Exception as e:
        print(f"[INIT] Starting with clean slate database: {e}")

    while True:
        display_menu()
        try:
            choice = input("Enter choice (1-12): ").strip()
            if not choice:
                continue

            if choice == "1":
                # Participant Management Submenu
                print("\n--- Participant Management ---")
                print("1. Add Participant")
                print("2. View All Participants (Sorted by Name)")
                print("3. View All Participants (Sorted by Registration Count - Lambda)")
                print("4. Search Participant Details")
                sub_choice = input("Select sub-option (1-4): ").strip()
                
                if sub_choice == "1":
                    pid = input("Enter ID (e.g. P-001): ").strip()
                    if not pid:
                        raise IncorrectUserInputError("ID cannot be empty.")
                    # Check unique
                    if any(p.person_id == pid for p in system.participants):
                        raise IncorrectUserInputError("Participant ID already exists.")

                    name = input("Enter Name: ").strip()
                    email = validate_email(input("Enter Email: "))
                    phone = validate_phone(input("Enter Mobile Number: "))
                    
                    participant = Participant(pid, name, email, phone)
                    system.participants.append(participant)
                    print(f"\n[SUCCESS] Participant '{name}' added successfully.")

                elif sub_choice == "2":
                    if not system.participants:
                        print("\nNo participants registered in the system.")
                    else:
                        print("\n--- Participants list (Alphabetical) ---")
                        for idx, p in enumerate(sorted(system.participants, key=lambda x: x.name), 1):
                            print(f"{idx}. ID: {p.participant_id} | Name: {p.name} | Registered For: {len(p.registered_events)} events")

                elif sub_choice == "3":
                    # Lambda Sorting demo
                    if not system.participants:
                        print("\nNo participants registered.")
                    else:
                        # Sorting participants by registration count using LAMBDA
                        sorted_parts = sorted(system.participants, key=lambda p: len(p.registered_events), reverse=True)
                        print("\n--- Participants list (Sorted by Registration count - Lambda) ---")
                        for idx, p in enumerate(sorted_parts, 1):
                            print(f"{idx}. {p.name} (ID: {p.participant_id}) - {len(p.registered_events)} registration(s)")

                elif sub_choice == "4":
                    pid = input("Enter Participant ID: ").strip()
                    part = next((p for p in system.participants if p.participant_id == pid), None)
                    if part:
                        print("\n" + part.display_details())
                    else:
                        print(f"\n[ERROR] Participant '{pid}' not found.")

            elif choice == "2":
                # Event Management Submenu
                print("\n--- Event Management ---")
                print("1. Create New Event")
                print("2. Display All Events (Chronological - Lambda)")
                print("3. Search Event (Recursive search)")
                print("4. View Top Events by Revenue (Lambda)")
                sub_choice = input("Select sub-option (1-4): ").strip()

                if sub_choice == "1":
                    ev_id = input("Enter Event ID (e.g. E-101): ").strip()
                    ev_name = input("Enter Event Name: ").strip()
                    
                    print("Select Category:")
                    for idx, cat in enumerate(EventManagementSystem.ALLOWED_CATEGORIES, 1):
                        print(f"  {idx}. {cat}")
                    cat_idx = int(input("Category Number: ").strip()) - 1
                    category = EventManagementSystem.ALLOWED_CATEGORIES[cat_idx]

                    date_str = input("Enter Date (YYYY-MM-DD): ").strip()
                    # validation
                    parse_date(date_str)

                    print("\nSelect Venue:")
                    v_list = list(system.venues.values())
                    for idx, vn in enumerate(v_list, 1):
                        print(f"  {idx}. {vn.venue_name} (Cap: {vn.capacity}) [ID: {vn.venue_id}]")
                    v_idx = int(input("Venue Number: ").strip()) - 1
                    if not (0 <= v_idx < len(v_list)):
                        raise IncorrectUserInputError("Invalid Venue Choice.")
                    venue_id = v_list[v_idx].venue_id

                    base_fee = float(input("Enter Base Fee ($0 for free): ").strip())
                    slots = int(input("Enter Max Participant Capacity: ").strip())

                    # Add event (decorated with logging)
                    system.add_event(ev_id, ev_name, category, date_str, venue_id, base_fee, slots)

                elif sub_choice == "2":
                    if not system.events:
                        print("\nNo events created yet.")
                    else:
                        # Lambda Sorting demo
                        sorted_events = sorted(system.events, key=lambda e: e.date)
                        print("\n--- Event List (Chronological Order - Lambda) ---")
                        for idx, e in enumerate(sorted_events, 1):
                            vname = system.venues[e.venue_id].venue_name if e.venue_id in system.venues else "Unknown"
                            print(f"{idx}. {e.date} | {e.event_name} ({e.category}) | Fee: ${e.registration_fee:.2f} | Venue: {vname}")

                elif sub_choice == "3":
                    ev_id = input("Enter Event ID to perform Recursive Search: ").strip()
                    # Recursive search demo
                    event = system.recursive_search_event(ev_id)
                    if event:
                        vname = system.venues[event.venue_id].venue_name if event.venue_id in system.venues else "Unknown"
                        print("\n" + event.display_event(vname))
                    else:
                        print(f"\n[ERROR] Event with ID '{ev_id}' not found in database.")

                elif sub_choice == "4":
                    if not system.events:
                        print("\nNo events registered.")
                    else:
                        # Lambda Sorting demo with revenue
                        # Revenue = sum of processed payments for registrations matching this event id
                        def get_event_revenue(ev):
                            matching_reg_ids = [rid for rid, r in system.registrations.items() if r.event_id == ev.event_id]
                            return sum(p.amount for rid, p in system.payments.items() if r.event_id == ev.event_id and p.payment_status == "Processed")

                        sorted_by_revenue = sorted(system.events, key=lambda x: get_event_revenue(x), reverse=True)
                        print("\n--- Top Events by Revenue (Lambda Sorted) ---")
                        for idx, e in enumerate(sorted_by_revenue, 1):
                            print(f"{idx}. {e.event_name} (ID: {e.event_id}) -> Total Revenue: ${get_event_revenue(e):.2f}")

            elif choice == "3":
                # Organizer Management Submenu
                print("\n--- Organizer Management ---")
                print("1. Add Organizer")
                print("2. List Organizers")
                print("3. Assign Organizer to Event")
                sub_choice = input("Select sub-option (1-3): ").strip()

                if sub_choice == "1":
                    oid = input("Enter ID (e.g. O-001): ").strip()
                    if not oid:
                        raise IncorrectUserInputError("ID cannot be empty.")
                    if any(o.person_id == oid for o in system.organizers):
                        raise IncorrectUserInputError("Organizer ID already exists.")

                    name = input("Enter Name: ").strip()
                    email = validate_email(input("Enter Email: "))
                    phone = validate_phone(input("Enter Mobile Number: "))

                    organizer = Organizer(oid, name, email, phone)
                    system.organizers.append(organizer)
                    print(f"\n[SUCCESS] Organizer '{name}' added successfully.")

                elif sub_choice == "2":
                    if not system.organizers:
                        print("\nNo organizers created in the system.")
                    else:
                        print("\n--- Organizers list ---")
                        for idx, o in enumerate(system.organizers, 1):
                            print(f"{idx}. ID: {o.organizer_id} | Name: {o.name} | Assigned Events count: {len(o.assigned_events)}")

                elif sub_choice == "3":
                    if not system.organizers:
                        print("\nNo organizers found. Add one first.")
                        continue
                    if not system.events:
                        print("\nNo events found. Add one first.")
                        continue

                    print("\nSelect Organizer:")
                    for idx, o in enumerate(system.organizers, 1):
                        print(f"  {idx}. {o.name} [ID: {o.organizer_id}]")
                    o_idx = int(input("Select Organizer number: ").strip()) - 1
                    organizer = system.organizers[o_idx]

                    print("\nSelect Event:")
                    for idx, e in enumerate(system.events, 1):
                        print(f"  {idx}. {e.event_name} [ID: {e.event_id}]")
                    e_idx = int(input("Select Event number: ").strip()) - 1
                    event = system.events[e_idx]

                    organizer.assign_event(event.event_id)
                    print(f"\n[SUCCESS] Event '{event.event_name}' successfully assigned to Organizer '{organizer.name}'.")

            elif choice == "4":
                # Venue Management Submenu
                print("\n--- Venue Management ---")
                print("1. List All Venues")
                print("2. Check Venue Availability on Date")
                sub_choice = input("Select sub-option (1-2): ").strip()

                if sub_choice == "1":
                    print("\n--- Venues in the System ---")
                    for idx, v in enumerate(system.venues.values(), 1):
                        status = v.availability_status
                        print(f"{idx}. NAME: {v.venue_name} | ID: {v.venue_id} | Cap: {v.capacity} | Status: {status}")

                elif sub_choice == "2":
                    v_id = input("Enter Venue ID (e.g. V-01): ").strip()
                    if v_id not in system.venues:
                        raise ResourceNotFoundError(f"Venue with ID '{v_id}' not found.")
                    date_str = input("Enter Date to check (YYYY-MM-DD): ").strip()
                    parse_date(date_str)

                    avail = system.venues[v_id].check_availability(date_str)
                    status_text = "AVAILABLE" if avail else "BOOKED/UNAVAILABLE"
                    print(f"\nResult: Venue '{system.venues[v_id].venue_name}' is {status_text} on {date_str}.")

            elif choice == "5":
                # Registration Management
                print("\n--- Registration Management ---")
                print("1. Register Participant for Event (Decorated with logging)")
                print("2. List All Active Registrations")
                sub_choice = input("Select sub-option (1-2): ").strip()

                if sub_choice == "1":
                    if not system.participants:
                        print("\nNo participants in system. Please add a participant first.")
                        continue
                    if not system.events:
                        print("\nNo events in system. Please create an event first.")
                        continue

                    print("\nSelect Participant:")
                    for idx, p in enumerate(system.participants, 1):
                        print(f"  {idx}. {p.name} [ID: {p.participant_id}]")
                    p_idx = int(input("Participant index: ").strip()) - 1
                    part_id = system.participants[p_idx].participant_id

                    print("\nSelect Event:")
                    for idx, e in enumerate(system.events, 1):
                        filled = len(e.participant_ids)
                        print(f"  {idx}. {e.event_name} [ID: {e.event_id}] (Filled: {filled}/{e.capacity})")
                    e_idx = int(input("Event index: ").strip()) - 1
                    event_id = system.events[e_idx].event_id

                    # Dynamic checking before registration
                    system.register_participant_to_event(part_id, event_id)

                elif sub_choice == "2":
                    if not system.registrations:
                        print("\nNo active registrations in system.")
                    else:
                        print("\n--- Active Registrations list ---")
                        for idx, reg in enumerate(system.registrations.values(), 1):
                            pname = next((p.name for p in system.participants if p.participant_id == reg.participant_id), reg.participant_id)
                            ename = next((e.event_name for e in system.events if e.event_id == reg.event_id), reg.event_id)
                            pay = system.payments.get(reg.registration_id)
                            pay_status = pay.payment_status if pay else "N/A"
                            print(f"{idx}. REG-ID: {reg.registration_id} | Participant: {pname} | Event: {ename} | Date: {reg.registration_date} | Payment Status: {pay_status}")

            elif choice == "6":
                # Payment Management
                print("\n--- Payment Management ---")
                print("1. Process Registration Payment (Decorated with logging)")
                print("2. Display Transaction Receipts")
                sub_choice = input("Select sub-option (1-2): ").strip()

                if sub_choice == "1":
                    pending_regs = [rid for rid, p in system.payments.items() if p.payment_status == "Pending"]
                    if not pending_regs:
                        print("\nNo registrations with Pending Payment status found.")
                        continue
                    
                    print("\nSelect Registration with Pending Payment:")
                    for idx, rid in enumerate(pending_regs, 1):
                        reg_obj = system.registrations[rid]
                        pay_obj = system.payments[rid]
                        pname = next((p.name for p in system.participants if p.participant_id == reg_obj.participant_id), "User")
                        ename = next((e.event_name for e in system.events if e.event_id == reg_obj.event_id), "Event")
                        print(f"  {idx}. Reg: {rid} | Person: {pname} | Event: {ename} | Amount Due: ${pay_obj.amount:.2f}")

                    sel_idx = int(input("Index: ").strip()) - 1
                    rid_selected = pending_regs[sel_idx]
                    pay_obj = system.payments[rid_selected]
                    
                    amount_entered = float(input(f"Enter exact Payment Amount (${pay_obj.amount:.2f}): ").strip())
                    
                    system.record_payment(rid_selected, amount_entered)

                elif sub_choice == "2":
                    processed_pays = [p for p in system.payments.values() if p.payment_status == "Processed"]
                    if not processed_pays:
                        print("\nNo processed transaction history in database.")
                    else:
                        print("\n=== All Transaction Receipts ===")
                        for idx, p in enumerate(processed_pays, 1):
                            reg_obj = system.registrations[p.registration_id]
                            pname = next((pt.name for pt in system.participants if pt.participant_id == reg_obj.participant_id), "Participant")
                            ename = next((e.event_name for e in system.events if e.event_id == reg_obj.event_id), "Event")
                            print(p.generate_receipt(pname, ename))
                            print("\n" + "-" * 40)

            elif choice == "7":
                # Schedule Management
                print("\n--- Schedule Management ---")
                print("1. View Schedule for Event")
                print("2. Add/Create Sessions for Event Schedule")
                sub_choice = input("Select sub-option (1-2): ").strip()

                if sub_choice == "1":
                    if not system.events:
                        print("\nNo events available.")
                        continue
                    print("\nSelect Event:")
                    for idx, e in enumerate(system.events, 1):
                        print(f"  {idx}. {e.event_name} [ID: {e.event_id}]")
                    e_idx = int(input("Event index: ").strip()) - 1
                    event = system.events[e_idx]

                    # Find schedule
                    sch = system.schedules.get(event.event_id)
                    if not sch:
                        sch = Schedule(f"SCH-{event.event_id}", event.event_id)
                        system.schedules[event.event_id] = sch

                    print("\n" + sch.display_schedule(event.event_name))

                elif sub_choice == "2":
                    if not system.events:
                        print("\nNo events available.")
                        continue
                    print("\nSelect Event:")
                    for idx, e in enumerate(system.events, 1):
                        print(f"  {idx}. {e.event_name} [ID: {e.event_id}]")
                    e_idx = int(input("Event index: ").strip()) - 1
                    event = system.events[e_idx]

                    sch = system.schedules.get(event.event_id)
                    if not sch:
                        sch = Schedule(f"SCH-{event.event_id}", event.event_id)
                        system.schedules[event.event_id] = sch

                    title = input("Enter Session Title: ").strip()
                    time = input("Enter Session Time Slot (e.g., 09:30 AM - 10:30 AM): ").strip()
                    speaker = input("Enter Session Guest Speaker: ").strip()

                    sch.add_session(time, title, speaker)
                    print(f"\n[SUCCESS] Added session '{title}' successfully to '{event.event_name}' schedule.")

            elif choice == "8":
                # Certificate Generation
                print("\n--- Certificate Generation ---")
                print("1. Generate Certificate for Registration ID")
                print("2. Verify a Certificate Credential")
                sub_choice = input("Select sub-option (1-2): ").strip()

                if sub_choice == "1":
                    if not system.registrations:
                        print("\nNo registered participants found.")
                        continue
                    
                    print("\nSelect Registration Record:")
                    for idx, r in enumerate(system.registrations.values(), 1):
                        pname = next((pt.name for pt in system.participants if pt.participant_id == r.participant_id), "User")
                        ename = next((et.event_name for et in system.events if et.event_id == r.event_id), "Event")
                        print(f"  {idx}. Reg ID: {r.registration_id} | Name: {pname} | Event: {ename}")

                    sel_idx = int(input("Index: ").strip()) - 1
                    reg_obj = list(system.registrations.values())[sel_idx]

                    cert = system.certificates.get(reg_obj.registration_id)
                    if not cert:
                        # Generate dynamically
                        pname = next((pt.name for pt in system.participants if pt.participant_id == reg_obj.participant_id), "User")
                        ename = next((et.event_name for et in system.events if et.event_id == reg_obj.event_id), "Event")
                        cert_id = f"CERT-{reg_obj.registration_id}"
                        cert = Certificate(cert_id, pname, ename)
                        system.certificates[reg_obj.registration_id] = cert

                    print(cert.generate_certificate())

                elif sub_choice == "2":
                    cert_id = input("Enter Certificate Credential ID: ").strip()
                    found = False
                    for cert in system.certificates.values():
                        if cert.verify_certificate(cert_id):
                            found = True
                            print(f"\n[VERIFIED] This certificate credential is AUTHENTIC!")
                            print(f"  Holder    : {cert.participant_name}")
                            print(f"  Event     : {cert.event_name}")
                            print(f"  Issue Date: {cert.issue_date}")
                            break
                    if not found:
                        print("\n[FAILED] Verification failed. Certificate credential ID not found.")

            elif choice == "9":
                # Reports Generation & List Comprehensions Demonstration
                print("\n--- Reports & Stats Submenu ---")
                print("1. View dynamic operations statistics (Class Method)")
                print("2. Generate Event Analytics Report CSV (Uses Generator)")
                print("3. Generate Participant Enrollment CSV (Uses Generator)")
                print("4. View Upcoming Events (List Comprehension)")
                print("5. View Participants registered in at least 1 event (List Comprehension)")
                sub_choice = input("Select sub-option (1-5): ").strip()

                if sub_choice == "1":
                    stats = EventManagementSystem.generate_statistics(system)
                    print("\n=========================================")
                    print("         DYNAMIC STATISTICS (OOP)        ")
                    print("=========================================")
                    print(f"Total Registered Events       : {stats['total_events']}")
                    print(f"Total Database Participants  : {stats['total_participants']}")
                    print(f"Total Completed Enrollments  : {stats['total_registrations']}")
                    print(f"Total Settled Revenue         : ${stats['total_revenue']:.2f}")
                    print(f"Selectable System Venues      : {stats['venues_count']}")
                    print("Events by category distribution:")
                    for cat, cnt in stats["category_distribution"].items():
                        print(f"  - {cat}: {cnt}")
                    print("=========================================")

                elif sub_choice == "2":
                    # Generate event CSV report
                    if not system.events:
                        print("\nNo events database exists. Add one first.")
                        continue
                    
                    # Prepare list dictionaries to process with generator
                    rep_data = []
                    for e in system.events:
                        matching_regs = sum(1 for r in system.registrations.values() if r.event_id == e.event_id)
                        processed_rev = sum(p.amount for p in system.payments.values() if p.payment_status == "Processed" and system.registrations[p.registration_id].event_id == e.event_id)
                        rep_data.append({
                            "event_id": e.event_id,
                            "event_name": e.event_name,
                            "category": e.category,
                            "date": e.date,
                            "capacity": e.capacity,
                            "enrolled_participants": matching_regs,
                            "revenue_collected": processed_rev
                        })
                    
                    rep_obj = Report("REP-E01", "Event")
                    count = rep_obj.generate_and_export_report(rep_data, "event_report.csv")
                    # Also export revenue report
                    rev_obj = Report("REP-R01", "Revenue")
                    rev_obj.generate_and_export_report(rep_data, "revenue_report.csv")
                    print(f"\n[SUCCESS] Reports exported successfully: 'event_report.csv' and 'revenue_report.csv' ({count} records processed).")

                elif sub_choice == "3":
                    # Generate participants CSV report
                    if not system.participants:
                        print("\nNo participants database exists.")
                        continue

                    rep_data = []
                    for p in system.participants:
                        rep_data.append({
                            "participant_id": p.participant_id,
                            "name": p.name,
                            "email": p.email,
                            "mobile": p.mobile_number,
                            "total_registered_events": len(p.registered_events)
                        })

                    rep_obj = Report("REP-P01", "Participant")
                    count = rep_obj.generate_and_export_report(rep_data, "participant_report.csv")
                    
                    # Venue CSV report
                    v_raw = []
                    for v in system.venues.values():
                        v_raw.append({
                            "venue_id": v.venue_id,
                            "venue_name": v.venue_name,
                            "max_capacity": v.capacity,
                            "bookings_count": len(v.bookings)
                        })
                    venue_rep = Report("REP-V01", "Venue")
                    venue_rep.generate_and_export_report(v_raw, "venue_report.csv")

                    print(f"\n[SUCCESS] Reports generated: 'participant_report.csv' and 'venue_report.csv' ({count} participants).")

                elif sub_choice == "4":
                    today = datetime.datetime.now().strftime("%Y-%m-%d")
                    # Upcoming events list comprehension
                    upcoming = [e for e in system.events if e.date >= today]
                    print(f"\n--- Upcoming Events (Today is {today}) (List Comprehension) ---")
                    if not upcoming:
                        print("None matches.")
                    else:
                        for idx, e in enumerate(upcoming, 1):
                            print(f"{idx}. {e.event_name} on {e.date} (slots available: {e.capacity - len(e.participant_ids)})")

                elif sub_choice == "5":
                    # Registered participants list comprehension
                    registered_only = [p for p in system.participants if len(p.registered_events) > 0]
                    print("\n--- Currently Enrolled Participants (List Comprehension) ---")
                    if not registered_only:
                        print("No participants have registered for any events yet.")
                    else:
                        for idx, p in enumerate(registered_only, 1):
                            events_enrolled = ", ".join(p.registered_events)
                            print(f"{idx}. {p.name} [ID: {p.participant_id}] registered for: [{events_enrolled}]")

            elif choice == "10":
                # Save Data
                ok = system.save_state()
                if ok:
                    print("\n[SUCCESS] All system databases successfully saved to JSON local files.")
                else:
                    print("\n[ERROR] Databases serialization failed.")

            elif choice == "11":
                # Load Data
                system.load_state()
                print(f"\n[SUCCESS] Databases successfully re-loaded into system state: {len(system.events)} events, {len(system.participants)} participants, and {len(system.organizers)} organizers.")

            elif choice == "12":
                print("\n[EXIT] Thank you for using the Event Management System. Saving state before exit...")
                system.save_state()
                print("Exit clean. Goodbye!")
                break
            else:
                raise IncorrectUserInputError("Invalid option chosen. Select from menu options (1-12).")
        
        except ValueError as e:
            print(f"\n[ERROR] Value error: {e}. Check input formats.")
        except EventManagementSystemError as e:
            print(f"\n[ERROR] Business constraint broken: {e}")
        except Exception as e:
            print(f"\n[ERROR] General Exception occurred: {e}")

if __name__ == "__main__":
    main()

import { useState, useEffect } from "react";
import "./style.css";

const TOTAL_SEATS = 50;
const FIXED_SEATS = 40;
const BASE_BUFFER = 10;
const CUT_OFF_HOUR = 15; // 3PM

const holidays = ["2026-01-26", "2026-08-15"];

const generateSeats = () => {
  let seats = [];
  for (let i = 1; i <= TOTAL_SEATS; i++) {
    seats.push({
      id: i,
      type: i <= FIXED_SEATS ? "fixed" : "buffer",
      bookedBy: null,
      isAutoAllocated: false,
    });
  }
  return seats;
};

const generateQuats = () => {
  let quats = [];
  for (let i = 1; i <= 10; i++) {
    quats.push({
      id: i,
      name: "Q" + i,
      batch: i <= 5 ? 1 : 2,
    });
  }
  return quats;
};

export default function App() {
  const [seats, setSeats] = useState(generateSeats());
  const [quats] = useState(generateQuats());
  const [selectedQuat, setSelectedQuat] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  // Week type calculation
  const getWeekType = (date) => {
    const d = new Date(date);
    const firstJan = new Date(d.getFullYear(), 0, 1);
    const days = Math.floor((d - firstJan) / (24 * 60 * 60 * 1000));
    const week = Math.ceil((days + firstJan.getDay() + 1) / 7);
    return week % 2 === 0 ? 2 : 1;
  };

  // Batch in office logic
  const isBatchInOffice = (quat, date) => {
    const weekType = getWeekType(date);
    const day = new Date(date).getDay(); // 0=Sun, 1=Mon ...

    if (quat.batch === 1) {
      return (weekType === 1 && day >= 1 && day <= 3) || (weekType === 2 && day >= 2 && day <= 5);
    } else if (quat.batch === 2) {
      return (weekType === 1 && day >= 2 && day <= 5) || (weekType === 2 && day >= 1 && day <= 3);
    }
    return false;
  };

  const validateBooking = (seatType) => {
    if (!selectedDate) return "Select date";
    if (!selectedQuat) return "Select Quat";

    const now = new Date();
    const bookingDate = new Date(selectedDate);

    // ❌ If booking for today, check current time
    const isToday = bookingDate.toDateString() === now.toDateString();
    if (isToday && now.getHours() < CUT_OFF_HOUR) {
      return "Cannot book before 3:00 PM today";
    }

    const day = bookingDate.getDay();

    // Weekend
    if (day === 0 || day === 6) return "Booking not allowed on weekends";

    // Holidays
    if (holidays.includes(selectedDate)) return "Holiday booking not allowed";

    // Batch in office restriction for buffer seats
    if (seatType === "buffer" && isBatchInOffice(selectedQuat, selectedDate))
      return "Cannot book buffer seats while you are in office";

    return null;
  };

  // Auto allocate fixed seats
  useEffect(() => {
    if (!selectedDate) return;
    let updatedSeats = generateSeats();
    for (let i = 0; i < FIXED_SEATS; i++) {
      updatedSeats[i] = {
        ...updatedSeats[i],
        bookedBy: "Employee-" + (i + 1),
        isAutoAllocated: true,
      };
    }
    setSeats(updatedSeats);
  }, [selectedDate]);

  // Dynamic buffer seats
  const vacantFixedSeats = seats.filter(s => s.type === "fixed" && !s.bookedBy).length;
  const availableBufferSeats = BASE_BUFFER + vacantFixedSeats;
  const currentBufferBooked = seats.filter(s => s.type === "buffer" && s.bookedBy).length;

  const bookSeat = (seatId) => {
    const seat = seats.find(s => s.id === seatId);
    const error = validateBooking(seat.type);
    if (error) { alert(error); return; }

    if (seat.type === "buffer" && currentBufferBooked >= availableBufferSeats) {
      alert("No buffer seats available");
      return;
    }

    setSeats(prev =>
      prev.map(s => s.id === seatId ? { ...s, bookedBy: selectedQuat.name, isAutoAllocated: false } : s)
    );
  };

  const markAbsent = (seatId) => {
    setSeats(prev =>
      prev.map(s => s.id === seatId ? { ...s, bookedBy: null, isAutoAllocated: false } : s)
    );
  };

  // Week schedule view
  const weekType = selectedDate ? getWeekType(selectedDate) : null;
  const weekSchedule = weekType ? {
    "Monday-Wednesday": (weekType === 1 ? "Batch 1 in office" : "Batch 2 in office"),
    "Thursday-Friday": (weekType === 1 ? "Batch 2 in office" : "Batch 1 in office")
  } : null;

  const totalBooked = seats.filter(s => s.bookedBy).length;
  const totalAvailable = seats.filter(s => !s.bookedBy).length;

  return (
    <div className="container">
      <h1>Seat Booking System</h1>

      <div className="controls">
        <select onChange={(e) => setSelectedQuat(quats.find(q => q.id == e.target.value))}>
          <option value="">Select Quat</option>
          {quats.map(q => (
            <option key={q.id} value={q.id}>
              {q.name} (Batch {q.batch})
            </option>
          ))}
        </select>

        <input type="date" onChange={e => setSelectedDate(e.target.value)} />
      </div>

      {selectedDate && (
        <div className="week-view">
          <h2>Week Allocation View</h2>
          <div className="schedule-box">
            <p data-day="Monday-Wednesday">{weekSchedule["Monday-Wednesday"]}</p>
            <p data-day="Thursday-Friday">{weekSchedule["Thursday-Friday"]}</p>
          </div>
          <div className="summary-box">
            <p>Total Seats: 50</p>
            <p>Booked Seats: {totalBooked}</p>
            <p>Available Seats: {totalAvailable}</p>
            <p>Available Buffer: {availableBufferSeats}</p>
          </div>
        </div>
      )}

      <div className="seat-grid">
        {seats.map(seat => (
          <div key={seat.id} className={`seat ${seat.type} ${seat.bookedBy ? "booked" : "vacant"}`}>
            <p>S{seat.id}</p>
            {seat.bookedBy ? (
              <>
                <small>{seat.bookedBy}</small>
                {seat.isAutoAllocated && <button onClick={() => markAbsent(seat.id)}>Mark Absent</button>}
              </>
            ) : (
              <button onClick={() => bookSeat(seat.id)}>Book</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];
const STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

// The visit moves one step at a time.
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

// fee = consultationFee, or 80% of it for a video visit (nearest rupee)
function computeFee(consultationFee, visitType) {
  return Math.round(consultationFee * (visitType === 'video' ? 0.8 : 1));
}

module.exports = { TIME_SLOTS, VISIT_TYPES, STATUSES, NEXT_STATUS, computeFee };

import mongoose from 'mongoose';

const slaLogSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  dcaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DCA',
    required: true
  },
  assignedAt: {
    type: Date,
    required: true
  },
  slaDeadline: {
    type: Date,
    required: true
  },
  breachedAt: {
    type: Date,
    default: null
  },
  breached: {
    type: Boolean,
    default: false
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  daysTaken: {
    type: Number,
    default: 0
  },
  escalated: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('SLALog', slaLogSchema);

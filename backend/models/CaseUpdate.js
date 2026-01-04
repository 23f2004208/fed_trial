import mongoose from 'mongoose';

const caseUpdateSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  previousStatus: {
    type: String,
    required: true
  },
  newStatus: {
    type: String,
    required: true
  },
  remarks: {
    type: String,
    default: ''
  },
  recoveryAmount: {
    type: Number,
    default: 0
  },
  actionTaken: {
    type: String,
    default: ''
  },
  nextFollowUpDate: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('CaseUpdate', caseUpdateSchema);

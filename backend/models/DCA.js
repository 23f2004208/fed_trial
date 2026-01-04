import mongoose from 'mongoose';

const dcaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  contactPerson: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ''
  },
  performanceRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalAssignedCases: {
    type: Number,
    default: 0
  },
  totalRecoveredCases: {
    type: Number,
    default: 0
  },
  totalRecoveredAmount: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate success rate
dcaSchema.virtual('successRate').get(function() {
  if (this.totalAssignedCases === 0) return 0;
  return ((this.totalRecoveredCases / this.totalAssignedCases) * 100).toFixed(2);
});

dcaSchema.set('toJSON', { virtuals: true });
dcaSchema.set('toObject', { virtuals: true });

export default mongoose.model('DCA', dcaSchema);

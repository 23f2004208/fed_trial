import mongoose from 'mongoose';

const caseSchema = new mongoose.Schema({
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  customerEmail: {
    type: String,
    default: ''
  },
  customerPhone: {
    type: String,
    default: ''
  },
  amountDue: {
    type: Number,
    required: true,
    min: 0
  },
  agingDays: {
    type: Number,
    required: true,
    min: 0
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 50
  },
  priorityScore: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Open', 'In-Progress', 'Closed', 'Recovered', 'Written-Off'],
    default: 'Open'
  },
  assignedDCA: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DCA',
    default: null
  },
  assignedAt: {
    type: Date,
    default: null
  },
  slaDays: {
    type: Number,
    default: 30
  },
  slaBreached: {
    type: Boolean,
    default: false
  },
  escalated: {
    type: Boolean,
    default: false
  },
  recoveredAmount: {
    type: Number,
    default: 0
  },
  closedAt: {
    type: Date,
    default: null
  },
  remarks: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate priority score before saving
caseSchema.pre('save', function(next) {
  this.priorityScore = (this.amountDue * 0.4) + (this.agingDays * 0.3) + (this.riskScore * 0.3);
  
  // Check SLA breach
  if (this.assignedAt && this.status !== 'Closed' && this.status !== 'Recovered') {
    const daysSinceAssignment = Math.floor((Date.now() - this.assignedAt) / (1000 * 60 * 60 * 24));
    this.slaBreached = daysSinceAssignment > this.slaDays;
  }
  
  this.updatedAt = Date.now();
  next();
});

// Virtual for days since assignment
caseSchema.virtual('daysSinceAssignment').get(function() {
  if (!this.assignedAt) return 0;
  return Math.floor((Date.now() - this.assignedAt) / (1000 * 60 * 60 * 24));
});

caseSchema.set('toJSON', { virtuals: true });
caseSchema.set('toObject', { virtuals: true });

export default mongoose.model('Case', caseSchema);

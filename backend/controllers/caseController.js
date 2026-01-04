import Case from '../models/Case.js';
import CaseUpdate from '../models/CaseUpdate.js';
import SLALog from '../models/SLALog.js';
import DCA from '../models/DCA.js';

// @desc    Get all cases
// @route   GET /api/cases
// @access  Private
export const getAllCases = async (req, res) => {
  try {
    const { status, assignedDCA, search } = req.query;
    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by assigned DCA
    if (assignedDCA) {
      query.assignedDCA = assignedDCA;
    }

    // Search by case number or customer name
    if (search) {
      query.$or = [
        { caseNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } }
      ];
    }

    // If DCA user, only show their assigned cases
    if (req.user.role === 'dca' && req.user.dcaId) {
      query.assignedDCA = req.user.dcaId;
    }

    const cases = await Case.find(query)
      .populate('assignedDCA', 'name contactPerson')
      .populate('createdBy', 'name email')
      .sort({ priorityScore: -1, createdAt: -1 });

    res.json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single case
// @route   GET /api/cases/:id
// @access  Private
export const getCaseById = async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id)
      .populate('assignedDCA')
      .populate('createdBy', 'name email');

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // Get case updates
    const updates = await CaseUpdate.find({ caseId: caseData._id })
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ case: caseData, updates });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new case
// @route   POST /api/cases
// @access  Private (Admin)
export const createCase = async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, amountDue, agingDays, riskScore, slaDays, remarks } = req.body;

    // Generate case number
    const caseCount = await Case.countDocuments();
    const caseNumber = `FDX-${Date.now()}-${String(caseCount + 1).padStart(5, '0')}`;

    const newCase = await Case.create({
      caseNumber,
      customerName,
      customerEmail,
      customerPhone,
      amountDue,
      agingDays,
      riskScore: riskScore || 50,
      slaDays: slaDays || 30,
      remarks,
      createdBy: req.user._id
    });

    res.status(201).json(newCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Assign case to DCA
// @route   PUT /api/cases/:id/assign
// @access  Private (Admin)
export const assignCase = async (req, res) => {
  try {
    const { dcaId } = req.body;

    const caseData = await Case.findById(req.params.id);
    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const dca = await DCA.findById(dcaId);
    if (!dca) {
      return res.status(404).json({ message: 'DCA not found' });
    }

    // Update case
    caseData.assignedDCA = dcaId;
    caseData.assignedAt = Date.now();
    caseData.status = 'In-Progress';
    await caseData.save();

    // Update DCA stats
    dca.totalAssignedCases += 1;
    await dca.save();

    // Create SLA log
    await SLALog.create({
      caseId: caseData._id,
      dcaId: dcaId,
      assignedAt: caseData.assignedAt,
      slaDeadline: new Date(Date.now() + caseData.slaDays * 24 * 60 * 60 * 1000)
    });

    const updatedCase = await Case.findById(caseData._id).populate('assignedDCA');
    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update case status
// @route   PUT /api/cases/:id/status
// @access  Private
export const updateCaseStatus = async (req, res) => {
  try {
    const { status, remarks, recoveryAmount, actionTaken, nextFollowUpDate } = req.body;

    const caseData = await Case.findById(req.params.id);
    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const previousStatus = caseData.status;

    // Update case
    caseData.status = status;
    if (remarks) caseData.remarks = remarks;
    if (recoveryAmount) caseData.recoveredAmount += recoveryAmount;

    if (status === 'Closed' || status === 'Recovered') {
      caseData.closedAt = Date.now();

      // Update DCA stats if recovered
      if (status === 'Recovered' && caseData.assignedDCA) {
        const dca = await DCA.findById(caseData.assignedDCA);
        if (dca) {
          dca.totalRecoveredCases += 1;
          dca.totalRecoveredAmount += caseData.recoveredAmount;
          await dca.save();
        }

        // Update SLA log
        const slaLog = await SLALog.findOne({ caseId: caseData._id, resolvedAt: null });
        if (slaLog) {
          slaLog.resolvedAt = Date.now();
          slaLog.daysTaken = Math.floor((slaLog.resolvedAt - slaLog.assignedAt) / (1000 * 60 * 60 * 24));
          await slaLog.save();
        }
      }
    }

    await caseData.save();

    // Create case update log
    await CaseUpdate.create({
      caseId: caseData._id,
      updatedBy: req.user._id,
      previousStatus,
      newStatus: status,
      remarks,
      recoveryAmount: recoveryAmount || 0,
      actionTaken: actionTaken || '',
      nextFollowUpDate: nextFollowUpDate || null
    });

    const updatedCase = await Case.findById(caseData._id).populate('assignedDCA');
    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update case
// @route   PUT /api/cases/:id
// @access  Private (Admin)
export const updateCase = async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id);
    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    Object.assign(caseData, req.body);
    await caseData.save();

    const updatedCase = await Case.findById(caseData._id).populate('assignedDCA');
    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete case
// @route   DELETE /api/cases/:id
// @access  Private (Admin)
export const deleteCase = async (req, res) => {
  try {
    const caseData = await Case.findById(req.params.id);
    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    await Case.findByIdAndDelete(req.params.id);
    res.json({ message: 'Case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

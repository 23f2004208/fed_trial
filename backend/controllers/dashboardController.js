import Case from '../models/Case.js';
import DCA from '../models/DCA.js';
import SLALog from '../models/SLALog.js';

// @desc    Get admin dashboard metrics
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
export const getAdminDashboard = async (req, res) => {
  try {
    // Total cases
    const totalCases = await Case.countDocuments();
    
    // Total overdue amount
    const totalOverdueResult = await Case.aggregate([
      { $match: { status: { $nin: ['Closed', 'Recovered'] } } },
      { $group: { _id: null, total: { $sum: '$amountDue' } } }
    ]);
    const totalOverdueAmount = totalOverdueResult.length > 0 ? totalOverdueResult[0].total : 0;

    // Total recovered amount
    const totalRecoveredResult = await Case.aggregate([
      { $match: { status: { $in: ['Closed', 'Recovered'] } } },
      { $group: { _id: null, total: { $sum: '$recoveredAmount' } } }
    ]);
    const totalRecoveredAmount = totalRecoveredResult.length > 0 ? totalRecoveredResult[0].total : 0;

    // Recovery rate
    const recoveryRate = totalOverdueAmount > 0 
      ? ((totalRecoveredAmount / (totalOverdueAmount + totalRecoveredAmount)) * 100).toFixed(2)
      : 0;

    // SLA compliance
    const totalSLACases = await SLALog.countDocuments();
    const breachedCases = await SLALog.countDocuments({ breached: true });
    const slaCompliance = totalSLACases > 0 
      ? (((totalSLACases - breachedCases) / totalSLACases) * 100).toFixed(2)
      : 100;

    // Case status distribution
    const casesByStatus = await Case.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Case aging distribution
    const agingDistribution = await Case.aggregate([
      {
        $match: { status: { $nin: ['Closed', 'Recovered'] } }
      },
      {
        $bucket: {
          groupBy: '$agingDays',
          boundaries: [0, 30, 60, 90, 180, 365, 1000],
          default: '365+',
          output: {
            count: { $sum: 1 },
            totalAmount: { $sum: '$amountDue' }
          }
        }
      }
    ]);

    // Top performing DCAs
    const topDCAs = await DCA.find({ active: true })
      .sort({ totalRecoveredAmount: -1 })
      .limit(5)
      .select('name totalRecoveredCases totalAssignedCases totalRecoveredAmount');

    // Recent cases
    const recentCases = await Case.find()
      .populate('assignedDCA', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    // Cases by priority
    const highPriorityCases = await Case.countDocuments({ 
      priorityScore: { $gte: 60 },
      status: { $nin: ['Closed', 'Recovered'] }
    });

    res.json({
      summary: {
        totalCases,
        totalOverdueAmount,
        totalRecoveredAmount,
        recoveryRate,
        slaCompliance,
        highPriorityCases
      },
      casesByStatus,
      agingDistribution,
      topDCAs,
      recentCases
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get DCA dashboard metrics
// @route   GET /api/dashboard/dca
// @access  Private (DCA)
export const getDCADashboard = async (req, res) => {
  try {
    if (!req.user.dcaId) {
      return res.status(400).json({ message: 'No DCA associated with this user' });
    }

    const dcaId = req.user.dcaId;

    // DCA info
    const dca = await DCA.findById(dcaId);

    // Assigned cases
    const assignedCases = await Case.find({ assignedDCA: dcaId })
      .sort({ priorityScore: -1 });

    // Open cases
    const openCases = await Case.countDocuments({ 
      assignedDCA: dcaId, 
      status: { $in: ['Open', 'In-Progress'] } 
    });

    // Recovered cases
    const recoveredCases = await Case.countDocuments({ 
      assignedDCA: dcaId, 
      status: 'Recovered' 
    });

    // Total assigned amount
    const assignedAmountResult = await Case.aggregate([
      { $match: { assignedDCA: dcaId } },
      { $group: { _id: null, total: { $sum: '$amountDue' } } }
    ]);
    const totalAssignedAmount = assignedAmountResult.length > 0 ? assignedAmountResult[0].total : 0;

    // SLA status
    const slaBreached = await Case.countDocuments({ 
      assignedDCA: dcaId, 
      slaBreached: true,
      status: { $nin: ['Closed', 'Recovered'] }
    });

    res.json({
      dca,
      summary: {
        openCases,
        recoveredCases,
        totalAssignedCases: dca.totalAssignedCases,
        totalRecoveredAmount: dca.totalRecoveredAmount,
        totalAssignedAmount,
        slaBreached,
        successRate: dca.successRate
      },
      assignedCases: assignedCases.slice(0, 20) // Latest 20 cases
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

import DCA from '../models/DCA.js';

// @desc    Get all DCAs
// @route   GET /api/dcas
// @access  Private
export const getAllDCAs = async (req, res) => {
  try {
    const dcas = await DCA.find({ active: true }).sort({ name: 1 });
    res.json(dcas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single DCA
// @route   GET /api/dcas/:id
// @access  Private
export const getDCAById = async (req, res) => {
  try {
    const dca = await DCA.findById(req.params.id);
    if (!dca) {
      return res.status(404).json({ message: 'DCA not found' });
    }
    res.json(dca);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new DCA
// @route   POST /api/dcas
// @access  Private (Admin)
export const createDCA = async (req, res) => {
  try {
    const { name, contactPerson, email, phone, location } = req.body;

    const dcaExists = await DCA.findOne({ $or: [{ email }, { name }] });
    if (dcaExists) {
      return res.status(400).json({ message: 'DCA with this name or email already exists' });
    }

    const dca = await DCA.create({
      name,
      contactPerson,
      email,
      phone,
      location: location || ''
    });

    res.status(201).json(dca);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update DCA
// @route   PUT /api/dcas/:id
// @access  Private (Admin)
export const updateDCA = async (req, res) => {
  try {
    const dca = await DCA.findById(req.params.id);
    if (!dca) {
      return res.status(404).json({ message: 'DCA not found' });
    }

    Object.assign(dca, req.body);
    await dca.save();

    res.json(dca);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete DCA
// @route   DELETE /api/dcas/:id
// @access  Private (Admin)
export const deleteDCA = async (req, res) => {
  try {
    const dca = await DCA.findById(req.params.id);
    if (!dca) {
      return res.status(404).json({ message: 'DCA not found' });
    }

    dca.active = false;
    await dca.save();

    res.json({ message: 'DCA deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

import express from 'express';
import mongoose from 'mongoose';
import Report from '../models/Report.js';

const router = express.Router();

// Escape regex special characters for safe case-insensitive search
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/reports — retrieve all reports with optional search, type filter, and sort
router.get('/', async (req, res, next) => {
  try {
    const { search = '', type = 'All', sort = 'newest' } = req.query;
    const filter = {};

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      filter.itemName = { $regex: escapeRegex(trimmedSearch), $options: 'i' };
    }

    if (type === 'Lost' || type === 'Found') {
      filter.reportType = type;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      dateDesc: { date: -1, createdAt: -1 },
      dateAsc: { date: 1, createdAt: -1 },
      nameAsc: { itemName: 1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    const [reports, totalAll, totalLost, totalFound] = await Promise.all([
      Report.find(filter).sort(sortQuery).lean(),
      Report.countDocuments(),
      Report.countDocuments({ reportType: 'Lost' }),
      Report.countDocuments({ reportType: 'Found' }),
    ]);

    res.json({
      reports,
      stats: {
        total: totalAll,
        lost: totalLost,
        found: totalFound,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/reports — create a new lost or found report
router.post('/', async (req, res, next) => {
  try {
    const { itemName, description, location, date, reportType } = req.body ?? {};

    const errors = {};
    if (!itemName || !String(itemName).trim()) {
      errors.itemName = 'Item name is required.';
    }
    if (!description || !String(description).trim()) {
      errors.description = 'Description is required.';
    }
    if (!location || !String(location).trim()) {
      errors.location = 'Location is required.';
    }
    if (!date) {
      errors.date = 'Date is required.';
    } else {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.date = 'Please provide a valid date.';
      }
    }
    if (reportType !== 'Lost' && reportType !== 'Found') {
      errors.reportType = 'Report type must be Lost or Found.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      });
    }

    const report = await Report.create({
      itemName: String(itemName).trim(),
      description: String(description).trim(),
      location: String(location).trim(),
      date: new Date(date),
      reportType,
    });

    res.status(201).json({
      message: `${reportType} report for "${report.itemName}" has been posted.`,
      report,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/reports/:id — remove a report when returned or no longer needed
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID format.' });
    }

    const deleted = await Report.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Report not found. It may have already been removed.' });
    }

    res.json({
      message: `Report for "${deleted.itemName}" was removed from the board.`,
      id: deleted._id,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

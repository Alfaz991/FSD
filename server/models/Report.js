import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Item name is required.'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters.'],
      maxlength: [80, 'Item name cannot exceed 80 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [8, 'Please add a short description (at least 8 characters).'],
      maxlength: [500, 'Description cannot exceed 500 characters.'],
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters.'],
      maxlength: [100, 'Location cannot exceed 100 characters.'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required.'],
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required.'],
      enum: {
        values: ['Lost', 'Found'],
        message: 'Report type must be either Lost or Found.',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

reportSchema.index({ itemName: 1 });
reportSchema.index({ reportType: 1, date: -1 });

const Report = mongoose.model('Report', reportSchema);

export default Report;

import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  FilePlus2,
  MapPin,
  Package,
  SearchX,
  Send,
  Sparkles,
} from 'lucide-react';
import { getTodayInputValue } from '../utils.js';

const INITIAL_FORM = () => ({
  reportType: 'Lost',
  itemName: '',
  description: '',
  location: '',
  date: getTodayInputValue(),
});

const LOCATION_SUGGESTIONS = [
  'Central Library',
  'Student Union Cafeteria',
  'Science Block',
  'Engineering Quad',
  'Main Auditorium',
  'Sports Complex',
];

function validateClient(values) {
  const errors = {};
  const name = values.itemName.trim();
  const desc = values.description.trim();
  const loc = values.location.trim();

  if (!values.reportType || (values.reportType !== 'Lost' && values.reportType !== 'Found')) {
    errors.reportType = 'Please choose Lost or Found.';
  }

  if (!name) {
    errors.itemName = 'Enter the name of the item.';
  } else if (name.length < 2) {
    errors.itemName = 'Item name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.itemName = 'Keep the item name under 80 characters.';
  }

  if (!desc) {
    errors.description = 'Add distinguishing details (color, brand, stickers, etc.).';
  } else if (desc.length < 8) {
    errors.description = 'Please write at least 8 characters.';
  } else if (desc.length > 500) {
    errors.description = 'Description cannot exceed 500 characters.';
  }

  if (!loc) {
    errors.location = 'Specify where the item was lost or found.';
  } else if (loc.length < 2) {
    errors.location = 'Location must be at least 2 characters.';
  }

  if (!values.date) {
    errors.date = 'Select the date of the incident.';
  } else if (Number.isNaN(new Date(values.date).getTime())) {
    errors.date = 'Enter a valid date.';
  }

  return errors;
}

export default function ReportForm({ onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field] || errors[field]) {
      const nextErrors = validateClient(nextForm);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateClient(form);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleReset = () => {
    setForm(INITIAL_FORM());
    setErrors({});
    setTouched({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateClient(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        reportType: true,
        itemName: true,
        description: true,
        location: true,
        date: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        reportType: form.reportType,
        itemName: form.itemName.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        date: form.date,
      });
      handleReset();
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors(error.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const descCount = form.description.length;
  const isLost = form.reportType === 'Lost';

  return (
    <section
      className={`desk-card ${isLost ? 'desk-card--lost' : 'desk-card--found'}`}
      aria-labelledby="report-form-heading"
    >
      <div className="desk-accent-bar" aria-hidden="true" />
      <div className="desk-corner-glow" aria-hidden="true" />

      <div className="desk-card-head">
        <div className="desk-head-eyebrow">
          <FilePlus2 size={15} />
          <span>File a Notice</span>
        </div>
        <h2 id="report-form-heading" className="desk-title">
          Post Lost or Found Item
        </h2>
        <p className="desk-subtitle">
          Reports appear immediately on the live board and are saved to MongoDB.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="report-form">
        {/* Sliding Morph Report Type Toggle */}
        <fieldset className="field-group">
          <legend className="field-label">Report Type</legend>
          <div
            className={`type-toggle ${isLost ? 'is-lost' : 'is-found'}`}
            role="radiogroup"
            aria-label="Report type"
          >
            <span className="type-toggle-slider" aria-hidden="true" />
            <button
              type="button"
              role="radio"
              aria-checked={isLost}
              className={`type-pill ${isLost ? 'is-active' : ''}`}
              onClick={() => handleChange('reportType', 'Lost')}
            >
              <SearchX size={16} />
              <span>Lost Item</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!isLost}
              className={`type-pill ${!isLost ? 'is-active' : ''}`}
              onClick={() => handleChange('reportType', 'Found')}
            >
              <Sparkles size={16} />
              <span>Found Item</span>
            </button>
          </div>
          {errors.reportType && (
            <p className="field-error" role="alert">
              <AlertCircle size={13} />
              <span>{errors.reportType}</span>
            </p>
          )}
        </fieldset>

        {/* Item Name */}
        <div className="field-group">
          <label htmlFor="itemName" className="field-label">
            Item Name <span className="req-dot" aria-hidden="true">*</span>
          </label>
          <div className={`input-wrap ${errors.itemName ? 'has-error' : ''}`}>
            <Package size={16} className="input-icon" aria-hidden="true" />
            <input
              id="itemName"
              name="itemName"
              type="text"
              maxLength={80}
              placeholder={isLost ? 'e.g. Black Sony Headphones' : 'e.g. Silver Casio Calculator'}
              value={form.itemName}
              onChange={(e) => handleChange('itemName', e.target.value)}
              onBlur={() => handleBlur('itemName')}
              aria-invalid={Boolean(errors.itemName)}
              aria-describedby={errors.itemName ? 'itemName-error' : undefined}
              required
            />
          </div>
          {errors.itemName && (
            <p id="itemName-error" className="field-error" role="alert">
              <AlertCircle size={13} />
              <span>{errors.itemName}</span>
            </p>
          )}
        </div>

        {/* Location */}
        <div className="field-group">
          <label htmlFor="location" className="field-label">
            Campus Location <span className="req-dot" aria-hidden="true">*</span>
          </label>
          <div className={`input-wrap ${errors.location ? 'has-error' : ''}`}>
            <MapPin size={16} className="input-icon" aria-hidden="true" />
            <input
              id="location"
              name="location"
              type="text"
              list="campus-locations"
              maxLength={100}
              placeholder="e.g. Central Library, 2nd Floor"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              onBlur={() => handleBlur('location')}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'location-error' : undefined}
              required
            />
          </div>
          <datalist id="campus-locations">
            {LOCATION_SUGGESTIONS.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>
          {errors.location && (
            <p id="location-error" className="field-error" role="alert">
              <AlertCircle size={13} />
              <span>{errors.location}</span>
            </p>
          )}
        </div>

        {/* Date */}
        <div className="field-group">
          <label htmlFor="date" className="field-label">
            Date {isLost ? 'Lost' : 'Found'} <span className="req-dot" aria-hidden="true">*</span>
          </label>
          <div className={`input-wrap ${errors.date ? 'has-error' : ''}`}>
            <Calendar size={16} className="input-icon" aria-hidden="true" />
            <input
              id="date"
              name="date"
              type="date"
              max={getTodayInputValue()}
              value={form.date}
              onChange={(e) => handleChange('date', e.target.value)}
              onBlur={() => handleBlur('date')}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
              required
            />
          </div>
          {errors.date && (
            <p id="date-error" className="field-error" role="alert">
              <AlertCircle size={13} />
              <span>{errors.date}</span>
            </p>
          )}
        </div>

        {/* Description */}
        <div className="field-group">
          <div className="label-row">
            <label htmlFor="description" className="field-label">
              Description <span className="req-dot" aria-hidden="true">*</span>
            </label>
            <span className={`char-count ${descCount > 450 ? 'is-near-limit' : ''}`}>
              {descCount}/500
            </span>
          </div>
          <div className={`textarea-wrap ${errors.description ? 'has-error' : ''}`}>
            <textarea
              id="description"
              name="description"
              rows={2}
              maxLength={500}
              placeholder="Describe color, brand, unique marks, stickers, or where to collect it…"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
              required
            />
          </div>
          {errors.description && (
            <p id="description-error" className="field-error" role="alert">
              <AlertCircle size={13} />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={submitting}
            className={`btn-submit ${isLost ? 'btn-submit--lost' : 'btn-submit--found'}`}
          >
            <Send size={15} className="btn-submit-icon" aria-hidden="true" />
            <span>
              {submitting
                ? 'Posting to board…'
                : isLost
                ? 'Publish Lost Report'
                : 'Publish Found Report'}
            </span>
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={handleReset}
            disabled={submitting}
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  );
}

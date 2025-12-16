const mongoose = require('mongoose');

const customFieldSchema = new mongoose.Schema({
  fieldName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  label: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  fieldType: {
    type: String,
    enum: ['text', 'textarea', 'file', 'select', 'checkbox', 'date', 'url'],
    required: true
  },
  options: [{
    type: String
  }],
  isRequired: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  displayOrder: {
    type: Number,
    default: 0
  },
  validationRules: {
    maxLength: { type: Number },
    allowedFileTypes: [{ type: String }],
    maxFileSize: { type: Number }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CustomField', customFieldSchema);

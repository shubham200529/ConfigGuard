
const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  configuration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Configuration',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  totalIssues: {
    type: Number,
    default: 0
  },
  issues: [{
    type: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true
    },
    key: String,
    message: String
  }],
  status: {
    type: String,
    enum: ['Secure', 'Warning', 'Critical'],
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Scan', scanSchema);

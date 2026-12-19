
const mongoose = require('mongoose');

const variableSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },

    isSet: {
      type: Boolean,
      default: false
    },

    valueType: {
      type: String,
      default: 'string'
    },

    isEnabled: {
      type: Boolean,
      default: false
    }
  },
  {
    _id: false
  }
);

const configurationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    environment: {
      type: String,
      required: true,
      enum: ['Production', 'Development', 'Staging']
    },

    variables: {
      type: [variableSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  'Configuration',
  configurationSchema
);

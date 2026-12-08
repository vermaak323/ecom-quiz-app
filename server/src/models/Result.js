const mongoose = require('mongoose');

const evaluatedAnswerSchema = new mongoose.Schema(
  {
    questionId: {
      type: Number,
      required: true,
    },
    selectedOption: {
      type: String,
      enum: ['A', 'B', 'C', 'D', null],
      default: null,
    },
    correctOption: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Attempt',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    marks: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },
    totalMarks: {
      type: Number,
      default: 20,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    attemptedCount: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },
    submittedAt: {
      type: Date,
      required: true,
      index: true,
    },
    answers: {
      type: [evaluatedAnswerSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Result = mongoose.model('Result', resultSchema);

module.exports = {
  Result,
};

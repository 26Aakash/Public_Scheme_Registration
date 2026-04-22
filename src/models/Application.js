const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    scheme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scheme",
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    remarks: {
      type: String,
      trim: true,
      default: ""
    },
    documents: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

applicationSchema.index({ user: 1, scheme: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);

import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    name: { type: String, required: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, lowercase: true },
  },
  { timestamps: true }
);

contactSchema.methods.toJSON = function toJSON() {
  return { id: this._id.toString(), name: this.name, email: this.email };
};

export const Contact = mongoose.model('Contact', contactSchema);

import mongoose from 'mongoose';

const columnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    color: { type: String, default: '#64748b' },
    limit: { type: Number, default: 8 }
  },
  { timestamps: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['Owner', 'Manager', 'Contributor'], default: 'Contributor' }
      }
    ],
    columns: [columnSchema],
    activity: [
      {
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: String,
        at: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);

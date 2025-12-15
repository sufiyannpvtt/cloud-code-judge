import mongoose, { Document, Schema } from 'mongoose';

export interface IRole extends Document {
  name: string; // e.g., 'admin', 'moderator', 'user'
  description: string;
  permissions: mongoose.Types.ObjectId[]; // References to Permission documents
  isSystemRole: boolean; // Cannot be deleted if true
  createdAt: Date;
  updatedAt: Date;
}

const RoleSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  description: {
    type: String,
    required: true
  },
  permissions: [{
    type: Schema.Types.ObjectId,
    ref: 'Permission'
  }],
  isSystemRole: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

RoleSchema.index({ isSystemRole: 1 });

export default mongoose.model<IRole>('Role', RoleSchema);


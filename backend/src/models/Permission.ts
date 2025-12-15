import mongoose, { Document, Schema } from 'mongoose';

export interface IPermission extends Document {
  name: string; // e.g., 'problems.create', 'users.delete'
  description: string;
  resource: string; // e.g., 'problems', 'users', 'submissions'
  action: string; // e.g., 'create', 'read', 'update', 'delete'
  createdAt: Date;
  updatedAt: Date;
}

const PermissionSchema: Schema = new Schema({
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
  resource: {
    type: String,
    required: true,
    enum: ['problems', 'users', 'submissions', 'leaderboard', 'system', 'iam']
  },
  action: {
    type: String,
    required: true,
    enum: ['create', 'read', 'update', 'delete', 'manage', 'view']
  }
}, {
  timestamps: true
});

PermissionSchema.index({ resource: 1, action: 1 });

export default mongoose.model<IPermission>('Permission', PermissionSchema);


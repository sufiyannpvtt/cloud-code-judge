import mongoose, { Schema, Document } from 'mongoose';

export interface ISubmission extends Document {
    userId: string;
    problemId: string;
    code: string;
    language: string;
    createdAt: Date;
}

const SubmissionSchema: Schema = new Schema({
    userId: { type: String, required: true },
    problemId: { type: String, required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Submission = mongoose.model<ISubmission>('Submission', SubmissionSchema);

export default Submission;
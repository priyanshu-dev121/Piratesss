import { Schema, model, type Document } from 'mongoose';

export interface IUpcomingTournament extends Document {
  tournamentName: string;
  tournamentDate: Date;
  participationStatus: 'Confirmed' | 'Qualified' | 'Invited' | 'Tentative' | 'Completed';
  tier: string;
  notes: string;
  countdownEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const upcomingTournamentSchema = new Schema<IUpcomingTournament>(
  {
    tournamentName: { type: String, required: true, trim: true, maxlength: 150 },
    tournamentDate: { type: Date, required: true, index: true },
    participationStatus: {
      type: String,
      enum: ['Confirmed', 'Qualified', 'Invited', 'Tentative', 'Completed'],
      default: 'Confirmed',
    },
    tier: { type: String, default: 'Official Circuit', trim: true, maxlength: 80 },
    notes: { type: String, default: '', maxlength: 1000 },
    countdownEnabled: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'UpcomingTournaments' }
);

export const UpcomingTournament = model<IUpcomingTournament>(
  'UpcomingTournament',
  upcomingTournamentSchema
);

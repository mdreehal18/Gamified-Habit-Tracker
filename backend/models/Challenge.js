const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  challenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  challenged: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'active', 'completed'], default: 'pending' },
  challengerStartXP: { type: Number, required: true },
  challengedStartXP: { type: Number, required: true },
  challengerEndXP: { type: Number },
  challengedEndXP: { type: Number },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

challengeSchema.methods.calculateWinner = async function () {
  const User = mongoose.model('User');
  const [c1, c2] = await Promise.all([
    User.findById(this.challenger).select('experience'),
    User.findById(this.challenged).select('experience')
  ]);
  this.challengerEndXP = c1?.experience?.total || 0;
  this.challengedEndXP = c2?.experience?.total || 0;

  const gain1 = this.challengerEndXP - this.challengerStartXP;
  const gain2 = this.challengedEndXP - this.challengedStartXP;

  if (gain1 > gain2) this.winner = this.challenger;
  else if (gain2 > gain1) this.winner = this.challenged;

  this.status = 'completed';
  await this.save();
  return this.winner;
};

module.exports = mongoose.model('Challenge', challengeSchema);

const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['strength', 'cardio', 'mobility', 'balance', 'power', 'other'],
      default: 'strength',
    },
    targetMuscles: [{ type: String, trim: true }],
    equipment: [{ type: String, trim: true }],
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    mediaUrl: { type: String, trim: true }, // lien vidéo/image (optionnel)

    // Valeurs par défaut si tu veux pré-remplir lors de l’ajout au plan
    defaultReps: { type: Number, min: 0 },
    defaultSets: { type: Number, min: 0 },
    defaultRest: { type: Number, min: 0 }, // en secondes

    tags: [{ type: String, trim: true }],
    assignedWorkoutplans : [{type : mongoose.Schema.Types.ObjectId, ref : 'WorkoutPlan'  }] ,
  },
  { timestamps: true }
);

const Exercice= mongoose.model('Exercise', exerciseSchema);
module.exports= Exercice;
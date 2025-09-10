const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const ROLE = { MEMBER: 'member', COACH: 'coach', ADMIN: 'admin' };
const BASE_PERMISSIONS = {
  [ROLE.MEMBER]: {
    canViewPlans: true,
    canJoinPlan: true,
    canCreateWorkout: false,
    canAssignPlan: false,
    canManageUsers: false
  },
  [ROLE.COACH]: {
    canViewPlans: true,
    canJoinPlan: false,
    canCreateWorkout: true,
    canAssignPlan: true,
    canManageUsers: false
  },
  [ROLE.ADMIN]: {
    canViewPlans: true,
    canJoinPlan: false,
    canCreateWorkout: true,
    canAssignPlan: true,
    canManageUsers: true
  }
};

 
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, required: true, unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'] },
  password: {
    type: String, required: true, minlength: 8, match: [
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9!@#\$%\^&\*]).{8,}$/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number or symbol, and be at least 8 characters long.'
    ]
  },
  role: { type: String, enum: Object.values(ROLE), required: true, index: true },
  dateOfBirth: Date ,
  phone: String,
  gender: { type: String, enum: ['male', 'female', 'other'] },
  isActive: Boolean ,
  user_Image: { type: String, required: false, default: 'client.png' },
  //pour membre
  height: Number,
  weight: Number,
  goals: String,
  progressLogs: [
    {
      date: { type: Date, default: Date.now },
      weight: Number,
      note: String
    }
  ],
  subscriptionPlan: { type: String }, 
  startDate: { type: Date },
  endDate: { type: Date },
  assignedCoach: { type: mongoose.Schema.Types.ObjectId, ref:'User' }, // role: coach
  workoutPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' },


  //pour coach
  specialty: { type: String }, // ex: "fitness", "yoga", "musculation"
      experience: { type: Number }, // années
    certifications: [String],
    assignedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  permissions: { type: Object, default: {} },
workoutPlans: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' }],
  bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }], // un membre réserve plusieurs séances
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: "Order" }], // un membre peut passer plusieurs commandes
  payments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Payment" }], // un membre peut faire plusieurs paiements
  subscriptions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' }],// abonnements du membre
sessionsHosted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ClassSession' }]

}, {
  timestamps: true,
  
  toJSON:{
    virtuals:true,
    transform: (_, ret) => {
      delete ret.password;
      delete ret.__v;

      const roleFieldsToRemove = {
        admin: ['height', 'weight', 'goals', 'subscriptionPlan', 'startDate', 'endDate', 'assignedCoach', 'specialty', 'experience', 'certifications', 'assignedMembers', 'workoutPlans'],
        member: ['specialty','experience','certifications','assignedMembers'],
        coach: ['height','weight','goals','subscriptionPlan','startDate','endDate','assignedCoach']
      };
      (roleFieldsToRemove[ret.role] || []).forEach(f => delete ret[f]);
      return ret;
    }
  }
})

userSchema.pre('save', async function (next) {
  try {
    if (this.isModified('password')) {
      const salt = await bcrypt.genSalt();
      this.password = await bcrypt.hash(this.password, salt);
    }
     // Si c'est un admin, il est actif directement
    // Si c'est la création initiale, définir isActive par défaut
    if(this.isNew){
      if(this.role === ROLE.ADMIN){
        this.isActive = true
      } else {
        this.isActive = false
      }
      if (this.role && BASE_PERMISSIONS[this.role]) {
      this.permissions = { ...BASE_PERMISSIONS[this.role] };
    }
    }
    next()

  } catch (error) {
    next(error)

  }
})
userSchema.statics.login = async function(email, password) {
  const user = await this.findOne({email})
  if (user){
    const auth = await bcrypt.compare (password, user.password) 
    if (auth){
      return user
    }
    throw new Error ("incorrect password");

  }
  throw new Error ("incorrect email");
}
const User = mongoose.model('User', userSchema)
module.exports = User;

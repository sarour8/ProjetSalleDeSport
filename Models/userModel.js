const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const ROLE = { MEMBER: 'member', COACH: 'coach', ADMIN: 'admin' };

const BASE_PERMISSIONS = {
  [ROLE.MEMBER]: {
    canAccessGym: true,
    canBookClasses: true,
    canManageUsers: false,
    canManageClasses: false,
    maxGuests: 1,
  },
  [ROLE.COACH]: {
    canAccessGym: true,
    canBookClasses: true,
    canManageUsers: false,
    canManageClasses: true,
    maxGuests: 5,
  },
  [ROLE.ADMIN]: {
    canAccessGym: true,
    canBookClasses: true,
    canManageUsers: true,
    canManageClasses: true,
    canDeleteUsers: true,
    canViewReports: true,
    canManagePayments: true,
    maxGuests: 99,
  },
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
  isActive: Boolean,
  user_Image: { type: String, required: false, default: 'client.png' },
  //pour membre
  height: Number,
  weight: Number,
  goals: String,
  subscriptionPlan: { type: String }, 
  startDate: { type: Date },
  endDate: { type: Date },
  //pour coach
  specialty: { type: String }, // ex: "fitness", "yoga", "musculation"
      experience: { type: Number }, // années
    certifications: [String],
    assignedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  permissions: {
    canAccessGym:  Boolean,
    canBookClasses:  Boolean,
    canManageUsers:  Boolean,
    canManageClasses:  Boolean,
    maxGuests: Number,
    canDeleteUsers:  Boolean,
    canViewReports:  Boolean,
    canManagePayments:  Boolean,
  },
  assignedCoach: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
workoutPlans: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' }]


}, {
  timestamps: true,
  discriminatorKey: 'role',
  toJSON: {
  virtuals: true,
  transform: (_, ret) => {
    delete ret.password;
    delete ret.__v;

    if (ret.role === 'member') {
      delete ret.specialty;
      delete ret.experience;
      delete ret.certifications;
      delete ret.assignedMembers;
    } else if (ret.role === 'coach') {
      delete ret.height;
      delete ret.weight;
      delete ret.goals;
      delete ret.subscriptionPlan;
      delete ret.startDate;
      delete ret.endDate;
      delete ret.assignedCoach;
    }

    return ret;
  }
}

});

userSchema.pre('save', async function (next) {
  try {
    const salt = await bcrypt.genSalt()
    const user = this;
    user.password = await bcrypt.hash(user.password, salt)
    user.isActive = false;
    if (user.role && BASE_PERMISSIONS[user.role]) {
      user.permissions = { ...BASE_PERMISSIONS[user.role] };
    }

    next()

  } catch (error) {
    next(error)

  }
})
const User = mongoose.model('User', userSchema)
module.exports = User;
//{ User, ROLE, BASE_PERMISSIONS }
const userModel= require("../Models/userModel")
const ROLE = { MEMBER: 'member', COACH: 'coach', ADMIN: 'admin' }
const bcrypt = require('bcrypt')
const crypto = require('crypto');

//fonctions admin 
module.exports.createAdmin = async (req, res) => {
      try {
        const existingAdmin = await userModel.findOne({ role: 'admin' });
        if (existingAdmin) {
          return res.status(400).json({ message: "An admin already exists. Cannot create another one." });
        }
        const adminData = req.body;
        adminData.role = "admin";
            const admin = new userModel (adminData);
            const addAdmin = await admin.save();
            res.status(200).json({message: "Admin created successfully", admin:addAdmin});
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
};

// récupérer un admin 
module.exports.searchAdmin = async (req, res) => {
  try {
    const admin = await userModel.findOne({role: 'admin'});
    if (!admin) {
      return res.status(404).json({ message: "No admin found" });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
module.exports.deleteAdmin = async (req, res) => {
  try {
    const admin = await userModel.findOneAndDelete({role: 'admin'});
    if (!admin) {
      throw new Error( "No Admin found to delete" );
    }
    res.json({ message: "Admin deleted successfuly" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports.getAllUsers = async (req,res ) => {
    try {
        const usersList = await userModel.find()

        res.status(200).json({usersList})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
module.exports.getAllUsersSortedByFirstName = async (req,res ) => {
    try {
        //logique
        const usersList = await userModel.find().sort({firstName: 1})
        const count= usersList.length

        res.status(200).json({ count, usersList})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
module.exports.searchUserByFirstName = async (req,res ) => {
    // ?name=John
    try {
        //logique
          const {firstName}= req.body;
        if(!firstName){
            throw new Error ("please select a name");
        }
        const userList = await userModel.find({
            firstName: {$regex: firstName, $options: "i"},/*debut
            firstName: {$regex: '${firstName}$' , $option: "i"} fin */
        })
        if (userList.length ===0){
            throw new Error ("No user found with this name")
        }
        res.status(200).json({ userList})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}


module.exports.deleteUserById = async (req,res ) => {
    try {
        //logique
        const id = req.params.id;
        const user = await userModel.findByIdAndDelete(id)

        res.status(200).json("deleted")
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
// Création de compte par l'utilisateur (membre ou coach)
module.exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role , age, phone, gender, image} = req.body
    if (![ROLE.MEMBER, ROLE.COACH].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) return res.status(400).json({ message: 'Email already used' })

    const newUser = new User({ firstName, lastName, email, password, role,age, phone, gender, image, isActive: false })
    await newUser.save()
    res.status(201).json({ message: 'Account created. Await admin validation.', user: { id: newUser._id, firstName, lastName, role } })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Liste des comptes en attente
module.exports.getPendingUsers = async (req, res) => {
  try {
    if (req.user.role !== ROLE.ADMIN)
      return res.status(403).json({ message: 'Only admin can access this' })

    const pendingUsers = await User.find({ isActive: false })
    res.status(200).json({ pendingUsers })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Activer un compte (admin)
module.exports.activateUser = async (req, res) => {
  try {
    if (req.user.role !== ROLE.ADMIN)
      return res.status(403).json({ message: 'Only admin can activate accounts' })

    const { userId } = req.params
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.isActive = true
    // Optionnel: attribuer permissions initiales en fonction du rôle
    await user.save()
    res.status(200).json({ message: 'User activated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Bloquer / désactiver un compte
module.exports.deactivateUser = async (req, res) => {
  try {
    if (req.user.role !== ROLE.ADMIN)
      return res.status(403).json({ message: 'Only admin can deactivate accounts' })

    const { userId } = req.params
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.isActive = false
    await user.save()
    res.status(200).json({ message: 'User deactivated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Modifier permissions d'un utilisateur (admin)
module.exports.updatePermissions = async (req, res) => {
  try {
    if (req.user.role !== ROLE.ADMIN)
      return res.status(403).json({ message: 'Only admin can update permissions' })

    const { userId } = req.params
    const { permissions } = req.body
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.permissions = { ...user.permissions, ...permissions }
    await user.save()
    res.status(200).json({ message: 'Permissions updated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
// Récupérer un membre ou coach par ID
module.exports.getUserById = async (req,res ) => {
    try {
    const user = await userModel.findById(req.params.id)
      .populate('assignedCoach', 'firstName lastName email')
      .populate('assignedMembers', 'firstName lastName email')
      .populate('workoutPlans');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// assigner un coach à un membre
module.exports.assignCoachToMember = async (req, res) => {
  try {
    const { memberId, coachId } = req.body

    if(!memberId || !coachId) return res.status(400).json({ message:'MemberId and CoachId are required' })

    const member = await userModel.findById(memberId)
    const coach = await userModel.findById(coachId)

    if(!member || member.role !== 'member') 
      return res.status(400).json({ message:'User is not a member' })

    if(!coach || coach.role !== 'coach') 
      return res.status(400).json({ message:'User is not a coach' })

    // si déjà assigné, enlever l’ancien
    if(member.assignedCoach && member.assignedCoach.toString() !== coachId){
      const oldCoach = await User.findById(member.assignedCoach)
      if(oldCoach){
        oldCoach.assignedMembers = oldCoach.assignedMembers.filter(id => id.toString() !== memberId)
        await oldCoach.save()
      }
    }

    // assignation
    member.assignedCoach = coach._id
    await member.save()

    if(!coach.assignedMembers.includes(member._id)){
      coach.assignedMembers.push(member._id)
      await coach.save()
    }

    res.status(200).json({ message:`Coach ${coach.firstName} assigned to Member ${member.firstName}` })

  } catch(err){
    console.error(err)
    res.status(500).json({ message:'Server error', error: err.message })
  }
}




    
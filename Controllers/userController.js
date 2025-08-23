const userModel= require("../Models/userModel")
//const { User } = require("../Models/userModel");


//fonctions admin 
module.exports.createAdmin = async (req, res) => {
      try {
        const existingAdmin = await userModel.findOne();
        if (existingAdmin) {
          return res.status(400).json({ message: "An admin already exists. Cannot create another one." });
        }
        const adminData = req.body;
        adminData.role = "admin";
            const admin = new UserModel (adminData);
            const addAdmin = await admin.save();
            res.status(200).json({message: "Admin created successfully", admin:addAdmin});
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
};

// récupérer un admin 
module.exports.searchAdmin = async (req, res) => {
  try {
    const admin = await userModel.find({role: 'admin'});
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
module.exports.getUserById = async (req,res ) => {
    try {
        //logique
        const id = req.params.id
        const user = await userModel.findById(id)

        res.status(200).json({user})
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
module.exports.updatePermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permissions } = req.body;
    const updated = await User.findByIdAndUpdate(id, { permissions }, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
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

    
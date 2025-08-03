const mongoose =  require('mongoose');
const bcrypt = require('bcrypt');

//define the person schema
const userSchema = new mongoose.Schema({
  name: {
 type: String,
    required: true,
  },
  age: {
 type: Number,
    required: true,
  },
  email: {
    type: String,
    unique: true
  },
  mobile:{
    type: String,
  },
  address:{
    type: String,
    required: true
  },
  aadharCardNumber:{
    type: Number,
    required: true,
    unique: true
  },
  password:{
    type: String,
    required: true
  },
  role:{
    type: String,
    enum: ['admin', 'voter'],
    required: true,
    default: 'voter'
  },
  isVoted: {
    type: Boolean,
    default: false
  }

});


//pre hook to hash the password before saving - after update password route
userSchema.pre('save', async function(next){
  const person = this;
  //hash the pwd only if it has been modified 
  if(!person.isModified('password')) return next();

  try{
    //hash pwd generation
    const salt = await bcrypt.genSalt(10);

    //hash pwd
    const hashedPassword = await bcrypt.hash(person.password, salt);

    //override the plain password with the hashed one
    person.password = hashedPassword;
    next();
  }catch(err){
    return next(err);
  }
})

userSchema.methods.comparePassword = async function (candidatePassword) {
  try{
    //use bcrypt to compare the provided password with the hashed password
    return await bcrypt.compare(candidatePassword, this.password);
  }catch(err){
    throw err;
  }
}

const User = mongoose.model('User', userSchema);

module.exports = User;
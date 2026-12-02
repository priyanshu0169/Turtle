const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true
    },
    email: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true,
        match: [/.+@.+\..+/, 'Please enter a valid email address']
    },
    password: { 
        type: String, 
        required: true ,
        minlength: 5
    },
    role: {
        type: String,
        enum: ['customer', 'admin'],
        default: 'customer'
    }
}, {
    timestamps: true,
    // Never serialise the password hash, whichever route returns a user document.
    toJSON: {
        transform(doc, ret) {
            delete ret.password;
            return ret;
        }
    }
});

// Password hashing middleware  - To hash user passwords before saving to DB
userSchema.pre('save', async function() {             // userSchema.pre is a Mongoose middleware that runs before saving a user document.
    if (!this.isModified('password')) return;        // return early instead of calling next()
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);    // Salt helps protect against rainbow table attacks by adding randomness to the hashing process.
});


// Method to compare entered password with hashed password in DB
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);


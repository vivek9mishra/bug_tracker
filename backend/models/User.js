const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    dob: {
      type: Date,
      required: true
    },
    contact: {
      type: String,
      required: true
    },
    role: {
      type: String,
      default: "developer"
    }
  },
  { timestamps: true }
);

/* 🔐 HASH PASSWORD (NO next) */
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

/* 🔍 COMPARE PASSWORD */
userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);

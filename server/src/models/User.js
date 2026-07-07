'use strict';

const mongoose = require('mongoose');

/**
 * One document per Firebase-authenticated user. The `_id` is the Firebase
 * `uid` so we get free 1:1 mapping and O(1) lookups.
 */
const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // Firebase uid
    email: { type: String, lowercase: true, trim: true, default: null },
    displayName: { type: String, trim: true, default: null },
    photoURL: { type: String, default: null },
    provider: { type: String, default: 'firebase' },
  },
  { timestamps: true, _id: false, versionKey: false }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.uid = ret._id;
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);

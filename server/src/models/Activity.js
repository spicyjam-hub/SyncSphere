import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},task:{type:mongoose.Schema.Types.ObjectId,ref:'Task'},taskTitle:String,action:{type:String,required:true},details:{type:String,default:''}},{timestamps:true});
schema.index({user:1,createdAt:-1});
export default mongoose.model('Activity',schema);

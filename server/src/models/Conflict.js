import mongoose from 'mongoose';
const schema=new mongoose.Schema({task:{type:mongoose.Schema.Types.ObjectId,ref:'Task',required:true},owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},taskTitle:String,field:{type:String,required:true},currentValue:mongoose.Schema.Types.Mixed,proposedValue:mongoose.Schema.Types.Mixed,expectedVersion:Number,actualVersion:Number,status:{type:String,enum:['open','resolved','dismissed'],default:'open'},resolution:String},{timestamps:true});
schema.index({owner:1,status:1,createdAt:-1});
export default mongoose.model('Conflict',schema);

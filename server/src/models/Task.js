import mongoose from 'mongoose';
const schema=new mongoose.Schema({title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:2000},status:{type:String,enum:['todo','in-progress','done'],default:'todo'},priority:{type:String,enum:['low','medium','high'],default:'medium'},dueDate:{type:Date,default:null},owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},version:{type:Number,default:1}},{timestamps:true});
schema.index({owner:1,updatedAt:-1});
export default mongoose.model('Task',schema);

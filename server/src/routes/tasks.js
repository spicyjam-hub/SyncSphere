import {Router} from 'express';
import Task from '../models/Task.js';
import Activity from '../models/Activity.js';
import Conflict from '../models/Conflict.js';

const router=Router();
const fields=['title','description','status','priority','dueDate'];
const record=(user,task,action,details='')=>Activity.create({user:user._id,task:task?._id,taskTitle:task?.title||'Deleted task',action,details});

router.get('/',async(req,res)=>res.json({tasks:await Task.find({owner:req.user._id}).sort({updatedAt:-1}).lean()}));

router.post('/',async(req,res)=>{
 try{
  const{title,description='',priority='medium',dueDate=null}=req.body;
  if(!title?.trim())return res.status(400).json({message:'Task title is required.'});
  const task=await Task.create({title:title.trim(),description,priority,dueDate:dueDate||null,owner:req.user._id});
  await record(req.user,task,'created','Created a new task');
  req.app.get('io').to('user:'+req.user._id).emit('task:created',task);
  res.status(201).json({task});
 }catch(error){res.status(400).json({message:error.message});}
});

router.patch('/:id',async(req,res)=>{
 try{
  const task=await Task.findOne({_id:req.params.id,owner:req.user._id});
  if(!task)return res.status(404).json({message:'Task not found.'});
  const expected=Number(req.body.version);
  if(!Number.isInteger(expected)||expected<1)return res.status(400).json({message:'A valid task version is required.'});
  const changes=Object.fromEntries(Object.entries(req.body.changes||{}).filter(([key])=>fields.includes(key)));
  if(!Object.keys(changes).length)return res.status(400).json({message:'No valid changes supplied.'});
  const field=Object.keys(changes).find(key=>String(task[key]??'')!==String(changes[key]??''))||Object.keys(changes)[0];
  if(task.version!==expected){
   const conflict=await Conflict.create({task:task._id,owner:req.user._id,taskTitle:task.title,field,currentValue:task[field],proposedValue:changes[field],expectedVersion:expected,actualVersion:task.version});
   await record(req.user,task,'conflict-detected','Concurrent update detected for '+field);
   return res.status(409).json({message:'This task changed since you opened it. Review the conflict before applying your update.',conflict,currentTask:task});
  }
  const updated=await Task.findOneAndUpdate({_id:task._id,owner:req.user._id,version:expected},{$set:changes,$inc:{version:1}},{new:true,runValidators:true});
  if(!updated){
   const latest=await Task.findOne({_id:task._id,owner:req.user._id});
   if(!latest)return res.status(404).json({message:'Task not found.'});
   const conflict=await Conflict.create({task:latest._id,owner:req.user._id,taskTitle:latest.title,field,currentValue:latest[field],proposedValue:changes[field],expectedVersion:expected,actualVersion:latest.version});
   await record(req.user,latest,'conflict-detected','Concurrent update detected for '+field);
   return res.status(409).json({message:'Another update arrived first. Review the conflict before applying your update.',conflict,currentTask:latest});
  }
  await record(req.user,updated,'updated','Updated '+Object.keys(changes).join(', '));
  req.app.get('io').to('user:'+req.user._id).emit('task:updated',updated);
  res.json({task:updated});
 }catch(error){res.status(400).json({message:error.message});}
});

router.delete('/:id',async(req,res)=>{
 const task=await Task.findOneAndDelete({_id:req.params.id,owner:req.user._id});
 if(!task)return res.status(404).json({message:'Task not found.'});
 await record(req.user,task,'deleted','Deleted a task');
 req.app.get('io').to('user:'+req.user._id).emit('task:deleted',{id:String(task._id)});
 res.json({success:true});
});
export default router;

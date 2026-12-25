import {LabeledButton as Button, TextInput, ComboboxField} from "./GlassControls";
import {useState} from "react";
import {Dialog, Menu} from "./PadUI";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {MoreVertical,Pencil,Trash2} from "lucide-react";
import {AppDialog} from "./AppDialog";
import {displayPath} from "./Breadcrumb";
import {folderName,parentFolder,isWithin,folderEditPath} from "./folders";
export function FolderMenu({folder,folders,onRename,onDelete}:{folder:string;folders:string[];onRename:(from:string,to:string)=>void;onDelete:(folder:string)=>void}){
 const [action,setAction]=useState<"rename"|"delete"|null>(null),[name,setName]=useState(""),[parent,setParent]=useState(""),[error,setError]=useState("");
 return <><Menu aria-label={displayPath(folder)+" の操作"} icon={<MoreVertical/>} className="folder-more" align="end" items={[
  {label:"名前変更", icon:<Pencil/>, onSelect:()=>{setName(folderName(folder));setParent(parentFolder(folder));setError("");setAction("rename");}},
  {label:"削除", icon:<Trash2/>, destructive:true, onSelect:()=>setAction("delete")},
 ]}/>
 {action==="rename"&&<AppDialog title="フォルダー名を変更" onClose={()=>setAction(null)}><VStack as="form" gap={4} onSubmit={e=>{e.preventDefault();try{const path=folderEditPath(folders,name,parent,folder);onRename(folder,path);setAction(null);}catch(error){setError((error as Error).message);}}}>
  <ComboboxField label="親フォルダー" value={parent} onChange={v=>{if(v!==null)setParent(v);}} options={[{value:"",label:"最上位"},...folders.filter(f=>!isWithin(f,folder)).map(f=>({value:f,label:displayPath(f)}))]}/>
  <TextInput label="フォルダー名" value={name} onChange={setName} hasAutoFocus isRequired status={error?{type:"error",message:error}:undefined}/>
  <HStack gap={2} hAlign="end"><Button label="キャンセル" onClick={()=>setAction(null)}/><Button type="submit" label="保存" variant="primary" isDisabled={!name.trim()}/></HStack>
 </VStack></AppDialog>}
 {action==="delete"&&<Dialog className="notes-dialog" open title={`「${folderName(folder)}」を削除しますか？`} onOpenChange={open=>{if(!open)setAction(null);}} description="このフォルダーと配下のフォルダーを削除します。ノートは削除せず、一つ上のフォルダー（最上位なら未分類）へ移します。" actions={<><Button label="キャンセル" onClick={()=>setAction(null)}/><Button label="削除する" variant="destructive" onClick={()=>{setAction(null);onDelete(folder);}}/></>}/>}
 </>;
}

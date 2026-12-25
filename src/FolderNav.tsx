import {LabeledButton as Button, TextInput, ComboboxField} from "./GlassControls";
import {useState} from "react";
import {SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar} from "./PadUI";
import {Folder,FolderPlus,LibraryBig,Inbox} from "lucide-react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {folderName,isWithin,folderEditPath} from "./folders";
import {displayPath} from "./Breadcrumb";
import {FolderMenu} from "./FolderMenu";
import {AppDialog} from "./AppDialog";
import type {Note} from "./model";
type Props={folders:string[];notes:Note[];selected:string;onSelect:(folder:string)=>void;onCreate:(name:string)=>void;onRename:(from:string,to:string)=>void;onDelete:(name:string)=>void};
export function FolderNav({folders,notes,selected,onSelect,onCreate,onRename,onDelete}:Props){
 const {setOpenMobile}=useSidebar();
 const [edit,setEdit]=useState<{name:string;parent:string}|null>(null),[error,setError]=useState("");
 return <SidebarGroup className="folder-nav">
 <HStack className="folder-heading" hAlign="between"><span>フォルダー</span><Button label="フォルダーを作成" icon={<FolderPlus/>} isIconOnly variant="ghost" onClick={()=>{setEdit({name:"",parent:selected==="*"?"":selected});setError("");}}/></HStack>
 <SidebarGroupContent><SidebarMenu className="folder-list">{[{id:"*",name:"すべてのノート"},{id:"",name:"未分類"},...folders.map(id=>({id,name:folderName(id)}))].map(f=><SidebarMenuItem key={f.id} className="folder-row" data-library-target={f.id}>
 <SidebarMenuButton size="lg" isActive={selected===f.id} draggable={!!f.id&&f.id!=="*"} data-library-kind={f.id&&f.id!=="*"?"folder":undefined} data-library-id={f.id} data-library-label={f.name} data-library-target={f.id} title={f.id==="*"?f.name:displayPath(f.id)||"未分類"} style={{paddingLeft:12+Math.min(5,f.id.split("/").length-1)*12}} className="folder-button" aria-current={selected===f.id?"location":undefined} onClick={()=>{onSelect(f.id);setOpenMobile(false);}}>
 {f.id==="*"?<LibraryBig/>:f.id===""?<Inbox/>:<Folder/>}<span>{f.name}</span><small>{notes.filter(n=>f.id==="*"||(f.id===""?!n.folder:!!n.folder&&isWithin(n.folder,f.id))).length}</small>
 </SidebarMenuButton>{f.id&&f.id!=="*"&&<FolderMenu folder={f.id} folders={folders} onRename={onRename} onDelete={onDelete}/>}
 </SidebarMenuItem>)}</SidebarMenu></SidebarGroupContent>
 {edit&&<AppDialog title="フォルダーを作成" onClose={()=>setEdit(null)}><VStack as="form" gap={4} onSubmit={e=>{e.preventDefault();try{onCreate(folderEditPath(folders,edit.name,edit.parent));setEdit(null);setError("");setOpenMobile(false);}catch(error){setError((error as Error).message);}}}>
 <ComboboxField label="親フォルダー" value={edit.parent} onChange={v=>{if(v!==null)setEdit({...edit,parent:v});}} options={[{value:"",label:"最上位"},...folders.map(f=>({value:f,label:displayPath(f)}))]}/>
 <TextInput label="フォルダー名" value={edit.name} onChange={name=>setEdit({...edit,name})} hasAutoFocus isRequired status={error?{type:"error",message:error}:undefined}/>
 <HStack gap={2} hAlign="end"><Button label="キャンセル" onClick={()=>setEdit(null)}/><Button label="作成" type="submit" variant="primary" isDisabled={!edit.name.trim()}/></HStack>
 </VStack></AppDialog>}
 </SidebarGroup>;
}

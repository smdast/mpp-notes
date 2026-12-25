import {Menu} from "./PadUI";
import {AppDialog} from "./AppDialog";
import {ComboboxField} from "./GlassControls";
import {FilePickerDialog} from "./FilePicker";
import {useState} from "react";
import {FolderInput,MoreVertical,MoreHorizontal,PenLine,Trash2,ImagePlus,RotateCcw} from "lucide-react";
import {displayPath} from "./Breadcrumb";
import type {Note} from "./model";

export function LibraryNoteMenu({note,folders,onRename,onDelete,onCover,onMove}:{
  note:Note;folders:string[];onRename:()=>void;onDelete:()=>void;
  onCover?:(file?:File)=>void;onMove:(folder:string)=>void;
}){
  const [coverOpen,setCoverOpen]=useState(false);
  const [moving,setMoving]=useState(false);
  return <div className={onCover?"library-note-menu":"menu-wrap"}>
    <Menu className={onCover?"note-more":undefined} size={onCover?"md":"lg"} align="end"
      icon={onCover?<MoreVertical/>:<MoreHorizontal/>} aria-label={onCover?note.title+" の操作":"ノートの操作"} title="ノートの操作"
      items={[
        {label:onCover?"名前変更":"名前を変更",icon:<PenLine/>,onSelect:onRename},
        ...(onCover?[{label:"表紙画像を選択",icon:<ImagePlus/>,onSelect:()=>setCoverOpen(true)}]:[]),
        ...(onCover&&note.coverImage?[{label:"1ページ目を表紙にする",icon:<RotateCcw/>,onSelect:()=>onCover()}]:[]),
        {label:"フォルダーへ移動",icon:<FolderInput/>,onSelect:()=>setMoving(true)},
        {label:onCover?"削除":"ノートを削除",icon:<Trash2/>,destructive:true,onSelect:onDelete},
      ]}/>
    {coverOpen&&onCover&&<FilePickerDialog label="表紙画像を選択" accept="image/*" onSelect={onCover} onClose={()=>setCoverOpen(false)}/>}
    {moving&&<AppDialog title="フォルダーへ移動" onClose={()=>setMoving(false)}>
      <ComboboxField label="移動先" value={note.folder??""} options={[{value:"",label:"未分類"},...folders.map(f=>({value:f,label:displayPath(f)}))]} onChange={folder=>{setMoving(false);onMove(folder);}}/>
    </AppDialog>}
  </div>;
}

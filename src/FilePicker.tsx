import {LabeledButton as Button} from "./GlassControls";
import {useId,useRef,useState} from "react";
import {FileUp} from "lucide-react";
import {AppDialog} from "./AppDialog";
export function FilePicker({label,accept,onSelect,disabled=false}:{label:string;accept:string;onSelect:(file:File)=>void;disabled?:boolean}){
 const input=useRef<HTMLInputElement>(null);
 const description=useId();
 const [error,setError]=useState("");
 function choose(file:File|undefined){
  if(disabled||!file)return;
  const matches=accept.split(",").some(rule=>{
   const type=rule.trim().toLowerCase();
   return type.startsWith(".") ? file.name.toLowerCase().endsWith(type)
    : type.endsWith("/*") ? file.type.toLowerCase().startsWith(type.slice(0,-1))
    : file.type.toLowerCase()===type;
  });
  if(!matches){setError("対応する形式のファイルを選択してください。");return;}
  setError("");onSelect(file);
 }
 return <section className="glass-file-picker" aria-label={label}
  onDragOver={event=>{if(event.dataTransfer.types.includes("Files")){event.preventDefault();event.dataTransfer.dropEffect=disabled?"none":"copy";}}}
  onDrop={event=>{event.preventDefault();choose(event.dataTransfer.files[0]);}}>
  <span>{label}</span>
  <input ref={input} type="file" accept={accept} disabled={disabled} hidden
   onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value="";choose(file);}}/>
  <Button label="ファイルを選択" aria-describedby={description} isDisabled={disabled} icon={<FileUp/>} onClick={()=>input.current?.click()}/>
  <small id={description}>ここにドロップしても選べます。</small>
  {error&&<small role="alert">{error}</small>}
 </section>;
}
export function FilePickerDialog({label,accept,onSelect,onClose}:{label:string;accept:string;onSelect:(file:File)=>void;onClose:()=>void}){
 return <AppDialog title={label} onClose={onClose}><FilePicker label={label} accept={accept} onSelect={file=>{onClose();onSelect(file);}}/></AppDialog>;
}
export function FilePickerButton({label,accept,onSelect}:{label:string;accept:string;onSelect:(file:File)=>void}){
 const [open,setOpen]=useState(false);
 return <><Button label={label} onClick={()=>setOpen(true)}/>{open&&<FilePickerDialog label={label} accept={accept} onSelect={onSelect} onClose={()=>setOpen(false)}/>}</>;
}

import {Dialog} from "./PadUI";
import {VStack} from "@astryxdesign/core/VStack";
import type {ReactNode} from "react";

export function AppDialog({title, onClose, children, width=440, required=false}: {
  title:string; onClose:()=>void; children:ReactNode; width?:number; required?:boolean;
}) {
  return <Dialog open className="notes-dialog" title={title} width={width} dismissible={!required} onOpenChange={open=>{if(!open)onClose();}}>
    <VStack gap={5} className="glass-dialog-content">{children}</VStack>
  </Dialog>;
}

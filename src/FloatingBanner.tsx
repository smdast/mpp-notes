import {Glass, Button} from "./PadUI";
import {AlertCircle, X} from "lucide-react";
import {useEffect,useRef,type ComponentProps} from "react";
import type {Banner} from "@astryxdesign/core/Banner";
import {useToast} from "@astryxdesign/core/Toast";
// Astryx owns stacking, focus, reduced motion and the top layer above dialogs.

export function FloatingBanner(props:ComponentProps<typeof Banner>){

 const showToast=useToast(),latest=useRef(props);latest.current=props;
 useEffect(()=>{
  let mounted=true;
  const dismiss=showToast({
   body:props.title,type:props.status==="error"?"error":"info",isAutoHide:true,autoHideDuration:5000,
   onHide:()=>{if(mounted)latest.current.onDismiss?.();},
   renderContent:({dismiss})=><Glass className="notice" data-notes-floating-banner>
     <AlertCircle aria-hidden/>{latest.current.title}{latest.current.endContent}
     <Button size="sm" icon={<X/>} aria-label={latest.current.dismissLabel??"メッセージを閉じる"} onClick={dismiss}/>
   </Glass>,
  });
  return ()=>{mounted=false;dismiss();};
 },[showToast,props.title,props.status]);
 return null;
}

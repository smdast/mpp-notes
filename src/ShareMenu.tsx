import {Button, Menu} from "./PadUI";
import {Share2,FileDown,FileText} from "lucide-react";

export function ShareMenu({disabled,onPdf,onExport}: {
  disabled:boolean; onPdf:()=>void; onExport:()=>void;
}) {
  if (disabled) return <Button icon={<Share2/>} aria-label="共有" disabled/>;
  return <Menu aria-label="共有" icon={<Share2/>} align="end" items={[
    {label:<span>PDF書き出し<small>手書きを固定して共有</small></span>, icon:<FileText/>, onSelect:onPdf},
    {label:<span>ノートをエクスポート<small>編集を続けられる .mppnote</small></span>, icon:<FileDown/>, onSelect:onExport},
  ]}/>;
}

import {createContext, useContext, useEffect, useState, useCallback, type ComponentProps, type ReactNode, type ReactElement} from "react";
import {useGlassScene, GlassSurface, GlassButton, GlassDialog, GlassDialogPopup, GlassDialogTitle, GlassDialogDescription,
  GlassMenu, GlassMenuTrigger, GlassMenuPopup, GlassMenuItem, GlassSelect, GlassSelectTrigger, GlassSelectPopup,
  GlassSelectOption, GlassSegmented, GlassSegmentedItem, GlassSwitch, GlassSlider} from "@moerat/liquid-glass/react";
import {X, LoaderCircle} from "lucide-react";

// Theme changes update inherited CSS outside the capture root. Recapture
// once after layout so glass never keeps a bitmap of the previous theme.
export function GlassThemeSync({dark,accent}:{dark:boolean;accent:string}) {
  const scene=useGlassScene();
  useEffect(()=>{
    if(!scene)return;
    const frame=requestAnimationFrame(()=>scene.invalidate());
    return ()=>cancelAnimationFrame(frame);
  },[dark,accent,scene]);
  return null;
}

type Div = ComponentProps<"div">;
type Size = "sm"|"md"|"lg";
export function Glass({className="",variant,...props}:Div & {variant?:"regular"}) {
  // Keep large scrolling content and repeated cards out of the GPU surface list.
  const classes = "lg-glass "+className;
  if (/note-card|glass-panel-surface|settings-content/.test(className)) return <div className={classes+" pad-content"} {...props}/>;
  return <GlassSurface className={classes} radius={className.includes("tool-picker")?"capsule":24} {...props}/>;
}

type ButtonProps = ComponentProps<"button"> & {icon?:ReactNode;size?:Size;variant?:"filled"|"glass";destructive?:boolean};
export function Button({className="",icon,size,variant,destructive,children,...props}:ButtonProps) {
  const Element = variant==="filled" || /page-more|note-more|drag-handle/.test(className) ? "button" : GlassButton;
  return <Element type="button" className={"lg-button "+className} data-size={size} data-variant={variant}
    data-destructive={destructive||undefined} {...props}>{icon}{children}</Element>;
}
type Action = {label:string;icon:ReactNode;disabled?:boolean;onSelect:()=>void};
export function Toolbar({items,className="",...props}:Div & {items:(ReactElement|"spacer"|Action[])[]}) {
  const Root = className.includes("floating-zoom") ? GlassSurface : "div";
  const Group = Root==="div" ? GlassSurface : "div";
  return <Root role="toolbar" className={"lg-toolbar "+className} {...props}>
    {items.map((item,i)=>Array.isArray(item)?<Group key={i} className="lg-toolbar-group">
      {item.map(a=><button type="button" key={a.label} aria-label={a.label} title={a.label} disabled={a.disabled} onClick={a.onSelect}>{a.icon}</button>)}
    </Group>:item==="spacer"?<div key={i} style={{flex:1}}/>:<div key={i} className="lg-toolbar-slot">{item}</div>)}
  </Root>;
}
export function ToolbarTitle({title,subtitle,className=""}:{title:ReactNode;subtitle?:ReactNode;className?:string}) {
  return <div className={"lg-toolbar-title "+className}>{title}{subtitle}</div>;
}
export function Menu({items,align,icon,className="",open,onOpenChange,size,...props}:ButtonProps & {open?:boolean;onOpenChange?:(open:boolean)=>void;align?:"end";items:(Omit<Action,"label">&{label:ReactNode;destructive?:boolean})[]}) {
  const repeated=/page-more|note-more|folder-more/.test(className);
  return <GlassMenu open={open} onOpenChange={onOpenChange}><GlassMenuTrigger render={repeated?<button type="button"/>:undefined} className={"lg-button lg-menu "+className} data-size={size} {...props}>{icon}</GlassMenuTrigger>
    <GlassMenuPopup className="pad-menu" align={align} width={224}>
      {items.map(({label,...item},i)=><GlassMenuItem key={i} {...item}>{label}</GlassMenuItem>)}
    </GlassMenuPopup></GlassMenu>;
}
export function Dialog({title,description,actions,width=440,className,children,...props}:ComponentProps<typeof GlassDialog>&{
  title:string;description?:string;actions?:ReactNode;width?:number;className:string
}) {
  return <GlassDialog {...props}><GlassDialogPopup className={className} width={width}>
    <header><GlassDialogTitle>{title}</GlassDialogTitle>{props.dismissible!==false&&<button type="button" aria-label="閉じる" onClick={()=>props.onOpenChange?.(false)}><X/></button>}</header>
    {description&&<GlassDialogDescription>{description}</GlassDialogDescription>}
    {children}{actions&&<footer>{actions}</footer>}
  </GlassDialogPopup></GlassDialog>;
}

type Choices = {items:{value:string;label:ReactNode}[];value:string|null;onValueChange:(v:string)=>void;size?:Size;className?:string;"aria-label"?:string};
export function Select({items,value,onValueChange,size,className="",...props}:Choices & {id?:string}) {
  const [container,setContainer]=useState<HTMLElement|null>(null);
  const captureHost=useCallback((node:HTMLButtonElement|null)=>{
    // Keep nested options in the native popover’s top layer.
    if(node)setContainer(node.closest<HTMLElement>("[popover]"));
  },[]);
  return <GlassSelect value={value} onValueChange={onValueChange}>
    <GlassSelectTrigger ref={captureHost} className={"pad-select "+className} size={size==="sm"?"sm":"default"} {...props}>{items.find(i=>i.value===value)?.label}</GlassSelectTrigger>
    <GlassSelectPopup container={container} className="pad-menu">{items.map(i=><GlassSelectOption key={i.value} value={i.value}>{i.label}</GlassSelectOption>)}</GlassSelectPopup>
  </GlassSelect>;
}
export function SegmentedControl({items,className="",size,...props}:Choices) {
  const index=items.findIndex(item=>item.value===props.value);
  return <GlassSegmented style={{"--choice-count":items.length,"--choice-position":index,"--choice-visible":index<0?0:1} as React.CSSProperties} labelsInGlass={false} className={"lg-segmented "+className} kind="radio" {...props}>
    {items.map(i=><GlassSegmentedItem className="lg-tab" key={i.value} value={i.value}><span className="lg-tab-text">{i.label}</span></GlassSegmentedItem>)}
  </GlassSegmented>;
}
export function RadioGroup({items,value,onValueChange,className,...props}:Choices & {name:string;disabled:boolean}) {
  return <div role="radiogroup" className={"lg-radio-group "+className} aria-label={props["aria-label"]}>
    {items.map(i=><label className="lg-radio" key={i.value}><input type="radio" name={props.name} disabled={props.disabled} checked={value===i.value} onChange={()=>onValueChange(i.value)}/>{i.label}</label>)}
  </div>;
}
export function Switch(props:ComponentProps<typeof GlassSwitch>){return <GlassSwitch className="lg-switch" {...props}/>}
export function Slider(props:ComponentProps<typeof GlassSlider>){return <GlassSlider className="lg-slider" {...props}/>}
export const Spinner=()=> <LoaderCircle className="spin"/>;
export function Input({icon,clearable,onValueChange,...props}:ComponentProps<"input">&{icon?:ReactNode;clearable?:boolean;onValueChange:(v:string)=>void}){
  return <span className="lg-input">{icon}<input {...props} onChange={e=>onValueChange(e.target.value)}/>
    {clearable&&!!props.value&&<button type="button" aria-label="クリア" onClick={()=>onValueChange("")}><X size={16}/></button>}</span>;
}
export const SearchField=Input;

const SidebarContext=createContext({open:true,mobile:false,toggle:()=>{},setOpenMobile:(_open:boolean)=>{}});
export const useSidebar=()=>useContext(SidebarContext);
export function SidebarProvider({shortcut,breakpoint=0,open,onOpenChange,className="",...props}:Div & {
  shortcut?:boolean;breakpoint?:number;open?:boolean;onOpenChange?:(v:boolean)=>void
}) {
  const [mobile,setMobile]=useState(()=>innerWidth<breakpoint);
  const [drawer,setDrawer]=useState(false);
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    const resize=()=>{setMobile(innerWidth<breakpoint);if(innerWidth>=breakpoint)setDrawer(false)};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setDrawer(false)};
    window.addEventListener("resize",resize);
    window.addEventListener("keydown",escape);
    return ()=>{window.removeEventListener("resize",resize);window.removeEventListener("keydown",escape)};
  },[breakpoint]);
  const shown=open??(mobile?drawer:visible);
  const toggle=()=> (onOpenChange??(mobile?setDrawer:setVisible))(!shown);
  return <SidebarContext.Provider value={{open:shown,mobile,toggle,setOpenMobile:setDrawer}}>
    <div className={"lg-sidebar-wrapper "+className} {...props}/>
  </SidebarContext.Provider>;
}
export function Sidebar({collapsible,className,...props}:Div & {collapsible?:"none"}) {
  const {open,mobile,toggle}=useSidebar();
  return <>{mobile&&open&&<button className="drawer-dismiss" aria-label="一覧を閉じる" onClick={toggle}/>}
    <aside className="lg-sidebar" inert={!open} data-closed={!open||undefined} data-mobile={mobile||undefined}>
      <GlassSurface className={"lg-sidebar-panel "+className} radius={24} {...props}/>
    </aside></>;
}
export function SidebarTrigger(props:ButtonProps){const {open,toggle}=useSidebar();return <Button aria-expanded={open} onClick={toggle} {...props}/>}
function section(name:string){return ({className="",...props}:Div)=><div className={"lg-sidebar-"+name+" "+className} {...props}/>}
export const SidebarInset=section("inset"), SidebarHeader=section("header"), SidebarContent=section("content"),
  SidebarGroup=section("group"), SidebarGroupContent=section("group-content"), SidebarMenu=section("menu"), SidebarMenuItem=section("menu-item");
export function SidebarMenuButton({size,isActive,className="",...props}:ButtonProps & {isActive:boolean}){
  return <button type="button" className={"lg-sidebar-menu-button "+className} data-active={isActive||undefined} {...props}/>;
}

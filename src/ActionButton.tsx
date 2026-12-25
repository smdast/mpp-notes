import {Children,isValidElement,type ButtonHTMLAttributes,type ReactNode,type Ref} from "react";
import {Button} from "./PadUI";

function textOf(content:ReactNode):string {
  return Children.toArray(content).map(child =>
    typeof child==="string" || typeof child==="number" ? String(child)
      : isValidElement<{children?:ReactNode}>(child) ? textOf(child.props.children) : "",
  ).join(" ").trim();
}

export function ActionButton({children, className="", ref, ...props}: ButtonHTMLAttributes<HTMLButtonElement> & {ref?:Ref<HTMLButtonElement>}) {
  const label = props["aria-label"] || textOf(children) || props.title || "操作";
  const variant = /\b(primary|new-note)\b/.test(className) ? "filled" : "glass";
  const iconOnly = isValidElement(children) && !textOf(children);
  return <Button
    icon={iconOnly ? children : undefined}
    {...props}
    ref={ref}
    aria-label={label}
    className={`notes-action ${className}`}
    variant={variant}
    destructive={/\b(danger|delete-pen)\b/.test(className)}
    size={/\b(tool|icon-button|library-back)\b/.test(className) ? "lg" : "md"}
  >{iconOnly ? undefined : children}</Button>;
}

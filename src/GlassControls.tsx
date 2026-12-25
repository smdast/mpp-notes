import {Button, Select, Input, SearchField, Slider as GlassSlider} from "./PadUI";
import {useId, useState, type ComponentProps} from "react";

type ActionProps = Omit<ComponentProps<typeof Button>, "variant"> & {
  label: string;
  variant?: "primary" | "destructive" | "ghost";
  isIconOnly?: boolean;
  isDisabled?: boolean;
};

export function LabeledButton({label, isIconOnly, isDisabled, variant, ...props}: ActionProps) {
  return <Button
    aria-label={label}
    disabled={isDisabled}
    variant={variant === "primary" ? "filled" : "glass"}
    destructive={variant === "destructive"}
    {...props}
  >{isIconOnly ? undefined : label}</Button>;
}

type FieldProps = {
  label: string;
  isLabelHidden?: boolean;
  containerClassName?: string;
};

type TextInputProps = FieldProps & {
  type?: "search" | "text";
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  hasAutoFocus?: boolean;
  isRequired?: boolean;
  hasClear?: boolean;
  startIcon?: React.ReactNode;
  status?: {type: "error"; message: string};
};

export function TextInput({
  label, isLabelHidden, containerClassName, type, onChange, hasAutoFocus, isRequired,
  hasClear, startIcon, status, ...props
}: TextInputProps) {
  const id = useId();
  const Field = type === "search" ? SearchField : Input;
  return <label className={`glass-field ${containerClassName ?? ""}`} htmlFor={id}>
    {!isLabelHidden && <span>{label}</span>}
    <Field
      {...props}
      id={id}
      aria-label={label}
      aria-invalid={status ? true : undefined}
      aria-describedby={status ? `${id}-error` : undefined}
      onValueChange={onChange}
      autoFocus={hasAutoFocus}
      required={isRequired}
      clearable={hasClear}
      icon={startIcon}
    />
    {status && <span className="glass-field-error" id={`${id}-error`} role="alert">{status.message}</span>}
  </label>;
}

type ComboboxFieldProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  options: ComponentProps<typeof Select>["items"];
  size?: ComponentProps<typeof Select>["size"];
};

export function ComboboxField({label, isLabelHidden, containerClassName, value, onChange, options, size}: ComboboxFieldProps) {
  const id = useId();
  const [filter,setFilter]=useState("");
  const matches=options.filter(item=>String(item.label).toLowerCase().includes(filter.trim().toLowerCase()));
  return <div className={`glass-field ${containerClassName ?? ""}`}>
    {!isLabelHidden && <label htmlFor={id}>{label}</label>}
    {options.length>7&&<SearchField aria-label={label+"を絞り込む"} placeholder="候補を検索" value={filter} onValueChange={setFilter} clearable/>}
    {matches.length?<Select id={id} aria-label={label} items={matches} value={value} size={size} onValueChange={v=>{setFilter("");onChange(v)}}/>:<span>一致する候補がありません</span>}
  </div>;
}

type SliderProps = Omit<ComponentProps<typeof GlassSlider>, "onValueChange"> & {
  label: string;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
};

export function Slider({label, value, onChange, formatValue = String, ...props}: SliderProps) {
  return <label className="glass-field glass-range">
    <span className="glass-range-label"><span>{label}</span><output>{formatValue(value)}</output></span>
    <GlassSlider aria-label={label} aria-valuetext={formatValue(value)} value={value} onValueChange={onChange} {...props}/>
  </label>;
}

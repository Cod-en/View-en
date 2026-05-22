import styles from "../app/main.module.css"
import { Padlocksvg, Searchsvg, UnlockSvg } from "./svgPack";
import { useRef, useEffect, useState, SetStateAction } from "react";


type PasswordTypes = 'text' | 'password'

type PasswordProps = {
  name?: string
  value: string
  classes: string
  placeholder?: string
  style?: { readonly [key: string]: string }
  onChange: ( e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement > )=> void
}

type ExtraProps = {
  rev?: boolean
  text?: string,
  classes?: string
  editting?: boolean
  svg?: React.ReactNode
}

type ChatProps = {
  name?: string
  value: string
  type?: string
  style?: Object
  classes?: string
  maxHeight?: string
  autoFocus?: boolean
  placeholder?: string
  onChange: ( e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement > )=> void
}

export const PasswordTypeToggle = ({ type , setType }: {
  type: PasswordTypes,
  setType: React.Dispatch<SetStateAction<PasswordTypes>>
}) => {
  return (
    <span onClick={()=> setType( prev => prev === 'password' ? 'text' : 'password' )} style={{ top: 'calc(50% - 15px)', left: 'auto', padding: '0', right: '12px', color: 'inherit', cursor: 'pointer', boxShadow: 'none', position: 'absolute', backgroundColor: 'transparent'}}>
      {type === 'password' ? UnlockSvg('BIG') : Padlocksvg('BIG')}
    </span>
  )
}

export const PasswordInput = ({
  value ,
  classes ,
  onChange ,
  name="password",
  placeholder = 'Enter Password' , 
  style = {}} : PasswordProps ) => {
    
  const [ type , setType ] = useState<PasswordTypes>('password')

  return <div className={classes}>
    <Input type={type} value={value} placeholder={placeholder} onChange={onChange} style={{ ...style , paddingRight: '30px' }} name={name}/>
    <PasswordTypeToggle type={type}  setType={setType}/>
  </div>
}

export function Input({
  style,
  value ,
  name = '',
  onChange ,
  type='text',
  classes = '',
  autoFocus = false,
  placeholder = ''}: ChatProps) {
  return  (
    <input
      type={type}
      name={name}
      value={value}
      style={style}
      autoCorrect="true"
      autoComplete="true"
      className={classes}
      onChange={onChange}
      autoFocus={autoFocus}
      placeholder={placeholder} />
  )
}

export function ChatInput({
  value ,
  style ,
  onChange ,
  classes = '',
  autoFocus = false,
  maxHeight = '150px',
  placeholder = 'Start new message'}: ChatProps ) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const resize = () => {
      const el = textareaRef.current;
      if (!el) return
      el.style.height = "auto"
      el.style.height = Math.min(el.scrollHeight, 200) + "px"// 200px = max-height
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [ value ]);

  return (
    <textarea
      value={value}
      ref={textareaRef}
      autoCorrect="true"
      autoComplete="true"
      onChange={onChange}
      className={classes}
      autoFocus={autoFocus}
      placeholder={placeholder}
      rows={1}
      style={{
        resize: "none",
        padding: "5px",
        fontSize: "14px",
        lineHeight: "1.5",
        overflowY: "auto",
        maxHeight: maxHeight,
        ...style,
      }}
    />
  );
}

export const SearchBar = ({ value , placeholder , handleSearch }: { value: string , placeholder?: string , handleSearch: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >)=> void }) => {
    return (
      <div className={styles.searchbar}>
        <div className={styles.search}>
          <Input value={ value } placeholder={ placeholder || 'Start search' } onChange={handleSearch} />
          <span> {Searchsvg()} </span>
        </div>
      </div>
    )
  }

export const EdittablePack = ({
  style,
  value,
  onChange,
  text = '' ,
  placeholder,
  rev = false,
  classes = '',
  svg = <></> ,
  editting = false,
}: ChatProps & ExtraProps ) => {
  if ( !editting ) return (
    <div style={style} className={classes}> { svg } <span> { value } </span> </div>
  )
  else return (
    <div style={style} className={`${classes} ${styles.editting} ${rev ? styles.rev : '' }`}>
      { svg }
      { rev ? 
        <Input value={text} placeholder={placeholder} onChange={onChange}/> :
        <ChatInput value={text} placeholder={placeholder} onChange={onChange} maxHeight='275px'/>
      }
    </div>
  )
}

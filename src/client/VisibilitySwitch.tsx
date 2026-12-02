import {useId} from 'react';

export function VisibilitySwitch({label,help,checked,onChange}:{
  label:string;
  help:string;
  checked:boolean;
  onChange:(checked:boolean)=>void;
}) {
  const id=useId();
  return <div className="wt-visibility-row">
    <div><label htmlFor={id}>{label}</label><p id={id+'-help'}>{help}</p></div>
    <input id={id} type="checkbox" role="switch" checked={checked} aria-describedby={id+'-help'} onChange={e=>onChange(e.target.checked)}/>
  </div>;
}

/** Preserve the native account menu, its original actions, and its keyboard behavior. */
import { Children, cloneElement, createElement, isValidElement, type ReactNode } from 'react';
import {BadgeIcon} from './BadgeIcon.ts';
interface MenuProps {items?:{id:string;label:ReactNode;icon?:ReactNode}[];onSelect?:(id:string)=>void;onClose?:()=>void;children?:ReactNode;}
// Match the account menu's 16px currentColor outline icons and shared icon column.
const badgeIcon=createElement(BadgeIcon);
/** Decorate the original render tree, without querying or mutating DOM. */
export function addBadgeMenu(node:ReactNode,label:string,open:()=>void):ReactNode {
 if(!isValidElement<MenuProps>(node))return node;
 const props=node.props;
 if(Array.isArray(props.items)&&props.items.some(i=>i?.id==='settings')&&props.items.some(i=>i?.id==='contact')){
  if(props.items.some(i=>i?.id==='whale-trail'))return node;
  const position=props.items.findIndex(i=>i?.id==='settings')+1;
  return cloneElement(node,{items:[...props.items.slice(0,position),{id:'whale-trail',label,icon:badgeIcon},...props.items.slice(position)],onSelect:(id:string)=>{
   if(id==='whale-trail'){props.onClose?.();open();}else props.onSelect?.(id);
  }});
 }
 if(props.children!==undefined)return cloneElement(node,{},Children.map(props.children,c=>addBadgeMenu(c,label,open)));
 return node;
}

export interface AccountMenuSeat {
 button: HTMLButtonElement;
 iconClass: string;
 labelClass: string;
}

/** rc.5's settings launcher owns a notifications child. Keep the owner mounted.
 * Its portaled menu includes every button[role=menuitem] in native keyboard navigation. */
export function watchAccountMenu(doc: Document, mount: (seat: AccountMenuSeat | null) => void, open: () => void) {
 if(!doc.body||!doc.defaultView?.MutationObserver)return()=>{};
 const triggerSelector = 'button[data-signed-out][data-collapsed][aria-haspopup="menu"]';
 const menuSelector = '[role="menu"][data-anchor-side="top"]';
 let seat: AccountMenuSeat | null = null;
 let row: HTMLElement | null = null;
 let accountExpanded = false;
 function clear() {
  if (!seat) return;
  row?.remove();
  row = null;
  seat = null;
  mount(null);
 }
 function sync() {
  const trigger = doc.querySelector<HTMLButtonElement>(triggerSelector + '[aria-expanded="true"]');
  accountExpanded = !!trigger;
  if (!trigger) { clear(); return; }
  const owner = trigger.getAttribute('aria-controls');
  const linked = owner && doc.getElementById(owner);
  const menus = linked ? (linked.matches('[role="menu"]') ? [linked] : linked.querySelectorAll('[role="menu"]')) : doc.querySelectorAll(menuSelector);
  for (const menu of Array.from(menus)) {
   const buttons = Array.from(menu.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not([data-whale-menu-item])'));
   const label = (el: HTMLButtonElement) => (el.children[1]?.textContent ?? el.getAttribute('aria-label') ?? el.textContent)?.trim();
   if (buttons.some(el=>['我的徽章','My badges','My Badges'].includes(label(el)??''))) continue;
   const settings = buttons.find(b=>label(b)==='设置'||label(b)==='Settings') ?? buttons[0];
   const feedback = buttons.find(b=>label(b)==='意见反馈'||label(b)==='Feedback') ?? buttons[1];
   if (!settings || !feedback || settings===feedback) continue;
   const wrapped = settings.parentElement !== feedback.parentElement;
   const settingsRow = wrapped ? settings.parentElement : settings;
   const feedbackRow = wrapped ? feedback.parentElement : feedback;
   if (!settingsRow || !feedbackRow || settingsRow.parentElement !== feedbackRow.parentElement) continue;
   const shortcut = settings.getAttribute('aria-keyshortcuts') ?? '';
   const settingsLabel = label(settings);
   const feedbackLabel = label(feedback);
   const knownLabels = (settingsLabel === '设置' && feedbackLabel === '意见反馈')
    || (settingsLabel === 'Settings' && feedbackLabel === 'Feedback');
   if (!knownLabels && !(buttons.length===3 && shortcut.endsWith('+,'))) continue;
   if (seat && row?.previousElementSibling === settingsRow) return;
   clear();
   const button = doc.createElement('button');
   button.type = 'button';
   button.setAttribute('role', 'menuitem');
   button.dataset.whaleMenuItem = '';
   button.className = feedback.className;
   button.onclick = () => {
    // Close through the native anchor. The dialog's focus trap records it for focus return.
    trigger.focus();
    if (trigger.getAttribute('aria-expanded') === 'true') trigger.click();
    open();
   };
   row = button;
   if (wrapped) {
    row = doc.createElement('div');
    row.className = feedbackRow.className;
    row.append(button);
   }
   settingsRow.after(row);
   seat = {button, iconClass: feedback.children[0]?.className ?? '', labelClass: feedback.children[1]?.className ?? ''};
   mount(seat);
   return;
  }
  clear();
 }
 const observer = new doc.defaultView!.MutationObserver(records => {
  if (records.some(record => {
   const target = record.target as Element;
   if (record.type === 'attributes') return target.matches(triggerSelector);
   if (!accountExpanded) return false;
   if (target.closest?.('[role=menu]') || (seat && !seat.button.isConnected)) return true;
   return Array.from(record.addedNodes).some(node => node.nodeType === 1 &&
    ((node as Element).matches('[role=menu]') || (node as Element).querySelector('[role=menu]')));
  })) sync();
 });
 observer.observe(doc.body, {subtree:true, childList:true, attributes:true, attributeFilter:['aria-expanded']});
 sync();
 return () => { observer.disconnect(); row?.remove(); seat = null; };
}

'use client';
// Editor teks visual ringan (tanpa library): tim marketing tidak perlu menulis HTML. Tombol "HTML" tetap ada untuk yang butuh.
import {useRef,useState,useEffect} from 'react';
export default function Rich({value,onChange,onImage,min=300}){
 const ref=useRef(null),sel=useRef(null),[html,setHtml]=useState(false);
 useEffect(()=>{if(!html&&ref.current&&ref.current.innerHTML!==(value||''))ref.current.innerHTML=value||''},[html]);// eslint-disable-line
 const emit=()=>onChange(ref.current.innerHTML);
 const cmd=(c,a)=>{ref.current.focus();document.execCommand(c,false,a);emit()};
 const keep=e=>e.preventDefault();
 const T=({c,a,l,t})=><button type="button" title={t||l} onMouseDown={keep} onClick={()=>cmd(c,a)}>{l}</button>;
 const link=()=>{const u=prompt('Alamat link (https://… atau /halaman):');if(u)cmd('createLink',u)};
 const img=()=>{const s=getSelection();sel.current=s.rangeCount?s.getRangeAt(0).cloneRange():null;
  onImage(url=>{ref.current.focus();if(sel.current){const g=getSelection();g.removeAllRanges();g.addRange(sel.current)}
   document.execCommand('insertHTML',false,`<img src="${url}" alt="" style="max-width:100%;height:auto">`);emit()})};
 return <div className="rich">
  <div className="rich-bar">
   {!html&&<><T c="formatBlock" a="h2" l="H2" t="Judul besar"/><T c="formatBlock" a="h3" l="H3" t="Sub judul"/><T c="formatBlock" a="p" l="¶" t="Paragraf biasa"/>
   <T c="bold" l={<b>B</b>} t="Tebal"/><T c="italic" l={<i>I</i>} t="Miring"/>
   <T c="insertUnorderedList" l="• Daftar"/><T c="insertOrderedList" l="1. Daftar"/><T c="formatBlock" a="blockquote" l="❝" t="Kutipan"/>
   <button type="button" onMouseDown={keep} onClick={link}>🔗 Link</button>{onImage&&<button type="button" onMouseDown={keep} onClick={img}>🖼 Gambar</button>}
   <T c="removeFormat" l="Tx" t="Hapus format"/></>}
   <span style={{flex:1}}/><button type="button" className={html?'on':''} onClick={()=>setHtml(!html)}>{html?'← Visual':'</> HTML'}</button>
  </div>
  {html?<textarea className="rich-html" style={{minHeight:min}} value={value||''} onChange={e=>onChange(e.target.value)}/>
  :<div ref={ref} className="rich-area art-prev" style={{minHeight:min}} contentEditable suppressContentEditableWarning onInput={emit}
    onPaste={e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}}/>}
 </div>}

const contact=document.getElementById('contact')
;(()=>{
const $=s=>document.querySelector(s)
const contactForm=contact.querySelector('form'),sendContact=$('#contactSend'),contactStatus=$('#contactStatus')
$('#contactOpen').onclick=()=>{
 window.clearInput?.()
 if(!sendContact.disabled)contactStatus.textContent=''
 contact.showModal()
}
$('#contactClose').onclick=()=>contact.close()
contact.onclose=()=>window.clearInput?.()
contactForm.oninput=e=>{
 e.target.setCustomValidity('')
 if(!sendContact.disabled)contactStatus.textContent=''
}
contactForm.onsubmit=async e=>{
 e.preventDefault()
 if(sendContact.disabled)return
 const fields=[...contactForm.querySelectorAll('input,textarea')]
 for(const field of fields){
 field.value=field.value.trim()
 if(!field.reportValidity())return
 }
 const data=new FormData(contactForm)
 sendContact.disabled=true
 fields.forEach(field=>field.readOnly=true)
 contactStatus.textContent='보내는 중…'
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),18000)
 try{
 const res=await fetch(contactForm.action,{method:'POST',headers:{Accept:'application/json'},body:data,signal:controller.signal})
 if(!res.ok)throw Error('Submission failed')
 contactForm.reset()
 contactStatus.textContent='문의가 접수되었습니다. 감사합니다!'
 }catch{
 contactStatus.textContent='전송을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'
 }finally{
 clearTimeout(timer)
 fields.forEach(field=>field.readOnly=false)
 sendContact.disabled=false
 }
}

})()

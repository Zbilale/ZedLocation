function switchTab(tab){
  document.querySelectorAll('.tab-btn').forEach((b,i)=>b.classList.toggle('active', (i===0&&tab==='login')||(i===1&&tab==='register')));
  document.getElementById('panel-login').classList.toggle('active', tab==='login');
  document.getElementById('panel-register').classList.toggle('active', tab==='register');
}

function showMsg(id, text, type){
  const el=document.getElementById(id);
  el.textContent=text;
  el.className='msg '+type+' show';
}

async function doLogin(){
  const username=document.getElementById('login-username').value.trim();
  const password=document.getElementById('login-password').value;
  if(!username||!password){showMsg('login-msg','Veuillez remplir tous les champs.','error');return;}

  const fd=new FormData();
  fd.append('username',username);fd.append('password',password);

  const res=await fetch('login.php',{method:'POST',body:fd});
  const data=await res.json();

  if(data.success){
    showMsg('login-msg',data.success,'success');
    sessionStorage.setItem('fullname',data.fullname);
    sessionStorage.setItem('username',data.username);
    sessionStorage.setItem('is_admin', data.is_admin ? 'true' : 'false');
    const dest = data.is_admin ? 'admin.html' : 'index.html';
    setTimeout(()=>window.location.href=dest,1000);
  } else {
    showMsg('login-msg',data.error,'error');
  }
}

async function doRegister(){
  const fullname=document.getElementById('reg-fullname').value.trim();
  const username=document.getElementById('reg-username').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const password=document.getElementById('reg-password').value;
  const confirm=document.getElementById('reg-confirm').value;

  const fd=new FormData();
  fd.append('fullname',fullname);fd.append('username',username);
  fd.append('email',email);fd.append('password',password);fd.append('confirm',confirm);

  const res=await fetch('register.php',{method:'POST',body:fd});
  const data=await res.json();

  if(data.success){
    showMsg('register-msg',data.success,'success');
    setTimeout(()=>switchTab('login'),1500);
  } else {
    showMsg('register-msg',data.error,'error');
  }
}

// Enter key support
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    if(document.getElementById('panel-login').classList.contains('active')) doLogin();
    else doRegister();
  }
});
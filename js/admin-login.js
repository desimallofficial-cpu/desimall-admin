
const DesiMallAdminLogin = {
  key:'desimall_admin_session',

  next(){
    const p=new URLSearchParams(location.search);
    const raw=String(p.get('next')||'index.html');
    if(!raw || raw.includes('://') || raw.startsWith('//')) return 'index.html';
    return raw;
  },

  message(text,type='error'){
    const box=document.getElementById('adminLoginMessage');
    box.className=`login-message show ${type}`;
    box.textContent=text;
  },

  clearMessage(){
    const box=document.getElementById('adminLoginMessage');
    box.className='login-message';
    box.textContent='';
  },

  readSession(){
    try{return JSON.parse(localStorage.getItem(this.key)||'null')}catch(_){return null}
  },

  saveSession(r){
    const value={
      token:r.token||r.session?.access_token||'',
      refreshToken:r.refreshToken||r.session?.refresh_token||'',
      expiresAt:r.expiresAt||r.session?.expires_at||null,
      session:r.session||null,
      admin:r.admin||null,
      savedAt:Date.now()
    };
    localStorage.setItem(this.key,JSON.stringify(value));
    return value;
  },

  async validateExisting(){
    const s=this.readSession();
    if(!s?.token)return false;
    try{
      const r=await DesiMallAPI.adminSession(s.token);
      if(r?.success){
        location.replace(this.next());
        return true;
      }
    }catch(_){}
    localStorage.removeItem(this.key);
    return false;
  },

  async submit(){
    const identifier=String(adminIdentifier.value||'').trim();
    const password=String(adminPassword.value||'');

    if(!identifier){
      this.message('Email ya mobile number enter karein.');
      adminIdentifier.focus();
      return;
    }
    if(!password){
      this.message('Password enter karein.');
      adminPassword.focus();
      return;
    }

    adminLoginButton.disabled=true;
    adminLoginButton.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i><span>Signing in...</span>';
    this.message('Admin account verify ho raha hai...','info');

    try{
      const r=await DesiMallAPI.adminLogin({
        Identifier:identifier,
        Password:password
      });

      if(!r?.success || !(r.token||r.session?.access_token)){
        throw new Error(r?.message||'Admin login failed.');
      }

      this.saveSession(r);

      const check=await DesiMallAPI.adminSession(
        r.token||r.session?.access_token
      );

      if(!check?.success){
        localStorage.removeItem(this.key);
        throw new Error(check?.message||'Admin session verification failed.');
      }

      location.replace(this.next());
    }catch(error){
      this.message(error?.message||'Admin login failed. Please try again.');
      adminLoginButton.disabled=false;
      adminLoginButton.innerHTML='<span>Sign in to Admin</span><i class="fa-solid fa-arrow-right"></i>';
    }
  },

  async init(){
    adminLoginForm.addEventListener('submit',e=>{
      e.preventDefault();
      this.clearMessage();
      this.submit();
    });

    toggleAdminPassword.addEventListener('click',()=>{
      const show=adminPassword.type==='password';
      adminPassword.type=show?'text':'password';
      toggleAdminPassword.innerHTML=
        `<i class="fa-regular ${show?'fa-eye-slash':'fa-eye'}"></i>`;
      toggleAdminPassword.setAttribute(
        'aria-label',show?'Hide password':'Show password'
      );
    });

    await this.validateExisting();
  }
};

document.addEventListener('DOMContentLoaded',()=>DesiMallAdminLogin.init());

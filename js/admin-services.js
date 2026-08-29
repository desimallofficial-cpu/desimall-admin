
const AdminServices={
  token:'',data:null,
  esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));},
  async init(){try{this.token=JSON.parse(localStorage.getItem('desimall_admin_session')||'{}')?.token||''}catch{}if(!this.token)return location.replace('login.html');refreshServices.onclick=()=>this.load();await this.load()},
  async load(){const r=await DesiMallAPI.getAdminServices(this.token);if(!r.success)return alert(r.message||'Could not load Services');this.data=r;const s=r.stats||{};svcProviders.textContent=s.providers||0;svcActiveProviders.textContent=s.activeProviders||0;svcPending.textContent=s.pendingCustomVerticals||0;svcBookings.textContent=s.bookings||0;this.render()},
  render(){
    const pending=(this.data.verticals||[]).filter(x=>x.IsCustom&&x.ApprovalStatus==='pending');
    customVerticalList.innerHTML=pending.length?pending.map(x=>`<div class="svc-admin-row"><div><h3>${this.esc(x.Name)} <span class="pending-chip">Pending</span></h3><p>${this.esc(x.Description||'No description')}</p><p>${this.esc(x.Code)}</p></div><div class="svc-admin-actions"><button class="approve" onclick="AdminServices.vertical('${this.esc(x.VerticalID)}','approve')">Approve</button><button class="reject" onclick="AdminServices.vertical('${this.esc(x.VerticalID)}','reject')">Reject</button></div></div>`).join(''):'<div style="padding:30px;text-align:center;color:#7f91a6;font-size:10px">No custom vertical awaiting review.</div>';
    providerAdminList.innerHTML=(this.data.providers||[]).length?(this.data.providers||[]).map(p=>{
      const pending=Number(p.Account?.pendingPayout||0);
      return `<div class="svc-admin-row"><div><h3>${this.esc(p.BusinessName)}</h3><p>${this.esc(p.Seller?.shop_name||'')} · ${p.ServicePincodes?.length||0} pincodes · ⭐ ${Number(p.Rating||0).toFixed(1)}</p><p style="margin-top:4px;color:${pending>0?'#4ade80':'#8fa2b8'}">Services payout available: ₹${pending.toLocaleString('en-IN',{maximumFractionDigits:2})}</p></div><div class="svc-admin-actions">${pending>0?`<button class="approve" onclick="AdminServices.payout('${this.esc(p.ProviderID)}',${pending})">Pay ₹${pending.toLocaleString('en-IN',{maximumFractionDigits:2})}</button>`:''}<button class="${p.IsActive?'reject':'approve'}" onclick="AdminServices.provider('${this.esc(p.ProviderID)}',${!p.IsActive})">${p.IsActive?'Disable':'Enable'}</button></div></div>`;
    }).join(''):'<div style="padding:30px;text-align:center;color:#7f91a6;font-size:10px">No Services providers yet.</div>';
  },
  async vertical(id,action){const r=await DesiMallAPI.moderateServiceVertical(id,action,this.token);if(!r.success)return alert(r.message||'Update failed');await this.load()},
  async provider(id,active){const r=await DesiMallAPI.updateAdminServiceProvider(id,{IsActive:active},this.token);if(!r.success)return alert(r.message||'Update failed');await this.load()},
  async payout(id,amount){
    if(!confirm(`Record Services payout of ₹${Number(amount||0).toLocaleString('en-IN',{maximumFractionDigits:2})}?`))return;
    const mode=(prompt('Payment mode (UPI / bank / cash):','upi')||'upi').trim();
    const ref=(prompt('Transaction / UTR / reference number:','')||'').trim();
    if(!ref && !confirm('No transaction reference entered. Continue anyway?'))return;
    const note=(prompt('Admin note (optional):','')||'').trim();
    const r=await DesiMallAPI.payAdminServiceProvider(id,{PaymentMode:mode,ReferenceNo:ref,Note:note},this.token);
    if(!r.success)return alert(r.message||'Services payout failed');
    alert(`Services payout ₹${Number(r.payout?.Amount||amount).toLocaleString('en-IN',{maximumFractionDigits:2})} recorded.`);
    await this.load();
  }
};
document.addEventListener('DOMContentLoaded',()=>AdminServices.init());

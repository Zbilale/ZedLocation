// ── Guard: redirect non-admins ──────────────────────────
const isAdmin = sessionStorage.getItem('is_admin');
const fullname = sessionStorage.getItem('fullname') || 'Admin';
if (isAdmin !== 'true') { window.location.href = 'index.html'; }

// ── Set user info ───────────────────────────────────────
document.getElementById('sb-name').textContent = fullname;
document.getElementById('sb-avatar').textContent = fullname.charAt(0).toUpperCase();

// ── Navigation ──────────────────────────────────────────
const titles = {
  dashboard: 'Vue d\'ensemble <span>/ Dashboard</span>',
  cars: 'Gestion <span>/ Voitures</span>',
  users: 'Gestion <span>/ Utilisateurs</span>',
  reservations: 'Gestion <span>/ Réservations</span>'
};

function showPage(page, btn){
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  if(btn) btn.classList.add('active');
  document.getElementById('topbar-title').innerHTML = titles[page] || page;
  document.getElementById('topbar-add-btn').style.display = page === 'cars' ? 'block' : 'none';

  if(page === 'cars') loadCars();
  else if(page === 'users') loadUsers();
  else if(page === 'reservations') loadReservations();
}

// ── Stats ───────────────────────────────────────────────
async function loadStats(){
  const res = await fetch('admin_api.php?action=stats');
  const d = await res.json();
  document.getElementById('s-total-cars').textContent = d.total_cars;
  document.getElementById('s-dispo').textContent = d.dispo_cars;
  document.getElementById('s-loue').textContent = d.loue_cars;
  document.getElementById('s-revenue').textContent = parseFloat(d.revenue).toFixed(0) + '€';
  document.getElementById('s-users').textContent = d.total_users;
  document.getElementById('s-total-res').textContent = d.total_res;
  document.getElementById('s-pending').textContent = d.pending_res;
}

// ── Cars ────────────────────────────────────────────────
async function loadCars(){
  const res = await fetch('admin_api.php?action=cars');
  const cars = await res.json();

  // Dashboard preview (first 5)
  const dashBody = document.getElementById('dash-cars-body');
  dashBody.innerHTML = cars.slice(0,5).map(c => `
    <tr>
      <td><img class="car-thumb" src="${c.image_path||'https://via.placeholder.com/52x38'}" alt=""></td>
      <td>${c.brand}</td>
      <td>${c.model}</td>
      <td><strong>${parseFloat(c.price_per_day).toFixed(0)}€</strong></td>
      <td><span class="badge ${c.available==1?'badge-green':'badge-red'}">${c.available==1?'Disponible':'Loué'}</span></td>
    </tr>
  `).join('') || '<tr class="empty-row"><td colspan="5">Aucune voiture.</td></tr>';

  // Full cars table
  const body = document.getElementById('cars-body');
  body.innerHTML = cars.map(c => `
    <tr>
      <td><img class="car-thumb" src="${c.image_path||'https://via.placeholder.com/52x38'}" alt=""></td>
      <td><strong>${c.brand}</strong></td>
      <td>${c.model}</td>
      <td>${c.year}</td>
      <td>${parseFloat(c.price_per_day).toFixed(0)}€</td>
      <td><span class="badge ${c.available==1?'badge-green':'badge-red'}">${c.available==1?'Disponible':'Loué'}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick='openEditModal(${JSON.stringify(c).replace(/'/g,"&#39;")})'>✏️ Éditer</button>
          <button class="btn-del" onclick="askDelete(${c.id})">🗑️ Supprimer</button>
        </div>
      </td>
    </tr>
  `).join('') || '<tr class="empty-row"><td colspan="7">Aucune voiture enregistrée.</td></tr>';
}

// ── Users ───────────────────────────────────────────────
async function loadUsers(){
  const res = await fetch('admin_api.php?action=users');
  const users = await res.json();
  const body = document.getElementById('users-body');
  body.innerHTML = users.map(u => `
    <tr>
      <td style="color:var(--gray)">#${u.id}</td>
      <td><strong>${u.fullname}</strong></td>
      <td><span class="badge ${u.username.startsWith('!')?'badge-red':'badge-blue'}">${u.username}</span></td>
      <td style="color:var(--light)">${u.email}</td>
      <td style="color:var(--gray);font-size:13px">${new Date(u.created_at).toLocaleDateString('fr-FR')}</td>
    </tr>
  `).join('') || '<tr class="empty-row"><td colspan="5">Aucun utilisateur.</td></tr>';
}

// ── Reservations ─────────────────────────────────────────
async function loadReservations(){
  const res = await fetch('admin_api.php?action=reservations');
  const list = await res.json();
  const body = document.getElementById('res-body');
  const statusMap = {pending:'badge-yellow',confirmed:'badge-green',cancelled:'badge-red'};
  const statusLabel = {pending:'En attente',confirmed:'Confirmée',cancelled:'Annulée'};
  body.innerHTML = list.map(r => `
    <tr>
      <td style="color:var(--gray)">#${r.id}</td>
      <td><strong>${r.fullname}</strong><br><span style="font-size:12px;color:var(--gray)">${r.email}</span></td>
      <td>${r.brand} ${r.model}</td>
      <td>${r.days} j</td>
      <td><strong>${parseFloat(r.total_price).toFixed(0)}€</strong></td>
      <td><span class="badge ${statusMap[r.status]||'badge-blue'}">${statusLabel[r.status]||r.status}</span></td>
      <td style="font-size:13px;color:var(--gray)">${new Date(r.created_at).toLocaleDateString('fr-FR')}</td>
    </tr>
  `).join('') || '<tr class="empty-row"><td colspan="7">Aucune réservation.</td></tr>';
}

// ── Add / Edit Car Modal ─────────────────────────────────
let editMode = false;

function openAddModal(){
  editMode = false;
  document.getElementById('modal-title-txt').textContent = 'Ajouter une voiture';
  document.getElementById('edit-id').value = '';
  ['f-brand','f-model','f-year','f-price','f-desc','f-img'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('f-avail').value = '1';
  document.getElementById('car-modal-msg').className = 'modal-msg';
  document.getElementById('car-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openEditModal(car){
  editMode = true;
  document.getElementById('modal-title-txt').textContent = 'Modifier la voiture';
  document.getElementById('edit-id').value = car.id;
  document.getElementById('f-brand').value = car.brand;
  document.getElementById('f-model').value = car.model;
  document.getElementById('f-year').value = car.year;
  document.getElementById('f-price').value = car.price_per_day;
  document.getElementById('f-desc').value = car.description || '';
  document.getElementById('f-img').value = car.image_path || '';
  document.getElementById('f-avail').value = car.available;
  document.getElementById('car-modal-msg').className = 'modal-msg';
  document.getElementById('car-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCarModal(e){
  if(e && e.target !== document.getElementById('car-modal')) return;
  document.getElementById('car-modal').classList.remove('open');
  document.body.style.overflow = '';
}

async function submitCar(){
  const id    = document.getElementById('edit-id').value;
  const brand = document.getElementById('f-brand').value.trim();
  const model = document.getElementById('f-model').value.trim();
  const year  = document.getElementById('f-year').value.trim();
  const price = document.getElementById('f-price').value.trim();
  const desc  = document.getElementById('f-desc').value.trim();
  const avail = document.getElementById('f-avail').value;
  const img   = document.getElementById('f-img').value.trim();
  const file  = document.getElementById('f-file').files[0];
  const msgEl = document.getElementById('car-modal-msg');

  if(!brand||!model||!year||!price){
    msgEl.className='modal-msg error';msgEl.textContent='Marque, modèle, année et prix sont requis.';return;
  }

  const fd = new FormData();
  fd.append('brand',brand);fd.append('model',model);
  fd.append('year',year);fd.append('price',price);
  fd.append('description',desc);fd.append('available',avail);
  fd.append('image_url',img);
  if(file) fd.append('image',file);

  let url = 'add_car.php';
  if(editMode){ fd.append('id',id); url = 'edit_car.php'; }

  const res = await fetch(url,{method:'POST',body:fd});
  const data = await res.json();

  if(data.success){
    msgEl.className='modal-msg success';msgEl.textContent=data.success;
    loadCars(); loadStats();
    setTimeout(()=>{ closeCarModal(); msgEl.className='modal-msg'; }, 1400);
  } else {
    msgEl.className='modal-msg error';msgEl.textContent=data.error;
  }
}

// ── Delete ───────────────────────────────────────────────
let deleteId = null;

function askDelete(id){
  deleteId = id;
  document.getElementById('confirm-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeConfirm(e){
  if(e && e.target !== document.getElementById('confirm-modal')) return;
  document.getElementById('confirm-modal').classList.remove('open');
  document.body.style.overflow = '';
  deleteId = null;
}

async function confirmDelete(){
  if(!deleteId) return;
  const fd = new FormData();
  fd.append('id', deleteId);
  const res = await fetch('delete_car.php',{method:'POST',body:fd});
  const data = await res.json();
  if(data.success){ loadCars(); loadStats(); closeConfirm(); }
}

// ── Init ─────────────────────────────────────────────────
loadStats();
loadCars();
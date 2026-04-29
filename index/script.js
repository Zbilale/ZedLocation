// ─── User ──────────────────────────────────────────────
// Guard: redirect admins to their panel
if (sessionStorage.getItem('is_admin') === 'true') { window.location.href = 'admin.html'; }
const fullname = sessionStorage.getItem('fullname') || 'Utilisateur';
document.getElementById('user-name').textContent = fullname;
document.getElementById('user-avatar').textContent = fullname.charAt(0).toUpperCase();

// ─── Load Cars ──────────────────────────────────────────
let currentCar = null;

async function loadCars(){
  try{
    const res = await fetch('get_cars.php');
    const cars = await res.json();
    renderCars(cars);
  } catch(e){
    document.getElementById('cars-grid').innerHTML = '<div class="empty-state"><p>Erreur de chargement des voitures.</p></div>';
  }
}

function renderCars(cars){
  const grid = document.getElementById('cars-grid');
  if(!cars.length){
    grid.innerHTML = `<div class="empty-state">
      <svg width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
        <path d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/>
      </svg>
      <p style="font-size:18px;font-weight:600;margin-bottom:8px;">Aucune voiture disponible</p>
      <p>Ajoutez votre première voiture avec le bouton ci-dessus.</p>
    </div>`;
    updateStats([]);
    return;
  }

  updateStats(cars);

  grid.innerHTML = cars.map(car => `
    <div class="car-card" onclick="openDetail(${JSON.stringify(car).replace(/"/g,'&quot;')})">
      <div class="car-img-wrap">
        <img src="${car.image_path || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600'}" alt="${car.brand} ${car.model}" loading="lazy">
        <div class="car-img-overlay"></div>
        <span class="availability-badge ${car.available==1 ? 'badge-dispo' : 'badge-loue'}">
          ${car.available==1 ? '✓ Disponible' : '✗ Loué'}
        </span>
      </div>
      <div class="car-info">
        <div class="car-brand">${car.brand} · ${car.year}</div>
        <div class="car-model">${car.model}</div>
        <div class="car-footer">
          <div class="car-price">${parseFloat(car.price_per_day).toFixed(0)}<span>€/j</span></div>
          <div class="card-arrow">→</div>
        </div>
      </div>
    </div>
  `).join('');
}

function updateStats(cars){
  document.getElementById('stat-total').textContent = cars.length;
  document.getElementById('stat-dispo').textContent = cars.filter(c=>c.available==1).length;
  document.getElementById('stat-loue').textContent = cars.filter(c=>c.available==0).length;
}

// ─── Detail Modal ──────────────────────────────────────
function openDetail(car){
  currentCar = car;
  document.getElementById('m-img').src = car.image_path || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800';
  document.getElementById('m-brand').textContent = car.brand;
  document.getElementById('m-model').textContent = car.model;
  document.getElementById('m-year').textContent = 'Année ' + car.year;
  document.getElementById('m-price').textContent = parseFloat(car.price_per_day).toFixed(0);
  document.getElementById('m-desc').textContent = car.description || 'Aucune description disponible.';
  const avail = document.getElementById('m-avail');
  if(car.available==1){avail.style.color='#86efac';avail.textContent='✓ Disponible à la location';}
  else{avail.style.color='#fca5a5';avail.textContent='✗ Actuellement loué';}
  document.getElementById('btn-rent').disabled = car.available!=1;
  document.getElementById('btn-rent').style.opacity = car.available==1 ? '1' : '0.5';
  document.getElementById('sim-days').value = '';
  document.getElementById('sim-result').classList.remove('show');
  document.getElementById('detail-modal').classList.add('open');
  document.body.style.overflow='hidden';
}

function closeDetailModal(e){
  if(e && e.target !== document.getElementById('detail-modal')) return;
  document.getElementById('detail-modal').classList.remove('open');
  document.body.style.overflow='';
}

function simulatePrix(){
  const days = parseInt(document.getElementById('sim-days').value);
  if(!currentCar || !days || days<1){document.getElementById('sim-result').classList.remove('show');return;}
  const total = (parseFloat(currentCar.price_per_day) * days).toFixed(2);
  document.getElementById('sim-val').textContent = total + ' €';
  document.getElementById('sim-result').classList.add('show');
}

// ─── Add Car Modal ─────────────────────────────────────
function openAddModal(){
  document.getElementById('add-modal').classList.add('open');
  document.body.style.overflow='hidden';
}

function closeAddModal(e){
  if(e && e.target !== document.getElementById('add-modal')) return;
  document.getElementById('add-modal').classList.remove('open');
  document.body.style.overflow='';
}

function updateFileName(){
  const file = document.getElementById('file-input').files[0];
  document.getElementById('file-name').textContent = file ? file.name : '';
}

async function submitCar(){
  const brand  = document.getElementById('add-brand').value.trim();
  const model  = document.getElementById('add-model').value.trim();
  const year   = document.getElementById('add-year').value.trim();
  const price  = document.getElementById('add-price').value.trim();
  const desc   = document.getElementById('add-desc').value.trim();
  const avail  = document.getElementById('add-avail').value;
  const imgUrl = document.getElementById('add-img-url').value.trim();
  const fileIn = document.getElementById('file-input').files[0];
  const msgEl  = document.getElementById('add-msg');

  if(!brand||!model||!year||!price){
    msgEl.className='add-msg error';msgEl.textContent='Marque, modèle, année et prix sont requis.';return;
  }

  const fd = new FormData();
  fd.append('brand',brand);fd.append('model',model);
  fd.append('year',year);fd.append('price',price);
  fd.append('description',desc);fd.append('available',avail);
  if(fileIn) fd.append('image',fileIn);
  else fd.append('image_url',imgUrl);

  const res = await fetch('add_car.php',{method:'POST',body:fd});
  const data = await res.json();

  if(data.success){
    msgEl.className='add-msg success';msgEl.textContent=data.success;
    loadCars();
    setTimeout(()=>{closeAddModal();msgEl.textContent='';},1500);
  } else {
    msgEl.className='add-msg error';msgEl.textContent=data.error;
  }
}

// Init
loadCars();

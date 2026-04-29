// ── Get car from sessionStorage ─────────────────────────
const car = JSON.parse(sessionStorage.getItem('reserve_car') || 'null');
if (!car) { window.location.href = 'index.html'; }

// Set min date to today
const today = new Date().toISOString().split('T')[0];
document.getElementById('pickup-date').min = today;
document.getElementById('return-date').min = today;

// Populate summary
document.getElementById('sum-img').src   = car.image_path || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600';
document.getElementById('sum-brand').textContent = car.brand;
document.getElementById('sum-model').textContent = car.model;
document.getElementById('sum-year').textContent  = 'Année ' + car.year;
document.getElementById('sum-price').textContent = parseFloat(car.price_per_day).toFixed(0) + ' € / jour';

// Availability badge
const availEl = document.getElementById('sum-avail');
if (car.available != 1) {
  availEl.className = 'summary-badge badge-red';
  availEl.textContent = '✗ Non disponible';
  document.getElementById('submit-btn').disabled = true;
}

// Format date nicely
function fmtDate(str){
  if(!str) return '—';
  return new Date(str).toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'});
}

// Update live summary
function updateSummary(){
  const p = document.getElementById('pickup-date').value;
  const r = document.getElementById('return-date').value;
  const loc = document.getElementById('pickup-location').value.trim();

  document.getElementById('sum-pickup').textContent = fmtDate(p);
  document.getElementById('sum-return').textContent = fmtDate(r);
  document.getElementById('sum-location').textContent = loc || '—';

  if(p && r && r > p){
    const days = Math.round((new Date(r) - new Date(p)) / 86400000);
    const total = (days * parseFloat(car.price_per_day)).toFixed(2);
    document.getElementById('sum-days').textContent = days + ' jour' + (days>1?'s':'');
    document.getElementById('sum-total').textContent = total + ' €';
    document.getElementById('sum-total-sub').textContent = days + ' jour' + (days>1?'s':'') + ' × ' + parseFloat(car.price_per_day).toFixed(0) + ' €';
  } else {
    document.getElementById('sum-days').textContent = '—';
    document.getElementById('sum-total').textContent = '0 €';
    document.getElementById('sum-total-sub').textContent = 'Sélectionnez des dates';
  }
}

// Location chips
function selectLocation(el, label){
  document.querySelectorAll('.location-chip').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('pickup-location').value = label;
  updateSummary();
}

// Submit
async function submitReservation(){
  const pickup  = document.getElementById('pickup-date').value;
  const ret     = document.getElementById('return-date').value;
  const loc     = document.getElementById('pickup-location').value.trim();
  const name    = document.getElementById('driver-name').value.trim();
  const phone   = document.getElementById('driver-phone').value.trim();
  const license = document.getElementById('driver-license').value.trim();
  const notes   = document.getElementById('notes').value.trim();
  const msgEl   = document.getElementById('form-msg');

  if(!pickup || !ret || !loc || !name || !phone || !license){
    msgEl.className='form-msg error';
    msgEl.textContent='Veuillez remplir tous les champs obligatoires (*).';
    return;
  }
  if(ret <= pickup){
    msgEl.className='form-msg error';
    msgEl.textContent='La date de retour doit être après la date de départ.';
    return;
  }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Traitement en cours...';

  const fd = new FormData();
  fd.append('car_id', car.id);
  fd.append('pickup_date', pickup);
  fd.append('return_date', ret);
  fd.append('pickup_location', loc);
  fd.append('notes', notes);

  const res  = await fetch('reserve.php', {method:'POST', body:fd});
  const data = await res.json();

  if(data.success){
    // Show success overlay
    document.getElementById('sc-car').textContent   = car.brand + ' ' + car.model;
    document.getElementById('sc-days').textContent  = data.days + ' jour' + (data.days>1?'s':'');
    document.getElementById('sc-total').textContent = parseFloat(data.total_price).toFixed(2) + ' €';
    document.getElementById('success-overlay').classList.add('show');
    sessionStorage.removeItem('reserve_car');
  } else {
    msgEl.className='form-msg error';
    msgEl.textContent = data.error || 'Une erreur est survenue.';
    btn.disabled = false;
    btn.textContent = '✅ Confirmer la réservation';
  }
}
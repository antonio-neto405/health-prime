const $ = s => document.querySelector(s);
function openPatient() { $('#patientModal').classList.add('show') }
function closePatient() { $('#patientModal').classList.remove('show') }
function formatDate(v) { const d = new Date(v); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + ' • ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }
async function loadDashboard() {
  try {
    const r = await fetch('/api/dashboard'); const d = await r.json(); if (!r.ok) throw Error(d.error);
    $('#pacientesCount').textContent = d.pacientes; $('#medicosCount').textContent = d.medicos; $('#consultasCount').textContent = d.consultasHoje;
    $('#appointments').innerHTML = d.proximas.length ? d.proximas.map(x => `<div class="appointment"><div class="time">${new Date(x.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><div><strong>${x.paciente}</strong><p>${x.medico} • ${x.especialidade || 'Clínica'}</p></div><span class="badge">${x.status}</span></div>`).join('') : '<div class="loading">Nenhuma consulta futura.</div>';
  } catch (e) { $('#appointments').innerHTML = '<div class="loading">Execute o arquivo SQL no MySQL para carregar os dados.</div>' }
}
$('#patientForm').addEventListener('submit', async e => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.target)); const r = await fetch('/api/pacientes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const d = await r.json(); if (r.ok) { $('#formMsg').textContent = 'Paciente cadastrado com sucesso.'; e.target.reset(); loadDashboard(); setTimeout(closePatient, 900) } else $('#formMsg').textContent = 'Erro: ' + d.error });
loadDashboard(); 

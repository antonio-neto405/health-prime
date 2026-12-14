const dadosDemo = {
  pacientes: 12,
  medicos: 5,
  consultasHoje: 3,
  proximasConsultas: [
    { paciente: 'Ana Souza', medico: 'Dr. Carlos Lima', especialidade: 'Cardiologia', hora: '09:30' },
    { paciente: 'Marcos Oliveira', medico: 'Dra. Juliana Rocha', especialidade: 'Clínica Geral', hora: '11:00' },
    { paciente: 'Beatriz Santos', medico: 'Dr. Rafael Mendes', especialidade: 'Ortopedia', hora: '15:15' }
  ]
};

function renderDemoDashboard() {
  const pacEl = document.getElementById('pacientesCount');
  const medEl = document.getElementById('medicosCount');
  const conEl = document.getElementById('consultasCount');
  const appEl = document.getElementById('appointments');

  if (pacEl) pacEl.textContent = dadosDemo.pacientes;
  if (medEl) medEl.textContent = dadosDemo.medicos;
  if (conEl) conEl.textContent = dadosDemo.consultasHoje;

  if (appEl) {
    appEl.innerHTML = dadosDemo.proximasConsultas.map(item => `
            <div class="appointment-item" style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
                <div>
                    <strong style="display:block;">${item.paciente}</strong>
                    <small style="opacity:0.75;">${item.medico} • ${item.especialidade}</small>
                </div>
                <span style="font-weight:600;">${item.hora}</span>
            </div>
        `).join('');
  }
}

async function loadDashboard() {
  try {
    const res = await fetch('/api/dashboard');
    if (!res.ok) throw new Error('API indisponível');
    const data = await res.json();

    const pacEl = document.getElementById('pacientesCount');
    const medEl = document.getElementById('medicosCount');
    const conEl = document.getElementById('consultasCount');
    const appEl = document.getElementById('appointments');

    if (pacEl) pacEl.textContent = data.pacientes ?? dadosDemo.pacientes;
    if (medEl) medEl.textContent = data.medicos ?? dadosDemo.medicos;
    if (conEl) conEl.textContent = data.consultasHoje ?? dadosDemo.consultasHoje;

    if (appEl) {
      if (Array.isArray(data.proximasConsultas) && data.proximasConsultas.length > 0) {
        appEl.innerHTML = data.proximasConsultas.map(item => `
                    <div class="appointment-item" style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
                        <div>
                            <strong style="display:block;">${item.paciente}</strong>
                            <small style="opacity:0.75;">${item.medico}</small>
                        </div>
                        <span style="font-weight:600;">${item.hora}</span>
                    </div>
                `).join('');
      } else {
        renderDemoDashboard();
      }
    }
  } catch (err) {
    renderDemoDashboard();
  }
}

function openPatient() {
  const modal = document.getElementById('patientModal');
  if (modal) modal.style.display = 'flex';
}

function closePatient() {
  const modal = document.getElementById('patientModal');
  if (modal) modal.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();

  const form = document.getElementById('patientForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('formMsg');
      const formData = Object.fromEntries(new FormData(form).entries());

      try {
        const res = await fetch('/api/pacientes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error('Sem backend');
        if (msg) msg.textContent = 'Paciente cadastrado com sucesso!';
        form.reset();
        loadDashboard();
        setTimeout(closePatient, 900);
      } catch (err) {
        dadosDemo.pacientes += 1;
        renderDemoDashboard();
        if (msg) msg.textContent = 'Paciente salvo em modo demonstração!';
        form.reset();
        setTimeout(() => {
          if (msg) msg.textContent = '';
          closePatient();
        }, 900);
      }
    });
  }
});

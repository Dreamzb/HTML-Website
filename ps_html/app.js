const manualData = {
  title: 'Laser Cutter Preventive Maintenance',
  machine: 'LC-4800',
  version: 'v2.3',
  owner: 'Design Ops',
  status: 'Approved',
  revision: '',
  supporting: '/knowledge/laser-cutter/maintenance',
  notes: '',
  sections: {
    safety: true,
    materials: true,
    procedure: true,
    qa: true,
    troubleshooting: true,
    handover: true
  },
  steps: []
};

const sectionCatalog = {
  safety: { name: 'Safety & PPE', detail: 'Lockout/tagout, PPE, hazard visuals', icon: '🛡️' },
  materials: { name: 'Tools & materials', detail: 'Consumables, calibrated tools, part numbers', icon: '🧰' },
  procedure: { name: 'Procedure steps', detail: 'Ordered steps with evidence images', icon: '📝' },
  qa: { name: 'Quality gates', detail: 'Acceptance criteria and sign-off roles', icon: '✅' },
  troubleshooting: { name: 'Troubleshooting', detail: 'Common faults with symptoms and fixes', icon: '🧭' },
  handover: { name: 'Handover & training', detail: 'Training cadence and escalation paths', icon: '📚' }
};

const previewMeta = document.getElementById('previewMeta');
const structureList = document.getElementById('structureList');
const stepList = document.getElementById('stepList');
const statusPill = document.getElementById('statusPill');

function init() {
  const today = new Date().toISOString().split('T')[0];
  const revisionInput = document.getElementById('revision');
  revisionInput.value = today;
  manualData.revision = today;

  bindInputs();
  updatePreview();

  document.getElementById('addStep').addEventListener('click', handleAddStep);
  document.getElementById('seedStep').addEventListener('click', addTemplateStep);
  document.getElementById('exportJson').addEventListener('click', exportJson);
  document.getElementById('copyOutline').addEventListener('click', copyOutline);
}

function bindInputs() {
  const bindings = [
    { id: 'manualTitle', field: 'title' },
    { id: 'machine', field: 'machine' },
    { id: 'version', field: 'version' },
    { id: 'owner', field: 'owner' },
    { id: 'revision', field: 'revision' },
    { id: 'supporting', field: 'supporting' },
    { id: 'notes', field: 'notes' },
    { id: 'status', field: 'status' }
  ];

  bindings.forEach(({ id, field }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      manualData[field] = el.value;
      if (field === 'status') updateStatusPill();
      updatePreview();
    });
  });

  document.querySelectorAll('[data-section]').forEach((box) => {
    manualData.sections[box.dataset.section] = box.checked;
    box.addEventListener('change', () => {
      manualData.sections[box.dataset.section] = box.checked;
      updatePreview();
    });
  });

  updateStatusPill();
}

function updateStatusPill() {
  statusPill.textContent = `Status: ${manualData.status}`;
  const colors = {
    Draft: 'rgba(248, 180, 0, 0.25)',
    Pilot: 'rgba(56, 189, 248, 0.25)',
    Approved: 'rgba(52, 211, 153, 0.25)'
  };
  statusPill.style.background = colors[manualData.status] || 'rgba(56, 189, 248, 0.25)';
}

function updatePreview() {
  renderMeta();
  renderStructure();
  renderSteps();
}

function renderMeta() {
  const metaFields = [
    { label: 'Manual title', value: manualData.title },
    { label: 'Machine / asset', value: manualData.machine },
    { label: 'Version', value: manualData.version },
    { label: 'Owner', value: manualData.owner },
    { label: 'Revision date', value: manualData.revision },
    { label: 'Publish to', value: manualData.supporting || 'Not set' },
    { label: 'Status', value: manualData.status },
    { label: 'Notes', value: manualData.notes || 'Use this field to flag risks and change history.' }
  ];

  previewMeta.innerHTML = metaFields
    .map(
      (field) => `
        <div class="meta-item">
          <h3>${field.label}</h3>
          <p>${field.value || '—'}</p>
        </div>
      `
    )
    .join('');
}

function renderStructure() {
  structureList.innerHTML = '';
  Object.entries(sectionCatalog).forEach(([key, section]) => {
    const active = manualData.sections[key];
    if (!active) return;

    const item = document.createElement('div');
    item.className = 'structure-item';
    const name = document.createElement('strong');
    name.textContent = `${section.icon} ${section.name}`;
    const detail = document.createElement('span');
    detail.textContent = section.detail;

    item.appendChild(name);
    item.appendChild(detail);
    structureList.appendChild(item);
  });

  if (!structureList.children.length) {
    const fallback = document.createElement('p');
    fallback.className = 'helper';
    fallback.textContent = 'Select at least one standard section to keep manuals consistent.';
    structureList.appendChild(fallback);
  }
}

function renderSteps() {
  stepList.innerHTML = '';
  if (!manualData.steps.length) {
    const placeholder = document.createElement('div');
    placeholder.className = 'callout';
    placeholder.textContent = 'Add steps with images to lock visual evidence to written instructions.';
    stepList.appendChild(placeholder);
    return;
  }

  manualData.steps.forEach((step, index) => {
    const card = document.createElement('article');
    card.className = 'step-card';

    const media = document.createElement('div');
    if (step.imageSrc) {
      const img = document.createElement('img');
      img.src = step.imageSrc;
      img.alt = step.title || `Step ${index + 1}`;
      media.appendChild(img);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'placeholder';
      placeholder.textContent = 'Image placeholder';
      media.appendChild(placeholder);
    }

    const body = document.createElement('div');
    const stepNumber = document.createElement('small');
    stepNumber.textContent = `Step ${index + 1} • ${step.duration || '—'} mins`;
    const heading = document.createElement('h4');
    heading.textContent = step.title || `Step ${index + 1}`;
    const detail = document.createElement('p');
    detail.textContent = step.details || 'Add a narrative to guide the operator.';

    body.append(stepNumber, heading, detail);

    if (step.highlights && step.highlights.length) {
      const list = document.createElement('ul');
      step.highlights.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      body.appendChild(list);
    }

    card.append(media, body);
    stepList.appendChild(card);
  });
}

function handleAddStep() {
  const title = document.getElementById('stepTitle').value.trim();
  const duration = document.getElementById('stepDuration').value.trim();
  const details = document.getElementById('stepDetails').value.trim();
  const highlights = document
    .getElementById('stepHighlights')
    .value.split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const image = document.getElementById('stepImage').files[0];

  if (!title && !details) {
    alert('Add a title or narrative before inserting a step.');
    return;
  }

  const step = {
    title: title || 'Untitled step',
    duration: duration || '—',
    details,
    highlights,
    imageSrc: ''
  };

  if (image) {
    readImage(image).then((src) => {
      step.imageSrc = src;
      pushStep(step);
    });
  } else {
    pushStep(step);
  }
}

function pushStep(step) {
  manualData.steps.push(step);
  clearStepInputs();
  updatePreview();
}

function clearStepInputs() {
  document.getElementById('stepTitle').value = '';
  document.getElementById('stepDuration').value = '';
  document.getElementById('stepDetails').value = '';
  document.getElementById('stepHighlights').value = '';
  document.getElementById('stepImage').value = '';
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function addTemplateStep() {
  const sample = {
    title: 'Purge coolant line',
    duration: '6',
    details: 'Close the inlet valve, attach purge hose, and flush until the line runs clear. Capture a photo of the output stream.',
    highlights: ['Valve closed before purge', 'Collect runoff, avoid spills', 'Record turbidity reading'],
    imageSrc:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220" fill="none"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="%2338bdf8" stop-opacity="0.4"/><stop offset="1" stop-color="%23c084fc" stop-opacity="0.4"/></linearGradient></defs><rect width="320" height="220" rx="16" fill="%23111"/><rect x="12" y="12" width="296" height="196" rx="14" fill="url(%23g)" opacity="0.35"/><path d="M46 158c32-44 68-66 104-66s74 22 124 70" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.4"/><circle cx="98" cy="110" r="16" fill="%2338bdf8"/><circle cx="152" cy="92" r="12" fill="%23c084fc"/><circle cx="206" cy="116" r="18" fill="%2334d399"/></svg>'
  };
  pushStep(sample);
}

function exportJson() {
  const payload = JSON.stringify(manualData, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${manualData.title || 'manual'}-blueprint.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function copyOutline() {
  const sections = Object.keys(manualData.sections)
    .filter((key) => manualData.sections[key])
    .map((key) => `- ${sectionCatalog[key].name}`)
    .join('\n');

  const steps = manualData.steps
    .map(
      (step, idx) => `${idx + 1}. ${step.title} (${step.duration || '—'} mins)\n   • ${step.details || 'Add details'}\n   ${step.highlights.map((h) => `- ${h}`).join('\n   ')}`
    )
    .join('\n');

  const outline = `Manual: ${manualData.title}\nMachine: ${manualData.machine}\nVersion: ${manualData.version}\nStatus: ${manualData.status}\nPublish: ${manualData.supporting}\nSections:\n${sections || '- No sections selected'}\n\nSteps:\n${steps || '- Add steps with images'}`;

  navigator.clipboard
    .writeText(outline)
    .then(() => {
      const btn = document.getElementById('copyOutline');
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = original), 1200);
    })
    .catch(() => alert('Clipboard is not available in this browser.'));
}

document.addEventListener('DOMContentLoaded', init);

// --- Toast Notification ---
function showToast(message, type = "success") {
  const toastId = "toast-" + Date.now();
  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center text-bg-${type} border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;
  document.getElementById("toast-container").insertAdjacentHTML("beforeend", toastHtml);
  const toastEl = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastEl, {delay: 2500});
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

// --- Project CRUD ---
function loadProjects() {
  document.getElementById('project-spinner').style.display = 'block';
  fetch('http://127.0.0.1:5000/projects')
    .then(res => res.json())
    .then(data => {
      const el = document.getElementById('project-list');
      el.innerHTML = '';
      data.projects.forEach(project => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.innerHTML = `
          <span>${project}</span>
          <span>
            <button class="btn btn-sm btn-secondary edit-btn" data-name="${project}"><i class="fa fa-edit"></i></button>
            <button class="btn btn-sm btn-danger delete-btn" data-name="${project}"><i class="fa fa-trash"></i></button>
          </span>
        `;
        el.appendChild(li);
      });
      // Attach event listeners
      document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.onclick = function() { openEditProjectModal(btn.dataset.name); };
      });
      document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.onclick = function() { deleteProject(btn.dataset.name); };
      });
      document.getElementById('project-spinner').style.display = 'none';
    })
    .catch(() => {
      showToast("Failed to load projects.", "danger");
      document.getElementById('project-spinner').style.display = 'none';
    });
}

document.getElementById('addProjectForm').onsubmit = function(e) {
  e.preventDefault();
  const name = this.projectName.value.trim();
  const editMode = this.editMode.value === "true";
  const originalName = this.originalName.value;
  if (!name) return;

  if (editMode) {
    // Simulate edit by delete + add (API doesn't have edit)
    fetch('http://127.0.0.1:5000/projects', {
      method: 'DELETE',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: originalName})
    })
    .then(() => fetch('http://127.0.0.1:5000/projects', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name})
    }))
    .then(() => {
      showToast("Project updated!");
      this.reset();
      this.editMode.value = "false";
      this.originalName.value = "";
      bootstrap.Modal.getInstance(document.getElementById('addProjectModal')).hide();
      loadProjects();
    })
    .catch(() => showToast("Failed to edit project.", "danger"));
  } else {
    fetch('http://127.0.0.1:5000/projects', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name})
    })
    .then(res => {
      if (res.status === 201) showToast("Project added!");
      else showToast("Project already exists.", "warning");
      this.reset();
      bootstrap.Modal.getInstance(document.getElementById('addProjectModal')).hide();
      loadProjects();
    })
    .catch(() => showToast("Failed to add project.", "danger"));
  }
};

function openEditProjectModal(name) {
  const modal = document.getElementById('addProjectModal');
  const form = document.getElementById('addProjectForm');
  form.editMode.value = "true";
  form.originalName.value = name;
  form.projectName.value = name;
  modal.querySelector('.modal-title').textContent = "Edit Project";
  bootstrap.Modal.getOrCreateInstance(modal).show();
}

function deleteProject(name) {
  if (!confirm(`Delete project "${name}"?`)) return;
  fetch('http://127.0.0.1:5000/projects', {
    method: 'DELETE',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({name})
  })
  .then(res => {
    if (res.status === 200) showToast("Project deleted!");
    else showToast("Project not found.", "warning");
    loadProjects();
  })
  .catch(() => showToast("Failed to delete project.", "danger"));
}

// --- Pipeline CRUD ---
function loadPipeline() {
  document.getElementById('pipeline-spinner').style.display = 'block';
  fetch('http://127.0.0.1:5000/pipeline')
    .then(res => res.json())
    .then(data => {
      const el = document.getElementById('pipeline-status');
      el.innerHTML = '';
      data.pipeline.forEach(stage => {
        const div = document.createElement('div');
        div.className = 'status-item d-flex justify-content-between align-items-center';
        if(stage.status === "Passed") div.classList.add('success');
        else if(stage.status === "Pending") div.classList.add('warning');
        else div.classList.add('failed');
        div.innerHTML = `<span><i class="fa-solid ${
          stage.status === "Passed" ? "fa-circle-check accent-success" :
          stage.status === "Pending" ? "fa-triangle-exclamation accent-warning" : "fa-circle-xmark accent-danger"
        }"></i> ${stage.stage}: ${stage.status}</span>
        <button class="btn btn-sm btn-secondary edit-pipeline-btn" data-stage="${stage.stage}"><i class="fa fa-edit"></i></button>`;
        el.appendChild(div);
      });
      document.querySelectorAll('.edit-pipeline-btn').forEach(btn => {
        btn.onclick = function() { openEditPipelineModal(btn.dataset.stage); };
      });
      document.getElementById('pipeline-spinner').style.display = 'none';
    })
    .catch(() => {
      showToast("Failed to load pipeline.", "danger");
      document.getElementById('pipeline-spinner').style.display = 'none';
    });
}

document.getElementById('editPipelineForm').onsubmit = function(e) {
  e.preventDefault();
  const stage = this.stage.value;
  const status = this.status.value;
  if (!stage || !status) return;
  fetch('http://127.0.0.1:5000/pipeline', {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({stage, status})
  })
  .then(res => {
    if (res.status === 200) showToast("Pipeline updated!");
    else showToast("Stage not found.", "warning");
    this.reset();
    bootstrap.Modal.getInstance(document.getElementById('editPipelineModal')).hide();
    loadPipeline();
  })
  .catch(() => showToast("Failed to update pipeline.", "danger"));
};

function openEditPipelineModal(stage) {
  const modal = document.getElementById('editPipelineModal');
  const form = document.getElementById('editPipelineForm');
  form.stage.value = stage;
  modal.querySelector('.modal-title').textContent = `Edit Pipeline Stage (${stage})`;
  bootstrap.Modal.getOrCreateInstance(modal).show();
}

// --- Blockchain Logs CRUD ---
function loadBlockchainLogs() {
  document.getElementById('logs-spinner').style.display = 'block';
  fetch('http://127.0.0.1:5000/blockchain/logs')
    .then(res => res.json())
    .then(data => {
      const el = document.getElementById('blockchain-logs');
      el.innerHTML = '';
      data.logs.forEach(log => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.innerHTML = `
          <span>
            <span class="badge badge-primary">${log.id}</span>
            ${log.type}: <strong>${log.value}</strong>
            by <span class="accent-primary">${log.user}</span>
            <span class="float-end"><i class="fa-solid fa-clock"></i> ${log.time}</span>
          </span>
          <button class="btn btn-sm btn-danger delete-log-btn" data-id="${log.id}"><i class="fa fa-trash"></i></button>
        `;
        el.appendChild(li);
      });
      // Attach event listeners for delete by log id
      document.querySelectorAll('.delete-log-btn').forEach(btn => {
        btn.onclick = function() { deleteLog(btn.dataset.id); };
      });
      document.getElementById('logs-spinner').style.display = 'none';
    })
    .catch(() => {
      showToast("Failed to load logs.", "danger");
      document.getElementById('logs-spinner').style.display = 'none';
    });
}

document.getElementById('addLogForm').onsubmit = function(e) {
  e.preventDefault();
  const type = this.type.value.trim();
  const value = this.value.value.trim();
  const user = this.user.value.trim();
  const time = this.time.value.trim();
  if (!type || !value || !user || !time) return;
  fetch('http://127.0.0.1:5000/blockchain/logs', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({type, value, user, time})
  })
  .then(res => {
    if (res.status === 201) showToast("Log added!");
    else showToast("Failed to add log.", "danger");
    this.reset();
    bootstrap.Modal.getInstance(document.getElementById('addLogModal')).hide();
    loadBlockchainLogs();
  })
  .catch(() => showToast("Failed to add log.", "danger"));
};

function deleteLog(logId) {
  if (!confirm("Delete this log entry?")) return;
  fetch('http://127.0.0.1:5000/blockchain/logs', {
    method: 'DELETE',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({id: logId})
  })
  .then(res => {
    if (res.status === 200) showToast("Log deleted!");
    else showToast("Log not found.", "warning");
    loadBlockchainLogs();
  })
  .catch(() => showToast("Failed to delete log.", "danger"));
}

window.onload = function() {
  loadProjects();
  loadPipeline();
  loadBlockchainLogs();
};
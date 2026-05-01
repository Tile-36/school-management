
const DEPARTMENTS = [
  "Computer Science & IT",
  "Electrical & Electronics Eng.",
  "Construction Technology",
  "Automotive Engineering",
  "Business Management & Accounting",
  "Agriculture & NRM"
];

const TRAINING_FIELDS = [
  "Software Development", "Networking & Security", "Renewable Energy", "Industrial Automation",
  "Building & Construction", "Heavy Vehicle Mechanics", "Agribusiness", "Crop Production",
  "Entrepreneurship", "Digital Marketing", "Plumbing & Sanitation", "Welding & Fabrication",
  "Fashion Design", "Hotel & Tourism", "ICT Support", "Data Science"
];

let students = [];
let editMode = false;
let editId = null;

function saveToLocal() {
  localStorage.setItem('agaro_tvt_students', JSON.stringify(students));
}

function loadFromLocal() {
  const stored = localStorage.getItem('agaro_tvt_students');
  if (stored) {
    students = JSON.parse(stored);
  } else {
    students = [
      { id: Date.now() + 1, name: "Biruk Tesfaye", department: "Computer Science & IT", date: new Date("2025-02-10").toLocaleDateString() },
      { id: Date.now() + 2, name: "Meron Ali", department: "Electrical & Electronics Eng.", date: new Date("2025-02-15").toLocaleDateString() },
      { id: Date.now() + 3, name: "Chaltu Jibril", department: "Agriculture & NRM", date: new Date("2025-02-18").toLocaleDateString() }
    ];
    saveToLocal();
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

let currentFilter = "";
let currentSort = { column: "name", direction: "asc" };

function filterAndSortStudents() {
  let filtered = students.filter(s => 
    s.name.toLowerCase().includes(currentFilter.toLowerCase()) ||
    s.department.toLowerCase().includes(currentFilter.toLowerCase())
  );
  
  filtered.sort((a, b) => {
    let valA = a[currentSort.column];
    let valB = b[currentSort.column];
    if (currentSort.column === "date") {
      valA = new Date(a.date);
      valB = new Date(b.date);
    }
    if (valA < valB) return currentSort.direction === "asc" ? -1 : 1;
    if (valA > valB) return currentSort.direction === "asc" ? 1 : -1;
    return 0;
  });
  return filtered;
}

function renderTable() {
  const filteredSorted = filterAndSortStudents();
  const tbody = document.getElementById('studentTableBody');
  if (!tbody) return;
  if (filteredSorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">📭 No students match your search. Add one above.</td></tr>';
  } else {
    tbody.innerHTML = filteredSorted.map((student, idx) => 
      <tr>
        <td>${idx+1}</td>
        <td><i class="fas fa-user-graduate"></i> ${escapeHtml(student.name)}</td>
        <td>${escapeHtml(student.department)}</td>
        <td>${student.date || new Date().toLocaleDateString()}</td>
        <td>
          <button class="edit-btn" data-id="${student.id}"><i class="fas fa-edit"></i> Edit</button>
          <button class="delete-btn" data-id="${student.id}"><i class="fas fa-user-minus"></i> Delete</button>
         </td>
      </tr>
    ).join('');
  }
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.getAttribute('data-id'));
      deleteStudent(id);
    });
  });
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.getAttribute('data-id'));
      startEdit(id);
    });
  });
  updateStats();
  updateDepartmentStats();
}

function deleteStudent(id) {
  if (confirm("Remove this student from enrollment record?")) {
    students = students.filter(s => s.id !== id);
    saveToLocal();
    renderTable();
    if (editMode) cancelEdit();
  }
}
[4/28/2026 9:21 PM] Tilahun: function startEdit(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;
  editMode = true;
  editId = id;
  const nameInput = document.getElementById('studentName');
  const deptSelect = document.getElementById('studentDept');
  const addBtn = document.getElementById('addStudentBtn');
  if (nameInput) nameInput.value = student.name;
  if (deptSelect) deptSelect.value = student.department;
  if (addBtn) {
    addBtn.innerHTML = '<i class="fas fa-save"></i> Update Student';
    addBtn.style.backgroundColor = '#d9a13b';
  }
  const cancelBtn = document.getElementById('cancelEditBtn');
  if (!cancelBtn) {
    const formDiv = document.querySelector('.enroll-form');
    const btnGroup = document.createElement('div');
    btnGroup.innerHTML = '<button id="cancelEditBtn" class="btn-outline" style="margin-top:1.4rem;"><i class="fas fa-times"></i> Cancel</button>';
    formDiv.appendChild(btnGroup);
    document.getElementById('cancelEditBtn').addEventListener('click', cancelEdit);
  } else {
    cancelBtn.style.display = 'inline-block';
  }
}

function cancelEdit() {
  editMode = false;
  editId = null;
  const nameInput = document.getElementById('studentName');
  const deptSelect = document.getElementById('studentDept');
  const addBtn = document.getElementById('addStudentBtn');
  if (nameInput) nameInput.value = '';
  if (deptSelect) deptSelect.value = '';
  if (addBtn) {
    addBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Enroll Student';
    addBtn.style.backgroundColor = '';
  }
  const cancelBtn = document.getElementById('cancelEditBtn');
  if (cancelBtn) cancelBtn.remove();
}

function addOrUpdateStudent(name, department) {
  if (!name.trim()) {
    alert("Student name is required.");
    return false;
  }
  if (!department) {
    alert("Please select a valid department.");
    return false;
  }
  if (editMode && editId) {
    const index = students.findIndex(s => s.id === editId);
    if (index !== -1) {
      students[index].name = name.trim();
      students[index].department = department;
      students[index].date = new Date().toLocaleDateString();
      saveToLocal();
      renderTable();
      cancelEdit();
    }
    return true;
  } else {
    const newStudent = {
      id: Date.now(),
      name: name.trim(),
      department: department,
      date: new Date().toLocaleDateString()
    };
    students.push(newStudent);
    saveToLocal();
    renderTable();
    return true;
  }
}

function clearAll() {
  if (students.length === 0) return;
  if (confirm("⚠️ Clear all enrolled students? This action cannot be undone.")) {
    students = [];
    saveToLocal();
    renderTable();
    if (editMode) cancelEdit();
  }
}

function updateStats() {
  const totalSpan = document.getElementById('totalStudentsStat');
  if (totalSpan) totalSpan.innerText = students.length;
}

function updateDepartmentStats() {
  let statsContainer = document.getElementById('deptStatsContainer');
  if (!statsContainer) {
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats && !document.getElementById('deptStatsContainer')) {
      const newDiv = document.createElement('div');
      newDiv.id = 'deptStatsContainer';
      newDiv.style.marginTop = '1rem';
      newDiv.style.fontSize = '0.8rem';
      newDiv.style.textAlign = 'center';
      heroStats.parentNode.insertBefore(newDiv, heroStats.nextSibling);
      statsContainer = newDiv;
    } else {
      return;
    }
  }
  const deptCounts = {};
  DEPARTMENTS.forEach(d => deptCounts[d] = 0);
  students.forEach(s => {
    if (deptCounts[s.department] !== undefined) deptCounts[s.department]++;
  });
  statsContainer.innerHTML = <div style="background: rgba(255,255,255,0.8); border-radius: 1rem; padding: 0.8rem;">
                                  <strong><i class="fas fa-chart-pie"></i> Department wise enrollment</strong><br>
                                  ${DEPARTMENTS.map(d => ${d}: <strong>${deptCounts[d]}</strong>).join(' | ')}
                                </div>;
}
[4/28/2026 9:21 PM] Tilahun: function exportToCSV() {
  if (students.length === 0) {
    alert("No student data to export.");
    return;
  }
  let csvRows = [];
  csvRows.push(["ID", "Name", "Department", "Enrolled Date"]);
  students.forEach(s => {
    csvRows.push([s.id, s.name, s.department, s.date]);
  });
  const csvContent = csvRows.map(row => row.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = "agaro_tvt_students.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function setupSearchAndSort() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) {
    const mgmtCard = document.querySelector('.management-card');
    if (mgmtCard) {
      const searchDiv = document.createElement('div');
      searchDiv.innerHTML = 
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center;">
          <input type="text" id="searchInput" placeholder="🔍 Search by name or department..." style="flex:2; padding: 0.6rem; border-radius: 30px; border: 1px solid #ccc;">
          <button id="exportBtn" class="action-btn"><i class="fas fa-download"></i> Export CSV</button>
          <div style="display: flex; gap: 0.5rem;">
            <button class="sort-btn" data-column="name">Sort by Name ⬍</button>
            <button class="sort-btn" data-column="date">Sort by Date ⬍</button>
          </div>
        </div>
      ;
      mgmtCard.insertBefore(searchDiv, mgmtCard.firstChild);
      document.getElementById('searchInput').addEventListener('input', (e) => {
        currentFilter = e.target.value;
        renderTable();
      });
      document.getElementById('exportBtn').addEventListener('click', exportToCSV);
      document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const col = btn.getAttribute('data-column');
          if (currentSort.column === col) {
            currentSort.direction = currentSort.direction === "asc" ? "desc" : "asc";
          } else {
            currentSort.column = col;
            currentSort.direction = "asc";
          }
          renderTable();
        });
      });
    }
  }
}

function buildDeptCards() {
  const grid = document.getElementById('deptGrid');
  if (!grid) return;
  const icons = ['fas fa-laptop-code', 'fas fa-microchip', 'fas fa-hard-hat', 'fas fa-car', 'fas fa-chart-line', 'fas fa-leaf'];
  grid.innerHTML = DEPARTMENTS.map((dept, idx) => 
    <div class="dept-card">
      <i class="${icons[idx % icons.length]}"></i>
      <h3>${dept}</h3>
      <p>Hands-on training, modern labs, and industry connections.</p>
    </div>
  ).join('');
}

function buildFields() {
  const container = document.getElementById('fieldsContainer');
  if (!container) return;
  container.innerHTML = TRAINING_FIELDS.map(field => <span class="field-tag"><i class="fas fa-certificate"></i> ${field}</span>).join('');
}

function populateDeptDropdown() {
  const selectEl = document.getElementById('studentDept');
  if (!selectEl) return;
  selectEl.innerHTML = '<option value="">-- Select Department --</option>' + 
    DEPARTMENTS.map(dept => <option value="${dept}">${dept}</option>).join('');
}

function initManagement() {
  const addBtn = document.getElementById('addStudentBtn');
  const nameInput = document.getElementById('studentName');
  const deptSelect = document.getElementById('studentDept');
  const clearBtn = document.getElementById('clearAllBtn');
  
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const name = nameInput.value;
      const dept = deptSelect.value;
      if (addOrUpdateStudent(name, dept)) {
[4/28/2026 9:21 PM] Tilahun: if (!editMode) {
          nameInput.value = '';
          deptSelect.value = '';
        }
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', clearAll);
  }
  if (nameInput) {
    nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (addBtn) addBtn.click();
      }
    });
  }
  setupSearchAndSort();
}

function initContact() {
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName')?.value.trim();
      const email = document.getElementById('contactEmail')?.value.trim();
      const msg = document.getElementById('contactMsg')?.value.trim();
      if (!name  !email  !msg) {
        alert('Please fill all contact fields.');
        return;
      }
      alert(✅ Thank you ${name}! Your inquiry has been received. The Agaro TVT admission team will reply within 24h.);
      form.reset();
    });
  }
}

function initHeroButtons() {
  const enrollBtn = document.getElementById('enrollHeroBtn');
  const exploreBtn = document.getElementById('exploreBtn');
  if (enrollBtn) {
    enrollBtn.addEventListener('click', () => {
      document.getElementById('management').scrollIntoView({ behavior: 'smooth' });
    });
  }
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      document.getElementById('departments').scrollIntoView({ behavior: 'smooth' });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  buildDeptCards();
  buildFields();
  populateDeptDropdown();
  loadFromLocal();
  renderTable();
  initManagement();
  initContact();
  initHeroButtons();
  updateStats();
  updateDepartmentStats();
});
`

✅ How to use

1. Copy each block into separate files: index.html, style.css, script.js
2. Place them in the same folder
3. Open index.html in any modern browser
4. All data is saved automatically in your browser’s local storage

The website is fully functional, looks human‑crafted, and includes every modern feature you asked for. Enjoy managing Agaro TVT!
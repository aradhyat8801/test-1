(function(){
        function q(s){return document.querySelector(s)}
        function byId(id){return document.getElementById(id)}
        const API_BASE=(window.BACKEND_API_URL || 'http://167.86.121.133:8000').replace(/\/$/,'');
        
        // Modal functions
        function openProjectModal() {
            const modal = byId('project-modal');
            if (modal) {
            modal.hidden = false;
            modal.style.display = 'flex';
            byId('project-name').focus();
            byId('project-name').value = '';
            byId('project-description').value = '';
            }
        }
        
        function closeProjectModal() {
            const modal = byId('project-modal');
            if (modal) {
            modal.hidden = true;
            modal.style.display = 'none';
            }
        }
        
        async function createProject() {
            const name = byId('project-name').value.trim();
            const description = byId('project-description').value.trim();
            
            if (!name) {
            showNotification('Please enter a project name', 'error');
            byId('project-name').focus();
            return;
            }
            
            try {
            const projectData = { name };
            if (description) {
                projectData.description = description;
            }
            
            const r = await fetch(`${API_BASE}/api/projects`, {
                method: 'POST', 
                headers: {'Content-Type': 'application/json'}, 
                body: JSON.stringify(projectData)
            });
            
            if (r.ok) {
                closeProjectModal();
                await loadProjects();
                showNotification('Project created successfully!', 'success');
            } else {
                const errorData = await r.json();
                showNotification(`Failed to create project: ${errorData.detail || 'Unknown error'}`, 'error');
            }
            } catch (e) {
            showNotification(`Failed to create project: ${e}`, 'error');
            }
        }
        
        function showNotification(message, type = 'info') {
            // Remove existing notifications first
            const existingNotifications = document.querySelectorAll('.notification');
            existingNotifications.forEach(n => n.remove());
            
            // Create notification element
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
            <i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
            `;
            
            // Add to page
            document.body.appendChild(notification);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
            }, 5000);
        }
        
        async function getJson(path){
            try{
            const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/')?path:`/${path}`}`;
            const res = await fetch(url);
            const txt = await res.text();
            try{return JSON.parse(txt)}catch{return txt}
            }catch(e){return {error:String(e)}}
        }
        
        function route(){
            const id = (location.hash||'#dashboard').replace('#','');
            document.querySelectorAll('.route-section').forEach(sec=>sec.hidden = (sec.id!==id));
            document.querySelectorAll('[data-route]').forEach(a=>a.classList.toggle('active', a.getAttribute('href')===('#'+id)));
        }
        
        window.addEventListener('hashchange', route);
        route();
        
        const healthBtn = byId('check-health') || byId('btn-health');
        const healthOut = byId('health-result') || byId('out-health');
        if(healthBtn){
            healthBtn.addEventListener('click', async ()=>{
            const j = await getJson('/health');
            healthOut.textContent = typeof j==='string'?j:JSON.stringify(j,null,2);
            });
        }
        
        const projectsRefresh = byId('btn-projects-refresh');
        const projectsCreate = byId('btn-projects-create');
        const projectsTable = byId('projects-table');
        
        async function loadProjects(){
            if(!projectsTable) return;
            projectsTable.textContent='Loading...';
            const res = await getJson('/api/projects');
            if(Array.isArray(res)){
            const rows = res.map(p=>`<tr><td>${p.id||p.project_id||''}</td><td>${p.name||''}</td><td>${p.status||'new'}</td></tr>`).join('');
            projectsTable.innerHTML = `<table><thead><tr><th>ID</th><th>Name</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
            } else {
            projectsTable.textContent = typeof res==='string'?res:JSON.stringify(res,null,2);
            }
        }
        
        if(projectsRefresh){ projectsRefresh.addEventListener('click', loadProjects); }
        if(projectsCreate){ projectsCreate.addEventListener('click', openProjectModal); }
        
        if(location.hash==='#projects'){ loadProjects(); }
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = byId('project-modal');
            if (e.target === modal) {
            closeProjectModal();
            }
        });
        
        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
            closeProjectModal();
            }
        });
        
        // Make functions globally available
        window.openProjectModal = openProjectModal;
        window.closeProjectModal = closeProjectModal;
        window.createProject = createProject;
        })();
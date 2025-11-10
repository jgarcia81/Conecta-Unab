// auth.js
// LÓGICA DE SESIÓN Y VISTA (Actualiza el Perfil y el Navbar)
// ----------------------------------------------------------------------
 
// Función Global para Cerrar Sesión
window.handleLogout = function() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    // Redirigir a la página de login
    window.location.href = 'contact-us-1.html'; 
}

function updateViewBasedOnAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    
    // Elemento que contiene la lista de navegación
    const navcol1 = document.getElementById('navcol-1');
    if (!navcol1) return;
    
    const navList = navcol1.querySelector('.navbar-nav');
    if (!navList) return;

    // Buscar el elemento de Registro/Login (puede ser el último o buscar por href)
    let authItem = navList.querySelector('a[href="contact-us.html"]');
    // Si no está el de Registro, buscamos el de Login
    if (!authItem) {
        authItem = navList.querySelector('a[href="contact-us-1.html"]');
    }

    let navAuthItemLi = authItem ? authItem.closest('li') : null;

    if (isLoggedIn && userName && userEmail) {
        // A. USUARIO LOGUEADO: REEMPLAZAR POR DROPDOWN DE PERFIL
        
        // Si existe el <li> de Registro/Login, lo vaciamos para reutilizarlo
        if (navAuthItemLi) {
            navAuthItemLi.innerHTML = ''; // Limpiamos el <li> existente
        } else {
            // Si no lo encuentra (ej. en index.html puede estar definido de otra forma), creamos uno nuevo
            navAuthItemLi = document.createElement('li');
            navAuthItemLi.className = 'nav-item';
            navList.appendChild(navAuthItemLi);
        }

        // Creamos y añadimos el dropdown del perfil
        const firstName = userName.split(' ')[0].toUpperCase();
        // Usamos la clase 'unab-purple' si la tienes definida o el color RGB
        const purpleColor = 'rgba(162, 9, 255, 0.85)'; 
        
        navAuthItemLi.innerHTML = `
             <div class="nav-item dropdown">
                 <a class="nav-link dropdown-toggle active" href="#" id="navbarDropdownProfile" role="button" data-bs-toggle="dropdown" aria-expanded="false" style="color: ${purpleColor}; font-weight: bold;">
                     ${firstName} 
                 </a>
                 <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdownProfile">
                     <li><a class="dropdown-item" href="#">Mi Perfil / Curriculo</a></li>
                     <li><hr class="dropdown-divider"></li>
                     <li><a class="dropdown-item" href="#" onclick="handleLogout()">Cerrar Sesión</a></li>
                 </ul>
             </div>
        `;

        // Si esta es la página de perfil, actualizamos los datos
        const nameElement = document.getElementById('user-profile-name');
        const emailElement = document.getElementById('user-profile-email');
        if (nameElement) nameElement.textContent = userName.toUpperCase();
        if (emailElement) emailElement.textContent = userEmail;


    } else {
        // B. USUARIO NO LOGUEADO: ASEGURAR ENLACE DE LOGIN/REGISTRO
        if (navAuthItemLi) {
            // Si el elemento era un dropdown, lo convertimos de nuevo al enlace de login
            // Necesitamos saber qué página es para el enlace
            const currentPage = window.location.pathname.split('/').pop();
            const loginHref = 'contact-us-1.html';
            const registerHref = 'contact-us.html';
            
            // Si la página actual es la de registro, mostramos el enlace de login, y viceversa
            if (currentPage === 'contact-us.html') {
                 navAuthItemLi.innerHTML = `<a class="nav-link active" href="${loginHref}">INICIAR SESIÓN</a>`;
            } else {
                 navAuthItemLi.innerHTML = `<a class="nav-link active" href="${registerHref}">REGISTRARSE</a>`;
            }
        }
        
        // Si esta es la página de perfil, mostramos el mensaje por defecto
        const nameElement = document.getElementById('user-profile-name');
        const emailElement = document.getElementById('user-profile-email');
        if (nameElement) nameElement.textContent = "INICIA SESIÓN";
        if (emailElement) emailElement.textContent = "usuario@unab.edu.co";
    }
}

// Ejecutar al cargar el contenido
document.addEventListener('DOMContentLoaded', updateViewBasedOnAuth);